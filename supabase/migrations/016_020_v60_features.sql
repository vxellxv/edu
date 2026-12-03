-- EduSpace V60: fitur tambahan V56-V60. Additive-only; tidak mengubah tabel lama.
-- Jalankan SEKALI setelah migration 015_security_hardening.sql.

create table if not exists public.learning_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  material_id uuid not null references public.materials(id) on delete cascade,
  completed_at timestamptz not null default now(),
  unique(user_id, material_id)
);
alter table public.learning_progress enable row level security;
drop policy if exists learning_progress_read on public.learning_progress;
create policy learning_progress_read on public.learning_progress for select to authenticated
using (user_id = auth.uid() or public.is_eduspace_admin());
drop policy if exists learning_progress_insert on public.learning_progress;
create policy learning_progress_insert on public.learning_progress for insert to authenticated
with check (user_id = auth.uid());

create table if not exists public.evaluations (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subject text not null default 'Umum',
  description text not null,
  due_at timestamptz,
  is_published boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.evaluations enable row level security;
drop policy if exists evaluations_read on public.evaluations;
create policy evaluations_read on public.evaluations for select to authenticated
using (is_published or public.is_eduspace_admin());
drop policy if exists evaluations_admin_write on public.evaluations;
create policy evaluations_admin_write on public.evaluations for all to authenticated
using (public.is_eduspace_admin()) with check (public.is_eduspace_admin());

create table if not exists public.evaluation_submissions (
  id uuid primary key default gen_random_uuid(),
  evaluation_id uuid not null references public.evaluations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  response text not null,
  submitted_at timestamptz not null default now(),
  score numeric(5,2) check (score between 0 and 100),
  graded_at timestamptz,
  unique(evaluation_id,user_id)
);
alter table public.evaluation_submissions enable row level security;
drop policy if exists evaluation_submissions_read on public.evaluation_submissions;
create policy evaluation_submissions_read on public.evaluation_submissions for select to authenticated
using (user_id = auth.uid() or public.is_eduspace_admin());
drop policy if exists evaluation_submissions_student_insert on public.evaluation_submissions;
create policy evaluation_submissions_student_insert on public.evaluation_submissions for insert to authenticated
with check (user_id = auth.uid());
drop policy if exists evaluation_submissions_student_update on public.evaluation_submissions;
create policy evaluation_submissions_student_update on public.evaluation_submissions for update to authenticated
using (user_id = auth.uid() and score is null) with check (user_id = auth.uid() and score is null and graded_at is null);
drop policy if exists evaluation_submissions_admin_grade on public.evaluation_submissions;
create policy evaluation_submissions_admin_grade on public.evaluation_submissions for update to authenticated
using (public.is_eduspace_admin()) with check (public.is_eduspace_admin());

create table if not exists public.bibliography (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text,
  year integer check (year is null or year between 1000 and 2200),
  publisher text,
  source_url text,
  subject text not null default 'Umum',
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.bibliography enable row level security;
drop policy if exists bibliography_read on public.bibliography;
create policy bibliography_read on public.bibliography for select to authenticated using (true);
drop policy if exists bibliography_admin_write on public.bibliography;
create policy bibliography_admin_write on public.bibliography for all to authenticated
using (public.is_eduspace_admin()) with check (public.is_eduspace_admin());

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  title text not null,
  body text not null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  read_at timestamptz
);
alter table public.notifications enable row level security;
drop policy if exists notifications_read on public.notifications;
create policy notifications_read on public.notifications for select to authenticated
using (user_id = auth.uid() or (user_id is null and public.is_eduspace_admin()) or public.is_eduspace_admin());
drop policy if exists notifications_admin_insert on public.notifications;
create policy notifications_admin_insert on public.notifications for insert to authenticated
with check (public.is_eduspace_admin() and created_by = auth.uid());
drop policy if exists notifications_owner_update on public.notifications;
create policy notifications_owner_update on public.notifications for update to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());

grant select, insert, update on public.learning_progress to authenticated;
grant select, insert, update, delete on public.evaluations to authenticated;
grant select, insert, update on public.evaluation_submissions to authenticated;
grant select, insert, update, delete on public.bibliography to authenticated;
grant select, insert, update on public.notifications to authenticated;
revoke all on public.learning_progress, public.evaluations, public.evaluation_submissions, public.bibliography, public.notifications from anon;
