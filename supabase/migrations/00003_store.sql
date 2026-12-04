-- ============================================================
-- 00003 — المتجر: طلبات الشراء المباشر (سلة التسوق)
-- أعمدة جديدة على orders + جدول order_items + دالة place_store_order الذرّية
-- قابل لإعادة التنفيذ (idempotent)
-- ============================================================

-- ============================================================
-- 1) أعمدة جديدة على جدول الطلبات
-- ============================================================

alter table public.orders
  add column if not exists order_number text check (order_number is null or (char_length(order_number) between 6 and 20)),
  add column if not exists total_amount numeric(12,2) check (total_amount is null or total_amount >= 0),
  add column if not exists payment_method text not null default 'quote' check (payment_method in ('quote', 'cod')),
  add column if not exists source text not null default 'quote' check (source in ('quote', 'store'));

-- رقم الطلب فريد عند وجوده (الطلبات القديمة بدون رقم تبقى كما هي)
create unique index if not exists idx_orders_order_number
  on public.orders (order_number) where order_number is not null;

-- ============================================================
-- 2) جدول أصناف الطلب
-- ============================================================

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name_snapshot text not null check (char_length(product_name_snapshot) between 2 and 200),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  quantity integer not null check (quantity between 1 and 100),
  line_total numeric(12,2) not null check (line_total >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_order_items_order on public.order_items (order_id);
create index if not exists idx_order_items_product on public.order_items (product_id);

-- ============================================================
-- 3) Row Level Security لأصناف الطلب
--    الإدراج يتم حصرياً عبر دالة place_store_order (SECURITY DEFINER)
--    الزوار لا يملكون أي وصول مباشر للجدول
-- ============================================================

alter table public.order_items enable row level security;

drop policy if exists order_items_admin_select on public.order_items;
create policy order_items_admin_select
  on public.order_items for select
  to authenticated
  using (public.is_admin());

drop policy if exists order_items_admin_update on public.order_items;
create policy order_items_admin_update
  on public.order_items for update
  to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists order_items_admin_delete on public.order_items;
create policy order_items_admin_delete
  on public.order_items for delete
  to authenticated
  using (public.is_admin());

-- الصلاحيات: المشرف يقرأ الأصناف، والزوار لا يصلون للجدول مباشرة
-- (الإدراج يتم حصرياً عبر دالة place_store_order)
grant select, update, delete on public.order_items to authenticated;
revoke all on public.order_items from anon;

-- ============================================================
-- 4) دالة إتمام طلب المتجر — ذرّية بالكامل
--    تقرأ الأسعار من جدول المنتجات (لا تثق بأي سعر من العميل)
--    تُنشئ الطلب + أصنافه + الإجمالي في معاملة واحدة
-- ============================================================

create or replace function public.place_store_order(
  p_customer_name text,
  p_phone text,
  p_city text,
  p_address text,
  p_notes text,
  p_locale text,
  p_items jsonb
) returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders;
  v_item jsonb;
  v_product public.products;
  v_qty integer;
  v_unit numeric(12,2);
  v_total numeric(12,2) := 0;
  v_snapshot text;
  v_count integer := 0;
begin
  -- ---------- تحقق المدخلات ----------
  if p_customer_name is null or char_length(p_customer_name) not between 3 and 80 then
    raise exception 'INVALID_NAME';
  end if;
  if p_phone is null or p_phone !~ '^\+?[0-9]{8,15}$' then
    raise exception 'INVALID_PHONE';
  end if;
  if p_city is null or char_length(p_city) not between 2 and 60 then
    raise exception 'INVALID_CITY';
  end if;
  if p_address is not null and char_length(p_address) > 300 then
    raise exception 'INVALID_ADDRESS';
  end if;
  if p_notes is not null and char_length(p_notes) > 1000 then
    raise exception 'INVALID_NOTES';
  end if;
  if p_locale is null or p_locale not in ('ar', 'en') then
    raise exception 'INVALID_LOCALE';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) not between 1 and 30 then
    raise exception 'INVALID_ITEMS';
  end if;

  -- ---------- إنشاء الطلب ----------
  insert into public.orders (
    customer_name, phone, city, address, notes, locale,
    order_number, payment_method, source
  ) values (
    p_customer_name, p_phone, p_city, p_address, p_notes, p_locale,
    'SHZ-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8)),
    'cod', 'store'
  )
  returning * into v_order;

  -- ---------- الأصناف بأسعار قاعدة البيانات ----------
  for v_item in select je from jsonb_array_elements(p_items) as je
  loop
    v_qty := coalesce((v_item->>'qty')::integer, 0);
    if v_qty not between 1 and 100 then
      raise exception 'INVALID_QTY';
    end if;

    select * into v_product
    from public.products
    where slug = v_item->>'slug' and is_active = true;

    if not found then
      raise exception 'PRODUCT_NOT_FOUND';
    end if;
    if v_product.price is null then
      raise exception 'PRODUCT_NO_PRICE';
    end if;

    v_unit := v_product.price;
    v_total := v_total + (v_unit * v_qty);
    v_count := v_count + 1;
    v_snapshot := case when p_locale = 'en' then v_product.name_en else v_product.name_ar end;

    insert into public.order_items (
      order_id, product_id, product_name_snapshot, unit_price, quantity, line_total
    ) values (
      v_order.id, v_product.id, v_snapshot, v_unit, v_qty, v_unit * v_qty
    );
  end loop;

  -- ---------- الإجمالي وملخص اسم الطلب ----------
  update public.orders
  set total_amount = v_total,
      product_name_snapshot = case
        when v_count = 1 then (
          select product_name_snapshot from public.order_items
          where order_id = v_order.id limit 1
        )
        else 'طلب متجر — ' || v_count || ' أصناف'
      end
  where id = v_order.id
  returning * into v_order;

  return v_order;
end;
$$;

-- صلاحيات التنفيذ: الزوار (anon) يشترون، والمشرفون يمكنهم الاستدعاء أيضاً
revoke execute on function public.place_store_order(text, text, text, text, text, text, jsonb) from public;
grant execute on function public.place_store_order(text, text, text, text, text, text, jsonb) to anon, authenticated;

-- ============================================================
-- 5) إصلاح صلاحيات إدارة الطلبات والرسائل للمشرفين
--    (سحب 00001 لـ update/delete من authenticated كان يمنع حتى
--     المشرف من تحديث حالة الطلب أو تعليم الرسالة كمقروءة)
--    الحماية الفعلية تقوم بها سياسات RLS المقيدة بـ is_admin():
--    دور anon لا يملك أي سياسة update/delete، وغير المشرفين
--    تمنعهم السياسات من الوصول لأي صف
-- ============================================================

grant update, delete on public.orders to authenticated;
grant update, delete on public.messages to authenticated;
