EDUSPACE V36

Fokus pembaruan:
1. Tombol notifikasi sekarang membuka pusat informasi berbasis data yang sudah dimuat dari Supabase, bukan lagi pesan statis.
2. Admin melihat aktivitas pengumpulan refleksi, tugas, LKPD, dan hasil latihan.
3. Siswa melihat konten belajar yang tersedia serta informasi penilaian tugas/latihan jika data penilaian tersedia.
4. Setiap item notifikasi dapat diklik untuk menuju menu terkait.
5. Profil Pembuat tidak lagi berupa teks demo. Admin dapat mengubah nama pengembang dan deskripsi, sedangkan siswa melihat profil yang tersimpan.
6. Menambahkan migration 013_creator_profile.sql untuk menyimpan profil pembuat dengan kebijakan RLS: pengguna terautentikasi dapat membaca, hanya admin dapat mengelola.

PENTING - DATABASE:
Sebelum fitur Profil Pembuat dapat disimpan, jalankan file supabase/migrations/013_creator_profile.sql di Supabase SQL Editor menggunakan akun proyek yang memiliki hak migrasi.
Notifikasi memanfaatkan tabel yang sudah digunakan aplikasi; tidak membuat tabel notifikasi terpisah dan tidak mengubah data pengumpulan.

Pengecekan:
- Arsip ZIP diuji integritasnya.
- JSX akan diparse secara lokal.
- Build Vite/browser belum dapat diklaim berhasil bila dependensi belum tersedia.

Instalasi:
1. Backup folder project versi sebelumnya.
2. Ekstrak ZIP dan gunakan isi folder edu sebagai project terbaru.
3. Pertahankan file .env lokal.
4. Jalankan migration 013 di Supabase.
5. Jalankan npm install bila perlu, lalu npm run dev untuk uji lokal.
