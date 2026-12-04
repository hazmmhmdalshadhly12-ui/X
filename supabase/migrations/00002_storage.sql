-- ============================================================
-- 00002 — التخزين: دلو media + سياسات الوصول
-- قراءة عامة للصور + رفع/تعديل/حذف للمشرفين فقط
-- ============================================================

-- إنشاء الدلو (عام = الصور تُخدم عبر رابط عام مباشر)
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

-- ---------- قراءة عامة لصور الدلو ----------
drop policy if exists "media_public_read" on storage.objects;
create policy "media_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'media');

-- ---------- رفع صور للمشرفين فقط ----------
drop policy if exists "media_admin_insert" on storage.objects;
create policy "media_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'media'
    and public.is_admin()
  );

-- ---------- تعديل ملفات الدلو للمشرفين فقط ----------
drop policy if exists "media_admin_update" on storage.objects;
create policy "media_admin_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'media' and public.is_admin())
  with check (bucket_id = 'media' and public.is_admin());

-- ---------- حذف ملفات الدلو للمشرفين فقط ----------
drop policy if exists "media_admin_delete" on storage.objects;
create policy "media_admin_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'media' and public.is_admin());
