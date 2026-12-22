# EduSpace V22

## Perubahan V22 — Refleksi Kerja
- Halaman Refleksi siswa menampilkan daftar kegiatan terlebih dahulu.
- Siswa memilih salah satu dari tiga topik refleksi sebelum formulir ditampilkan.
- Formulir memiliki tombol kembali ke daftar refleksi.
- Setelah pengiriman berhasil, siswa kembali ke daftar kegiatan.
- Refleksi tetap disimpan ke tabel Supabase `work_reflections` dari V21.
- Tampilan admin untuk membaca refleksi siswa tetap dipertahankan.

## Pemasangan
1. Cadangkan proyek yang sedang digunakan.
2. Ekstrak ZIP dan salin isinya ke folder proyek yang berisi `package.json`.
3. Pertahankan `.env.local` dan folder `node_modules` lokal.
4. Migration V21 `supabase/migrations/010_work_reflections.sql` harus sudah dijalankan. V22 tidak memerlukan migration database baru.
5. Jalankan `npm.cmd run dev` dari folder yang berisi `package.json`.

Catatan: Build Vite dan pengujian koneksi Supabase belum dijalankan dalam proses pembuatan ZIP ini.
