-- EduSpace V11: simpan isi materi rich-text (editor seperti Word / Google Docs).
-- Jalankan satu kali di Supabase SQL Editor setelah migrasi V10.

alter table public.materials
  add column if not exists body_html text not null default '';

-- Akses tabel tetap mengikuti kebijakan RLS materials yang sudah ada:
-- semua pengguna terautentikasi dapat membaca, hanya admin yang dapat mengubah.
