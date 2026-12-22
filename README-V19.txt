EDUSPACE V19 — VIDEO PEMBELAJARAN

Fitur:
- Admin dapat menambah, mengedit, dan menghapus video.
- Video dikelompokkan berdasarkan mata pelajaran.
- Siswa dapat mencari, memfilter, dan menonton video langsung di EduSpace.
- Mendukung tautan YouTube, Vimeo, serta file MP4/WebM/OGG melalui HTTPS.
- Data video disimpan di tabel Supabase video_lessons.

Pemasangan:
1. Cadangkan folder proyek V18 terlebih dahulu.
2. Ekstrak ZIP V19.
3. Salin isi ZIP ke folder proyek yang berisi package.json, lalu pilih Replace jika diminta.
4. Jangan hapus atau timpa file .env.local milik sendiri.
5. Pertahankan node_modules lokal; ZIP ini memang tidak menyertakannya.
6. Buka Supabase SQL Editor, buat New query, lalu jalankan:
   supabase/migrations/008_video_lessons.sql
7. Jalankan npm.cmd run dev dari folder yang berisi package.json.

Catatan database:
- Migration 008 dijalankan satu kali.
- Migration ini hanya menambahkan tabel dan policies video_lessons.
- Tidak mengubah atau menghapus tabel maupun data fitur sebelumnya.
- Migration menggunakan public.is_eduspace_admin(), fungsi yang sudah dipakai migration V18.
