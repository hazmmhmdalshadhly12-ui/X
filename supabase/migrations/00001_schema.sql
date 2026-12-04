-- ============================================================
-- 00001 — المخطط الكامل: جداول + دوال + فهارس + RLS
-- معرض الشاذلي للأثاث الراقي
-- قابل لإعادة التنفيذ (idempotent)
-- الترتيب: الجداول أولاً ثم الدوال/المشغلات ثم الفهارس ثم RLS
-- ============================================================

-- ---------- الإضافات ----------
create extension if not exists pgcrypto;

-- ============================================================
-- 1) دالة تحديث updated_at (لا تعتمد على جداول)
-- ============================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================
-- 2) الجداول
-- ============================================================

-- ---------- الملفات الشخصية (مرتبطة بمستخدمي المصادقة) ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  role text not null default 'customer' check (role in ('admin', 'customer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------- التصنيفات ----------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$' and char_length(slug) <= 120),
  name_ar text not null check (char_length(name_ar) between 2 and 120),
  name_en text not null check (char_length(name_en) between 2 and 120),
  description_ar text check (char_length(description_ar) <= 1000),
  description_en text check (char_length(description_en) <= 1000),
  image_url text check (char_length(image_url) <= 500),
  sort_order integer not null default 0 check (sort_order between 0 and 9999),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists categories_set_updated_at on public.categories;
create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- ---------- المنتجات والعروض ----------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$' and char_length(slug) <= 120),
  category_id uuid references public.categories(id) on delete set null,
  name_ar text not null check (char_length(name_ar) between 2 and 160),
  name_en text not null check (char_length(name_en) between 2 and 160),
  description_ar text check (char_length(description_ar) <= 3000),
  description_en text check (char_length(description_en) <= 3000),
  price numeric(12,2) check (price is null or price >= 0),
  is_offer boolean not null default false,
  offer_tag_ar text check (char_length(offer_tag_ar) <= 60),
  offer_tag_en text check (char_length(offer_tag_en) <= 60),
  features jsonb not null default '[]'::jsonb,
  images jsonb not null default '[]'::jsonb,
  featured boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0 check (sort_order between 0 and 9999),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- ---------- معرض الأعمال ----------
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title_ar text not null check (char_length(title_ar) between 2 and 160),
  title_en text not null check (char_length(title_en) between 2 and 160),
  image_url text not null check (char_length(image_url) <= 500),
  section text not null default 'projects' check (section in ('showroom', 'projects', 'details')),
  sort_order integer not null default 0 check (sort_order between 0 and 9999),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists gallery_items_set_updated_at on public.gallery_items;
create trigger gallery_items_set_updated_at
  before update on public.gallery_items
  for each row execute function public.set_updated_at();

-- ---------- آراء العملاء ----------
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null check (char_length(customer_name) between 2 and 60),
  city text check (char_length(city) <= 60),
  rating smallint not null default 5 check (rating between 1 and 5),
  text_ar text not null check (char_length(text_ar) between 10 and 600),
  text_en text check (char_length(text_en) <= 600),
  is_published boolean not null default false,
  sort_order integer not null default 0 check (sort_order between 0 and 9999),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists testimonials_set_updated_at on public.testimonials;
create trigger testimonials_set_updated_at
  before update on public.testimonials
  for each row execute function public.set_updated_at();

-- ---------- الأسئلة الشائعة ----------
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question_ar text not null check (char_length(question_ar) between 5 and 300),
  question_en text not null check (char_length(question_en) between 5 and 300),
  answer_ar text not null check (char_length(answer_ar) between 10 and 2000),
  answer_en text not null check (char_length(answer_en) between 10 and 2000),
  sort_order integer not null default 0 check (sort_order between 0 and 9999),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists faqs_set_updated_at on public.faqs;
create trigger faqs_set_updated_at
  before update on public.faqs
  for each row execute function public.set_updated_at();

-- ---------- رسائل العملاء ----------
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 3 and 80),
  phone text not null check (phone ~ '^\+?[0-9]{8,15}$'),
  email text check (email is null or (email ~ '^\S+@\S+\.\S+$' and char_length(email) <= 120)),
  subject text check (subject in ('general', 'offer', 'product', 'complaint', 'other')),
  body text not null check (char_length(body) between 10 and 2000),
  locale text not null default 'ar' check (locale in ('ar', 'en')),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- طلبات عروض الأسعار ----------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null check (char_length(customer_name) between 3 and 80),
  phone text not null check (phone ~ '^\+?[0-9]{8,15}$'),
  city text check (char_length(city) <= 60),
  address text check (char_length(address) <= 300),
  product_id uuid references public.products(id) on delete set null,
  product_name_snapshot text check (char_length(product_name_snapshot) <= 200),
  notes text check (char_length(notes) <= 1000),
  locale text not null default 'ar' check (locale in ('ar', 'en')),
  status text not null default 'new'
    check (status in ('new', 'contacted', 'confirmed', 'delivered', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- ---------- إعدادات الموقع (مفتاح/قيمة) ----------
create table if not exists public.site_settings (
  key text primary key check (key ~ '^[a-z_]+$' and char_length(key) <= 40),
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- ---------- تتبع الزيارات (بدون بيانات شخصية) ----------
create table if not exists public.page_views (
  id bigint generated always as identity primary key,
  path text not null check (char_length(path) <= 300),
  locale text not null default 'ar' check (locale in ('ar', 'en')),
  created_at timestamptz not null default now()
);

-- ---------- سجل تحديد المعدل (يُستخدم فقط عبر الدالة) ----------
create table if not exists public.rate_limit_log (
  id bigint generated always as identity primary key,
  key text not null check (char_length(key) <= 100),
  created_at timestamptz not null default now()
);

-- ============================================================
-- 3) دوال الصلاحيات والمشغلات (بعد إنشاء الجداول)
-- ============================================================

-- هل المستخدم الحالي مشرف؟ (SECURITY DEFINER لتجنب تكرار RLS على profiles)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- إنشاء ملف شخصي تلقائياً عند تسجيل أي مستخدم جديد
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- 4) الفهارس
-- ============================================================

create index if not exists idx_products_category on public.products (category_id);
create index if not exists idx_products_active_sort on public.products (sort_order) where is_active;
create index if not exists idx_products_offers on public.products (sort_order) where is_active and is_offer;
create index if not exists idx_products_featured on public.products (sort_order) where is_active and featured;
create index if not exists idx_categories_sort on public.categories (sort_order);
create index if not exists idx_gallery_sort on public.gallery_items (sort_order);
create index if not exists idx_testimonials_published on public.testimonials (sort_order) where is_published;
create index if not exists idx_faqs_sort on public.faqs (sort_order) where is_active;
create index if not exists idx_messages_created on public.messages (created_at desc);
create index if not exists idx_messages_unread on public.messages (created_at desc) where not is_read;
create index if not exists idx_orders_created on public.orders (created_at desc);
create index if not exists idx_orders_status on public.orders (status, created_at desc);
create index if not exists idx_page_views_created on public.page_views (created_at desc);
create index if not exists idx_page_views_path on public.page_views (path, created_at desc);
create index if not exists idx_rate_limit_key on public.rate_limit_log (key, created_at desc);

-- ============================================================
-- 5) Row Level Security
-- ============================================================

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.gallery_items enable row level security;
alter table public.testimonials enable row level security;
alter table public.faqs enable row level security;
alter table public.messages enable row level security;
alter table public.orders enable row level security;
alter table public.site_settings enable row level security;
alter table public.page_views enable row level security;
alter table public.rate_limit_log enable row level security;

-- ---------- profiles ----------
drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists profiles_admin_all on public.profiles;
create policy profiles_admin_all
  on public.profiles for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------- categories (قراءة عامة للفعال فقط + إدارة كاملة للمشرف) ----------
drop policy if exists categories_public_select on public.categories;
create policy categories_public_select
  on public.categories for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists categories_admin_select on public.categories;
create policy categories_admin_select
  on public.categories for select
  to authenticated
  using (public.is_admin());

drop policy if exists categories_admin_insert on public.categories;
create policy categories_admin_insert
  on public.categories for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists categories_admin_update on public.categories;
create policy categories_admin_update
  on public.categories for update
  to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists categories_admin_delete on public.categories;
create policy categories_admin_delete
  on public.categories for delete
  to authenticated
  using (public.is_admin());

-- ---------- products ----------
drop policy if exists products_public_select on public.products;
create policy products_public_select
  on public.products for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists products_admin_select on public.products;
create policy products_admin_select
  on public.products for select
  to authenticated
  using (public.is_admin());

drop policy if exists products_admin_insert on public.products;
create policy products_admin_insert
  on public.products for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists products_admin_update on public.products;
create policy products_admin_update
  on public.products for update
  to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists products_admin_delete on public.products;
create policy products_admin_delete
  on public.products for delete
  to authenticated
  using (public.is_admin());

-- ---------- gallery_items ----------
drop policy if exists gallery_public_select on public.gallery_items;
create policy gallery_public_select
  on public.gallery_items for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists gallery_admin_select on public.gallery_items;
create policy gallery_admin_select
  on public.gallery_items for select
  to authenticated
  using (public.is_admin());

drop policy if exists gallery_admin_insert on public.gallery_items;
create policy gallery_admin_insert
  on public.gallery_items for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists gallery_admin_update on public.gallery_items;
create policy gallery_admin_update
  on public.gallery_items for update
  to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists gallery_admin_delete on public.gallery_items;
create policy gallery_admin_delete
  on public.gallery_items for delete
  to authenticated
  using (public.is_admin());

-- ---------- testimonials (المعلن فقط للعامة) ----------
drop policy if exists testimonials_public_select on public.testimonials;
create policy testimonials_public_select
  on public.testimonials for select
  to anon, authenticated
  using (is_published = true);

drop policy if exists testimonials_admin_select on public.testimonials;
create policy testimonials_admin_select
  on public.testimonials for select
  to authenticated
  using (public.is_admin());

drop policy if exists testimonials_admin_insert on public.testimonials;
create policy testimonials_admin_insert
  on public.testimonials for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists testimonials_admin_update on public.testimonials;
create policy testimonials_admin_update
  on public.testimonials for update
  to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists testimonials_admin_delete on public.testimonials;
create policy testimonials_admin_delete
  on public.testimonials for delete
  to authenticated
  using (public.is_admin());

-- ---------- faqs ----------
drop policy if exists faqs_public_select on public.faqs;
create policy faqs_public_select
  on public.faqs for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists faqs_admin_select on public.faqs;
create policy faqs_admin_select
  on public.faqs for select
  to authenticated
  using (public.is_admin());

drop policy if exists faqs_admin_insert on public.faqs;
create policy faqs_admin_insert
  on public.faqs for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists faqs_admin_update on public.faqs;
create policy faqs_admin_update
  on public.faqs for update
  to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists faqs_admin_delete on public.faqs;
create policy faqs_admin_delete
  on public.faqs for delete
  to authenticated
  using (public.is_admin());

-- ---------- messages (إرسال عام + إدارة للمشرف) ----------
drop policy if exists messages_public_insert on public.messages;
create policy messages_public_insert
  on public.messages for insert
  to anon, authenticated
  with check (true);

drop policy if exists messages_admin_select on public.messages;
create policy messages_admin_select
  on public.messages for select
  to authenticated
  using (public.is_admin());

drop policy if exists messages_admin_update on public.messages;
create policy messages_admin_update
  on public.messages for update
  to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists messages_admin_delete on public.messages;
create policy messages_admin_delete
  on public.messages for delete
  to authenticated
  using (public.is_admin());

-- ---------- orders (إرسال عام + إدارة للمشرف) ----------
drop policy if exists orders_public_insert on public.orders;
create policy orders_public_insert
  on public.orders for insert
  to anon, authenticated
  with check (true);

drop policy if exists orders_admin_select on public.orders;
create policy orders_admin_select
  on public.orders for select
  to authenticated
  using (public.is_admin());

drop policy if exists orders_admin_update on public.orders;
create policy orders_admin_update
  on public.orders for update
  to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists orders_admin_delete on public.orders;
create policy orders_admin_delete
  on public.orders for delete
  to authenticated
  using (public.is_admin());

-- ---------- site_settings (قراءة عامة + كتابة للمشرف) ----------
drop policy if exists settings_public_select on public.site_settings;
create policy settings_public_select
  on public.site_settings for select
  to anon, authenticated
  using (true);

drop policy if exists settings_admin_insert on public.site_settings;
create policy settings_admin_insert
  on public.site_settings for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists settings_admin_update on public.site_settings;
create policy settings_admin_update
  on public.site_settings for update
  to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists settings_admin_delete on public.site_settings;
create policy settings_admin_delete
  on public.site_settings for delete
  to authenticated
  using (public.is_admin());

-- ---------- page_views (إدراج عام محدود + قراءة للمشرف) ----------
drop policy if exists page_views_public_insert on public.page_views;
create policy page_views_public_insert
  on public.page_views for insert
  to anon, authenticated
  with check (
    char_length(path) <= 300
    and path !~ '^/admin'
  );

drop policy if exists page_views_admin_select on public.page_views;
create policy page_views_admin_select
  on public.page_views for select
  to authenticated
  using (public.is_admin());

-- ---------- rate_limit_log (مغلق تماماً — الوصول عبر الدالة فقط) ----------
-- لا سياسات مباشرة لأي دور: الدالة check_rate_limit (SECURITY DEFINER) هي الوحيدة التي تصل

-- ============================================================
-- 6) دالة تحديد المعدل لمكافحة السبام + الصلاحيات
-- ============================================================

create or replace function public.check_rate_limit(
  p_key text,
  p_max integer default 5,
  p_window_seconds integer default 3600
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  -- تنظيف السجلات الأقدم من 24 ساعة
  delete from public.rate_limit_log
  where created_at < now() - interval '24 hours';

  -- تسجيل المحاولة الحالية
  insert into public.rate_limit_log (key) values (p_key);

  -- عدد المحاولات داخل النافذة الزمنية
  select count(*) into v_count
  from public.rate_limit_log
  where key = p_key
    and created_at > now() - make_interval(secs => p_window_seconds);

  return v_count <= p_max;
end;
$$;

-- ============================================================
-- 7) الصلاحيات الأساسية (كما يمنحها Supabase افتراضياً)
-- الامتيازات وحدها لا تكفي: RLS أعلاه هي الحارس الفعلي
-- ============================================================

grant usage on schema public to anon, authenticated;
grant all on all tables in schema public to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- استثناءات مقصودة:
revoke all on public.rate_limit_log from anon, authenticated; -- الوصول عبر دالة check_rate_limit فقط
revoke update, delete on public.page_views from anon, authenticated;
revoke update, delete on public.messages from anon, authenticated; -- الزائر يرسل فقط ولا يعدل
revoke update, delete on public.orders from anon, authenticated;

grant execute on function public.check_rate_limit(text, integer, integer) to anon, authenticated;
