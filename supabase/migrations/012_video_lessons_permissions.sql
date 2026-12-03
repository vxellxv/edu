-- EduSpace V32: perbaikan hak akses tabel video_lessons.
-- Jalankan sekali di Supabase SQL Editor menggunakan role postgres.
-- Tidak menghapus tabel, video, maupun data yang sudah tersimpan.

-- GRANT diperlukan selain RLS policy. Policy saja tidak memberi hak akses tabel.
grant select, insert, update, delete on table public.video_lessons to authenticated;

-- Pastikan RLS tetap aktif dan policy sesuai peran.
alter table public.video_lessons enable row level security;

drop policy if exists "Video lessons: published read" on public.video_lessons;
drop policy if exists "Video lessons: admin insert" on public.video_lessons;
drop policy if exists "Video lessons: admin update" on public.video_lessons;
drop policy if exists "Video lessons: admin delete" on public.video_lessons;

create policy "Video lessons: published read"
on public.video_lessons for select
to authenticated
using (is_published = true or public.is_eduspace_admin());

create policy "Video lessons: admin insert"
on public.video_lessons for insert
to authenticated
with check (public.is_eduspace_admin());

create policy "Video lessons: admin update"
on public.video_lessons for update
to authenticated
using (public.is_eduspace_admin())
with check (public.is_eduspace_admin());

create policy "Video lessons: admin delete"
on public.video_lessons for delete
to authenticated
using (public.is_eduspace_admin());
