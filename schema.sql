-- EduSpace V5: jalankan seluruh isi file ini di Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    'student'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'Materi',
  subject text not null default 'Bahasa Indonesia',
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_eduspace_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

alter table public.profiles enable row level security;
alter table public.materials enable row level security;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
on public.profiles for select to authenticated
using (id = (select auth.uid()));

drop policy if exists "Admins can update profiles" on public.profiles;
create policy "Admins can update profiles"
on public.profiles for update to authenticated
using (public.is_eduspace_admin())
with check (public.is_eduspace_admin());

drop policy if exists "Authenticated users can read materials" on public.materials;
create policy "Authenticated users can read materials"
on public.materials for select to authenticated using (true);

drop policy if exists "Admins can insert materials" on public.materials;
create policy "Admins can insert materials"
on public.materials for insert to authenticated
with check (public.is_eduspace_admin());

drop policy if exists "Admins can update materials" on public.materials;
create policy "Admins can update materials"
on public.materials for update to authenticated
using (public.is_eduspace_admin())
with check (public.is_eduspace_admin());

drop policy if exists "Admins can delete materials" on public.materials;
create policy "Admins can delete materials"
on public.materials for delete to authenticated
using (public.is_eduspace_admin());

grant usage on schema public to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.materials to authenticated;

-- Setelah akun admin dibuat lewat form Daftar, ganti email di bawah lalu jalankan:
-- update public.profiles
-- set role = 'admin'
-- where id = (select id from auth.users where email = 'EMAIL_ADMIN_KAMU');

-- EduSpace V6: paket latihan dan pengerjaan satu kali per siswa.
create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subject text not null default 'Umum',
  description text,
  questions jsonb not null default '[]'::jsonb,
  is_published boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint quizzes_questions_array check (jsonb_typeof(questions) = 'array')
);

create table if not exists public.quiz_answer_keys (
  quiz_id uuid primary key references public.quizzes(id) on delete cascade,
  answers jsonb not null check (jsonb_typeof(answers) = 'array'),
  created_at timestamptz not null default now()
);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  answers jsonb not null,
  score integer not null check (score between 0 and 100),
  submitted_at timestamptz not null default now(),
  constraint one_attempt_per_student unique (quiz_id, user_id)
);

alter table public.quizzes enable row level security;
alter table public.quiz_answer_keys enable row level security;
alter table public.quiz_attempts enable row level security;

drop policy if exists "Users can read published quizzes" on public.quizzes;
create policy "Users can read published quizzes" on public.quizzes
for select to authenticated using (is_published or public.is_eduspace_admin());
drop policy if exists "Admins manage quizzes" on public.quizzes;
create policy "Admins manage quizzes" on public.quizzes
for all to authenticated using (public.is_eduspace_admin()) with check (public.is_eduspace_admin());

drop policy if exists "Admins manage quiz answer keys" on public.quiz_answer_keys;
create policy "Admins manage quiz answer keys" on public.quiz_answer_keys
for all to authenticated using (public.is_eduspace_admin()) with check (public.is_eduspace_admin());
drop policy if exists "Students read own attempts" on public.quiz_attempts;
create policy "Students read own attempts" on public.quiz_attempts
for select to authenticated using (user_id = (select auth.uid()) or public.is_eduspace_admin());

grant select, insert, update, delete on public.quizzes to authenticated;
grant select, insert, update, delete on public.quiz_answer_keys to authenticated;
grant select on public.quiz_attempts to authenticated;


-- Penilaian format Google Forms (versi terbaru).
-- EduSpace: pembaruan penilaian untuk format formulir (pilihan ganda, checkbox, jawaban singkat, esai)
-- Jalankan file ini di Supabase SQL Editor setelah memasang versi aplikasi ini.

create or replace function public.submit_quiz_attempt(p_quiz_id uuid, p_answers jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_keys jsonb;
  v_questions jsonb;
  v_question jsonb;
  v_given jsonb;
  v_key jsonb;
  v_total_points numeric := 0;
  v_earned_points numeric := 0;
  v_points numeric;
  v_type text;
  v_i integer := 0;
  v_score integer;
begin
  if v_user is null then
    raise exception 'Harus login untuk mengerjakan latihan.';
  end if;

  if jsonb_typeof(p_answers) <> 'object' then
    raise exception 'Format jawaban tidak valid.';
  end if;

  select q.questions, k.answers
    into v_questions, v_keys
  from public.quizzes q
  join public.quiz_answer_keys k on k.quiz_id = q.id
  where q.id = p_quiz_id and q.is_published = true;

  if v_questions is null or v_keys is null then
    raise exception 'Paket latihan tidak tersedia.';
  end if;

  for v_question in select value from jsonb_array_elements(v_questions)
  loop
    v_type := coalesce(v_question ->> 'type', 'multiple_choice');
    v_key := v_keys -> v_i;
    v_given := p_answers -> v_i::text;
    v_points := greatest(coalesce((v_question ->> 'points')::numeric, 10), 1);

    -- Esai/paragraf dikumpulkan untuk penilaian manual, tidak masuk skor otomatis.
    if v_type <> 'paragraph' then
      v_total_points := v_total_points + v_points;
      if v_type = 'short_answer' then
        if lower(trim(coalesce(v_given #>> '{}', ''))) = lower(trim(coalesce(v_key #>> '{}', ''))) then
          v_earned_points := v_earned_points + v_points;
        end if;
      elsif v_given is not null and v_given = v_key then
        -- JSONB equality menangani angka pilihan ganda dan array checkbox.
        v_earned_points := v_earned_points + v_points;
      end if;
    end if;
    v_i := v_i + 1;
  end loop;

  if v_total_points = 0 then
    v_score := 0;
  else
    v_score := round((v_earned_points / v_total_points) * 100)::integer;
  end if;

  insert into public.quiz_attempts (quiz_id, user_id, answers, score)
  values (p_quiz_id, v_user, p_answers, v_score);

  return v_score;
end;
$$;

revoke all on function public.submit_quiz_attempt(uuid, jsonb) from public;
grant execute on function public.submit_quiz_attempt(uuid, jsonb) to authenticated;
