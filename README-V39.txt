EDUSPACE V39 — DASHBOARD DATA-DRIVEN

Basis: EduSpace V38.

Pembaruan:
- Kartu menu di dashboard tidak lagi menampilkan jumlah contoh yang ditulis statis; jumlah dihitung dari data tujuan, materi, video, latihan, tugas, refleksi, dan hasil nilai yang berhasil dimuat.
- Rekomendasi aktivitas tidak lagi mengarah ke judul materi/video/latihan fiktif. Rekomendasi menggunakan konten aktual yang tersedia di akun.
- Dashboard menampilkan keadaan kosong yang jelas jika belum ada konten yang dapat direkomendasikan.
- Tetap mempertahankan gaya visual per-menu V38 dan fitur sebelumnya.

Database:
- Tidak ada migrasi baru.
- Tidak ada perubahan skema atau data Supabase.

Validasi:
- Arsip ZIP diperiksa setelah dibuat.
- Build Vite dan tes browser belum diklaim berhasil; jalankan npm ci lalu npm run build pada lingkungan dengan akses dependensi.

Instalasi:
1. Backup folder V38.
2. Ekstrak ZIP V39 dan gunakan isi folder proyek.
3. Pertahankan file .env lokal.
