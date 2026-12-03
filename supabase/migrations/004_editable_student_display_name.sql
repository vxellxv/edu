-- EduSpace V9: izinkan setiap pengguna mengubah nama tampilannya sendiri.
-- Jalankan satu kali di Supabase SQL Editor setelah migrasi V8 (003).

-- Pengguna hanya boleh memperbarui kolom full_name, bukan role atau kolom lainnya.
revoke update on table public.profiles from authenticated;
grant update (full_name) on table public.profiles to authenticated;

-- Setiap pengguna hanya dapat mengubah baris profil miliknya sendiri.
drop policy if exists "Users can update own profile name" on public.profiles;
create policy "Users can update own profile name"
on public.profiles
for update
to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

-- Kebijakan admin yang sudah ada tetap dipertahankan.
