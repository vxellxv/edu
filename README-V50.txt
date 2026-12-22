EduSpace V50

Perbaikan:
- LKPD yang sudah dikumpulkan oleh siswa saat ini dikeluarkan dari daftar LKPD aktif.
- Kiriman siswa tetap muncul pada bagian Arsip Pengerjaanmu dan dapat dibuka melalui popup.
- Pencocokan user_id dan worksheet_id menggunakan perbandingan string untuk menghindari mismatch tipe ID.
- Daftar LKPD admin tidak diubah.

Pemasangan:
1. Backup folder versi sebelumnya.
2. Ganti folder aplikasi dengan folder edu dari ZIP ini.
3. Pertahankan file .env.local milik sendiri.

Tidak ada migrasi database baru. Build Vite dan tes browser perlu dijalankan pada lingkungan proyek dengan dependensi terpasang dan koneksi Supabase yang sesuai.
