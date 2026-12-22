EDUSPACE V21 - REFLEKSI KERJA TERSIMPAN

Pembaruan:
- Refleksi siswa kini disimpan ke Supabase, bukan hanya status demo di browser.
- Siswa dapat melihat riwayat refleksi miliknya.
- Admin dapat membaca refleksi seluruh siswa beserta nama dan waktu pengiriman.
- Refleksi tetap tersedia setelah halaman di-refresh.
- Batas isi refleksi: 3.000 karakter.

CARA MEMASANG:
1. Cadangkan folder proyek yang sedang digunakan.
2. Ekstrak ZIP V21 ke folder proyek yang berisi package.json, lalu timpa file yang diperbarui.
3. Jangan timpa atau menghapus .env.local milikmu.
4. Di Supabase SQL Editor, jalankan file:
   supabase/migrations/010_work_reflections.sql
5. Jalankan aplikasi dari folder yang berisi package.json:
   npm.cmd run dev

CATATAN:
- V21 dibuat melanjutkan source V20.
- Jangan masukkan node_modules, dist, .git, atau .env.local ke ZIP saat berbagi proyek.
- Build Vite belum dapat diverifikasi di lingkungan pembuatan ini; lakukan uji lokal setelah pemasangan.
