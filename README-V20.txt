EDUSPACE V20 — UPLOAD VIDEO + LINK YOUTUBE

Pembaruan:
- Admin dapat memilih sumber video: upload file dari perangkat atau tautan.
- Upload mendukung MP4, WebM, dan OGG dengan batas 100 MB per file.
- File disimpan di bucket privat Supabase Storage bernama video-lessons.
- Video upload diputar melalui signed URL untuk pengguna yang login.
- Tautan YouTube tetap didukung; dukungan Vimeo dan URL video HTTPS lama tetap dipertahankan.
- Video V19 yang sudah tersimpan tetap menjadi sumber link dan tidak dihapus.
- Admin dapat mengganti file saat mengedit video. Menghapus video juga menghapus file terkait dari Storage.

CARA PEMASANGAN
1. Cadangkan folder proyek saat ini.
2. Ekstrak ZIP V20 dan salin/replace file ke folder proyek yang berisi package.json.
3. JANGAN timpa atau hapus .env.local milikmu.
4. Jangan hapus node_modules lokal; ZIP ini tidak menyertakannya.
5. Di Supabase SQL Editor, jalankan file:
   supabase/migrations/009_video_file_upload.sql
6. Jika migration V19 (008_video_lessons.sql) belum pernah dijalankan, jalankan 008 terlebih dahulu. Jika sudah, jangan jalankan ulang 008; langsung jalankan 009.
7. Migration 009 dijalankan setelah tabel video_lessons tersedia.
8. Jalankan dari folder yang berisi package.json:
   npm.cmd run dev

CATATAN
- Bucket video-lessons dibuat privat. Hanya pengguna login yang dapat membaca video.
- Hanya admin yang dapat upload, mengubah, atau menghapus file.
- Batas upload aplikasi dan bucket adalah 100 MB. Batas aktual juga mengikuti kuota dan konfigurasi proyek Supabase.
- ZIP ini tidak menyertakan .env.local, node_modules, dist, maupun .git.
