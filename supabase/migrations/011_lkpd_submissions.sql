-- EduSpace V28: jawaban LKPD siswa
create table if not exists public.lkpd_submissions (
  id uuid primary key default gen_random_uuid(),
  worksheet_id uuid not null references public.materials(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  answer text not null,
  submitted_at timestamptz not null default now(),
  unique (worksheet_id, user_id)
);


alter table public.lkpd_submissions enable row level security;

drop policy if exists "Students can read own LKPD submissions" on public.lkpd_submissions;
create policy "Students can read own LKPD submissions"
on public.lkpd_submissions for select to authenticated
using (user_id = (select auth.uid()) or public.is_eduspace_admin());

drop policy if exists "Students can create own LKPD submissions" on public.lkpd_submissions;
create policy "Students can create own LKPD submissions"
on public.lkpd_submissions for insert to authenticated
with check (user_id = (select auth.uid()) and not public.is_eduspace_admin());

drop policy if exists "Students can update own LKPD submissions" on public.lkpd_submissions;
create policy "Students can update own LKPD submissions"
on public.lkpd_submissions for update to authenticated
using (user_id = (select auth.uid()) and not public.is_eduspace_admin())
with check (user_id = (select auth.uid()) and not public.is_eduspace_admin());

grant select, insert, update on public.lkpd_submissions to authenticated;
