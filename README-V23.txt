# EduSpace V23

## Perubahan V23 — Penyederhanaan Refleksi Kerja
- Siswa kini melihat satu kartu "Refleksi pembelajaran" untuk memulai tulisan; pilihan tiga topik dihapus.
- Form refleksi menggunakan pertanyaan umum, tidak menyimpan prefix topik, dan tetap mengirim isi tulisan ke Supabase `work_reflections`.
- Riwayat refleksi siswa yang pernah dikirim tetap ditampilkan.
- Admin melihat daftar refleksi berbentuk kartu ringkas. Klik kartu untuk membuka pop-up/modal yang menampilkan nama siswa, tanggal, dan isi refleksi. Modal dapat ditutup melalui tombol tutup, tombol Tutup, atau klik area luar.
- Tidak ada migration database baru.


## Pemeriksaan
- Perubahan kode dan stylesheet telah diterapkan.
- Build Vite belum dapat diverifikasi: instalasi dependency `npm install` pada lingkungan pengerjaan mengalami timeout, dan `vite` tidak tersedia untuk menjalankan `npm run build`.
- Sebelum digunakan, jalankan `npm install` di komputer lokal, lalu `npm run build` dan uji akun siswa/admin.


## Menjalankan
1. Backup versi sebelumnya.
2. Ekstrak ZIP ini.
3. Pertahankan file `.env.local` milikmu dan jangan membagikan kredensialnya.
4. Jalankan `npm install` (jika dependencies belum tersedia).
5. Jalankan `npm.cmd run dev`.
6. Uji Refleksi Kerja menggunakan akun siswa dan admin.
