-- EduSpace V36: profil pembuat yang dapat dikelola admin
create table if not exists public.creator_profile (
  id integer primary key check (id = 1),
  display_name text not null default 'Tim EduSpace',
  bio text not null default 'EduSpace dikembangkan sebagai ruang belajar digital yang menyenangkan, interaktif, dan mudah diakses oleh seluruh siswa.',
  updated_at timestamptz not null default now()
);

insert into public.creator_profile (id)
values (1)
on conflict (id) do nothing;

alter table public.creator_profile enable row level security;
drop policy if exists "Authenticated users can view creator profile" on public.creator_profile;
create policy "Authenticated users can view creator profile"
on public.creator_profile for select to authenticated using (true);
drop policy if exists "Admins can manage creator profile" on public.creator_profile;
create policy "Admins can manage creator profile"
on public.creator_profile for all to authenticated
using (public.is_eduspace_admin())
with check (public.is_eduspace_admin());
grant select, insert, update on public.creator_profile to authenticated;
