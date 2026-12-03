-- EduSpace V19/V20: tabel video pembelajaran.
-- Aman dijalankan sebelum migration 009; tidak menghapus data yang sudah ada.

create table if not exists public.video_lessons (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subject text not null default 'Umum',
  description text not null default '',
  video_url text,
  is_published boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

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
