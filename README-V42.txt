EduSpace V42 — Audit defensif Dashboard

Perbaikan:
- Dashboard kini memiliki default props untuk semua koleksi data (materi, video, kuis, profil siswa, refleksi, tugas, pengumpulan, tujuan pembelajaran, dan percobaan kuis).
- Nama pengguna ditangani dengan aman jika kosong/null sehingga pemanggilan .split() tidak menyebabkan crash.
- Menghapus deklarasi kategori yang tidak digunakan di pemetaan kartu dashboard.
- Mempertahankan perbaikan props Dashboard dari V41.

Keamanan paket:
- File .env.local sengaja tidak disertakan. Pertahankan file konfigurasi lokal milikmu saat mengganti folder proyek.
- Gunakan .env.example sebagai contoh nama variabel; jangan memasukkan kredensial ke ZIP atau repositori publik.

Pemeriksaan:
- Sumber diperiksa untuk memastikan Dashboard memiliki default props dan fallback nama pengguna.
- ZIP diperiksa integritasnya.
- npm ci mengalami timeout pada lingkungan pemeriksaan; karena itu build Vite dan tes browser belum dapat dijalankan.
- Tidak ada perubahan database atau migrasi baru.
