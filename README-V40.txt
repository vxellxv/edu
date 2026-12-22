EDUSPACE V40 — SECURITY HARDENING & AUDIT

Basis: EduSpace V39.

Pembaruan:
- Menambahkan migrasi 015_security_hardening.sql untuk membatasi eksekusi fungsi database sensitif ke sesi authenticated.
- Mencabut hak akses anon pada tabel inti aplikasi.
- Mempertahankan RLS dan kebijakan role yang sudah ada; tidak mengubah role admin/siswa.
- Tidak menghapus atau mengubah data pengguna.

Catatan penting:
- Jalankan supabase/migrations/015_security_hardening.sql di Supabase SQL Editor setelah migrasi V001-V014.
- Migrasi ini mengasumsikan seluruh tabel dan fungsi dari migrasi sebelumnya sudah ada. Jika ada migrasi yang belum dijalankan, selesaikan secara berurutan terlebih dahulu.
- Jangan pernah memasukkan service_role key ke frontend. Gunakan hanya publishable/anon key di .env.

Audit akses yang ditinjau:
- Profil: pengguna membaca/mengubah nama profil sendiri; admin mengelola sesuai policy.
- Quiz: siswa mengerjakan melalui RPC; kunci jawaban hanya untuk admin.
- Tugas: siswa mengelola pengumpulan miliknya; admin dapat membaca dan memberi nilai.
- Refleksi dan LKPD: siswa mengakses miliknya; admin dapat meninjau pengumpulan sesuai policy.
- Materi, tujuan, video: akses baca mengikuti policy; perubahan dibatasi admin.

Validasi:
- ZIP diperiksa integritasnya.
- npm ci mengalami timeout di lingkungan pengerjaan; build Vite dan tes browser belum terverifikasi.
- Migrasi SQL belum dijalankan ke project Supabase pengguna; keamanan runtime baru dapat dipastikan setelah migrasi diterapkan dan diuji dengan akun admin serta siswa.

Instalasi:
1. Backup folder V39.
2. Ekstrak V40 dan gunakan isi folder proyek.
3. Pertahankan .env lokal.
4. Jalankan migrasi 015 di Supabase SQL Editor setelah memastikan V001-V014 sudah diterapkan.
5. Jalankan npm ci lalu npm run build; uji login admin/siswa dan seluruh alur pengumpulan.
