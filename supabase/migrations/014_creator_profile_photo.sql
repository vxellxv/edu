-- EduSpace V37: foto profil untuk Profil Pembuat.
alter table public.creator_profile
  add column if not exists avatar_url text;

-- Bucket publik agar foto profil dapat ditampilkan kepada siswa dan admin.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'creator-profile',
  'creator-profile',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = true,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Creator profile photo: public read" on storage.objects;
drop policy if exists "Creator profile photo: admin upload" on storage.objects;
drop policy if exists "Creator profile photo: admin update" on storage.objects;
drop policy if exists "Creator profile photo: admin delete" on storage.objects;

create policy "Creator profile photo: public read"
on storage.objects for select
using (bucket_id = 'creator-profile');

create policy "Creator profile photo: admin upload"
on storage.objects for insert to authenticated
with check (bucket_id = 'creator-profile' and public.is_eduspace_admin());

create policy "Creator profile photo: admin update"
on storage.objects for update to authenticated
using (bucket_id = 'creator-profile' and public.is_eduspace_admin())
with check (bucket_id = 'creator-profile' and public.is_eduspace_admin());

create policy "Creator profile photo: admin delete"
on storage.objects for delete to authenticated
using (bucket_id = 'creator-profile' and public.is_eduspace_admin());
