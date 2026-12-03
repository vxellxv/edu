-- EduSpace V20: dukungan upload file video melalui Supabase Storage.
-- Jalankan setelah migration V19 (008_video_lessons.sql).

alter table public.video_lessons
  alter column video_url drop not null;

alter table public.video_lessons
  add column if not exists source_type text not null default 'link',
  add column if not exists storage_path text;

-- Data V19 yang sudah ada tetap menjadi video berbasis tautan.
update public.video_lessons
set source_type = 'link'
where source_type is null or source_type = '';

alter table public.video_lessons
  drop constraint if exists video_lessons_source_check;

alter table public.video_lessons
  add constraint video_lessons_source_check
  check (
    (source_type = 'link' and video_url is not null and storage_path is null)
    or
    (source_type = 'upload' and video_url is null and storage_path is not null)
  );

-- Bucket privat: video hanya dapat dibaca oleh pengguna yang sudah login.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'video-lessons',
  'video-lessons',
  false,
  104857600,
  array['video/mp4', 'video/webm', 'video/ogg', 'application/ogg']
)
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Hapus policy V20 bila migration dijalankan ulang.
drop policy if exists "Video lessons: authenticated read" on storage.objects;
drop policy if exists "Video lessons: admin upload" on storage.objects;
drop policy if exists "Video lessons: admin update" on storage.objects;
drop policy if exists "Video lessons: admin delete" on storage.objects;

create policy "Video lessons: authenticated read"
on storage.objects for select
to authenticated
using (bucket_id = 'video-lessons');

create policy "Video lessons: admin upload"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'video-lessons'
  and public.is_eduspace_admin()
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Video lessons: admin update"
on storage.objects for update
to authenticated
using (bucket_id = 'video-lessons' and public.is_eduspace_admin())
with check (bucket_id = 'video-lessons' and public.is_eduspace_admin());

create policy "Video lessons: admin delete"
on storage.objects for delete
to authenticated
using (bucket_id = 'video-lessons' and public.is_eduspace_admin());
