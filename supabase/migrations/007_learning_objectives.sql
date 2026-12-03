-- EduSpace V18: Tujuan Pembelajaran
-- Jalankan satu kali di Supabase SQL Editor setelah memasang V18.
-- Migrasi ini menambah tabel baru dan tidak mengubah/menghapus data yang sudah ada.

create table if not exists public.learning_objectives (
  id uuid primary key default gen_random_uuid(),
  subject text not null,
  objective text not null,
  sort_order integer not null default 0,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint learning_objectives_subject_not_blank check (length(trim(subject)) > 0),
  constraint learning_objectives_objective_not_blank check (length(trim(objective)) > 0)
);

create index if not exists learning_objectives_subject_idx
  on public.learning_objectives (subject, sort_order, created_at);

-- Pindahkan salinan konten lama berkategori "Tujuan Pembelajaran" ke tabel baru.
-- Data lama di tabel materials tetap dipertahankan; baris duplikat tidak disalin ulang.
insert into public.learning_objectives (subject, objective, created_by, created_at)
select
  coalesce(nullif(trim(m.subject), ''), 'Umum'),
  concat_ws(E'\\n',
    nullif(trim(m.title), ''),
    nullif(trim(regexp_replace(coalesce(m.body_html, ''), '<[^>]*>', ' ', 'g')), '')
  ),
  m.created_by,
  m.created_at
from public.materials m
where m.category = 'Tujuan Pembelajaran'
  and not exists (
    select 1
    from public.learning_objectives lo
    where lo.subject = coalesce(nullif(trim(m.subject), ''), 'Umum')
      and lo.objective = concat_ws(E'\\n',
        nullif(trim(m.title), ''),
        nullif(trim(regexp_replace(coalesce(m.body_html, ''), '<[^>]*>', ' ', 'g')), '')
      )
  );

alter table public.learning_objectives enable row level security;

drop policy if exists "Authenticated users can read learning objectives" on public.learning_objectives;
create policy "Authenticated users can read learning objectives"
  on public.learning_objectives
  for select
  to authenticated
  using (true);

drop policy if exists "Admins can insert learning objectives" on public.learning_objectives;
create policy "Admins can insert learning objectives"
  on public.learning_objectives
  for insert
  to authenticated
  with check (public.is_eduspace_admin());

drop policy if exists "Admins can update learning objectives" on public.learning_objectives;
create policy "Admins can update learning objectives"
  on public.learning_objectives
  for update
  to authenticated
  using (public.is_eduspace_admin())
  with check (public.is_eduspace_admin());

drop policy if exists "Admins can delete learning objectives" on public.learning_objectives;
create policy "Admins can delete learning objectives"
  on public.learning_objectives
  for delete
  to authenticated
  using (public.is_eduspace_admin());

grant select, insert, update, delete on public.learning_objectives to authenticated;
