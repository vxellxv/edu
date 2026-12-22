
EduSpace V28 — LKPD Interaktif

Perubahan:
- LKPD kini memiliki area jawaban siswa yang tersimpan ke Supabase.
- Siswa dapat mengumpulkan jawaban dan memperbaruinya.
- Admin dapat melihat daftar pengumpulan per LKPD dan membuka jawaban lengkap.
- Menambahkan tabel lkpd_submissions dengan RLS pada migration 011.
- Styling area jawaban/admin diselaraskan dengan tema EduSpace dan responsif.

Setup database wajib:
Jalankan supabase/migrations/011_lkpd_submissions.sql di Supabase SQL Editor sebelum menggunakan fitur LKPD V28.

Build check: JSX syntax diperiksa menggunakan TypeScript transpile (0 diagnostics). Build Vite belum dijalankan karena dependencies tidak tersedia di cache offline.
