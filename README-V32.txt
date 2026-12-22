EDUSPACE V32 — VIDEO, LATIHAN, DAN NAVIGASI

Perubahan:
- Perbaikan hak akses tabel video_lessons. Migration baru memberi GRANT tabel kepada role authenticated dan menegakkan ulang RLS policies tanpa menghapus data.
- Form tambah/edit video dirapikan dengan header, pengelompokan field, pilihan sumber video, dan footer aksi yang lebih jelas.
- Form pembuatan latihan dirapikan: header bertahap, tombol kembali yang jelas, dan area aksi yang lebih konsisten.
- Riwayat navigasi browser sekarang menyimpan snapshot subhalaman agar tombol Back kembali ke langkah sebelumnya, bukan mereset langsung ke dashboard.

PENTING — DATABASE:
1. Buka Supabase Dashboard → SQL Editor.
2. Jalankan file supabase/migrations/012_video_lessons_permissions.sql.
3. Refresh aplikasi / login ulang.

Migration ini mengasumsikan migration video_lessons V19/V20 sudah membuat tabel public.video_lessons dan fungsi public.is_eduspace_admin(). Jika tabel belum ada, jalankan dahulu migration 008_video_lessons.sql dan 009_video_file_upload.sql secara berurutan.

Tidak ada data video yang dihapus. Migration hanya menambahkan hak akses tabel dan memperbarui policies.

Pengujian:
- ZIP integrity diperiksa saat paket dibuat.
- Build Vite dan uji browser perlu diverifikasi di lingkungan proyek karena dependensi lokal belum tersedia pada sesi pembuatan.
