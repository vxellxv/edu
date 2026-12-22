EDUSPACE V37

Pembaruan:
1. Profil Pembuat mendukung foto profil JPG, PNG, dan WebP maksimal 2 MB.
2. Foto dapat dipilih, dipratinjau, disimpan ke Supabase Storage, ditampilkan kepada admin dan siswa, serta dihapus.
3. Validasi tipe dan ukuran file dilakukan sebelum unggah.
4. Header menu Materi, LKPD, Contoh Teks, Daftar Pustaka, Pembelajaran, Tugas Menulis, dan Evaluasi memiliki penjelasan spesifik serta ringkasan jumlah konten.
5. Alur konten menggunakan data materials yang sudah ada; tidak membuat konten contoh atau mengisi data palsu.

MIGRASI WAJIB:
Jalankan supabase/migrations/014_creator_profile_photo.sql di Supabase SQL Editor.
Migration ini menambahkan kolom avatar_url dan bucket Storage creator-profile beserta policy akses.
Migration 013_creator_profile.sql dari V36 tetap harus sudah dijalankan untuk tabel creator_profile.

Catatan:
- Tidak ada perubahan pada tabel jawaban, tugas, LKPD, atau nilai.
- Uji unggah foto memerlukan Supabase yang sudah dikonfigurasi dan migration 014 telah dijalankan.
- Build dan browser test hanya boleh dinyatakan berhasil setelah dijalankan dengan dependensi terpasang.

Instalasi:
1. Backup project V36.
2. Ekstrak ZIP dan gunakan folder edu sebagai project.
3. Pertahankan file .env lokal.
4. Jalankan migration 014 di Supabase SQL Editor.
5. Jalankan npm install lalu npm run build untuk build lokal.
