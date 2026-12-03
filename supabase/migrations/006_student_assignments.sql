-- EduSpace V14: tugas menulis dengan deadline dan pengumpulan yang dapat diedit sebelum deadline.
-- Jalankan SEKALI di Supabase SQL Editor menggunakan New query setelah migrasi V005.

create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subject text not null default 'Umum',
  instructions text not null,
  due_at timestamptz not null,
  is_published boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint assignments_due_future check (due_at > created_at)
);

create table if not exists public.assignment_submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  content text not null,
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  score numeric(5,2) check (score is null or (score >= 0 and score <= 100)),
  feedback text,
  graded_at timestamptz,
  unique (assignment_id, user_id)
);

create index if not exists assignment_submissions_assignment_idx on public.assignment_submissions(assignment_id);
create index if not exists assignment_submissions_user_idx on public.assignment_submissions(user_id);

alter table public.assignments enable row level security;
alter table public.assignment_submissions enable row level security;

drop policy if exists "Admins can read student profiles" on public.profiles;
create policy "Admins can read student profiles"
on public.profiles for select to authenticated
using (public.is_eduspace_admin());

drop policy if exists "Students read published assignments and admins all" on public.assignments;
create policy "Students read published assignments and admins all"
on public.assignments for select to authenticated
using (is_published = true or public.is_eduspace_admin());

drop policy if exists "Admins manage assignments" on public.assignments;
create policy "Admins manage assignments"
on public.assignments for all to authenticated
using (public.is_eduspace_admin()) with check (public.is_eduspace_admin());

drop policy if exists "Students and admins read assignment submissions" on public.assignment_submissions;
create policy "Students and admins read assignment submissions"
on public.assignment_submissions for select to authenticated
using (user_id = (select auth.uid()) or public.is_eduspace_admin());

drop policy if exists "Students submit before deadline" on public.assignment_submissions;
create policy "Students submit before deadline"
on public.assignment_submissions for insert to authenticated
with check (
  user_id = (select auth.uid())
  and exists (select 1 from public.assignments a where a.id = assignment_id and a.is_published = true and a.due_at > now())
);

drop policy if exists "Students edit own ungraded submission before deadline" on public.assignment_submissions;
create policy "Students edit own ungraded submission before deadline"
on public.assignment_submissions for update to authenticated
using (
  user_id = (select auth.uid()) and graded_at is null
  and exists (select 1 from public.assignments a where a.id = assignment_id and a.due_at > now())
)
with check (
  user_id = (select auth.uid()) and graded_at is null
  and exists (select 1 from public.assignments a where a.id = assignment_id and a.due_at > now())
);

drop policy if exists "Admins grade assignment submissions" on public.assignment_submissions;
create policy "Admins grade assignment submissions"
on public.assignment_submissions for update to authenticated
using (public.is_eduspace_admin()) with check (public.is_eduspace_admin());

grant select, insert, update, delete on public.assignments to authenticated;
grant select, insert on public.assignment_submissions to authenticated;
-- Siswa hanya diberi izin mengubah isi jawaban; admin diberi izin menilai.
grant update(content) on public.assignment_submissions to authenticated;
grant update(score, feedback, graded_at) on public.assignment_submissions to authenticated;

-- Nama siswa untuk tampilan admin diambil dari profiles saat query berikutnya dapat ditambahkan.
