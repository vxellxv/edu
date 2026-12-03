-- EduSpace V21: penyimpanan Refleksi Kerja siswa.
-- Jalankan setelah migration V20 (009_video_file_upload.sql).

create table if not exists public.work_reflections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  content text not null check (char_length(trim(content)) between 1 and 3000),
  created_at timestamptz not null default now()
);

create index if not exists work_reflections_user_created_idx
  on public.work_reflections (user_id, created_at desc);

alter table public.work_reflections enable row level security;

drop policy if exists "Students read own reflections" on public.work_reflections;
drop policy if exists "Students submit own reflections" on public.work_reflections;
drop policy if exists "Admins read all reflections" on public.work_reflections;

create policy "Students read own reflections"
on public.work_reflections for select
to authenticated
using (user_id = auth.uid());

create policy "Students submit own reflections"
on public.work_reflections for insert
to authenticated
with check (user_id = auth.uid());

create policy "Admins read all reflections"
on public.work_reflections for select
to authenticated
using (public.is_eduspace_admin());

grant select, insert on public.work_reflections to authenticated;
