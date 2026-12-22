EduSpace V41 — Perbaikan Dashboard

Perbaikan:
- Memperbaiki ReferenceError `assignments is not defined` pada komponen Dashboard.
- Dashboard sekarang menerima props `assignments`, `assignmentSubmissions`, `objectives`, dan `attempts` dari App.
- Ini juga memperbaiki potensi ReferenceError berikutnya pada penghitung kartu modul dashboard yang memakai data-data tersebut.

Pemasangan:
1. Backup folder EduSpace yang sekarang.
2. Ekstrak ZIP ini.
3. Ganti folder proyek dengan folder `edu` dari ZIP.
4. Pertahankan konfigurasi `.env.local` milikmu dan jangan unggah kredensial.

Pemeriksaan:
- Memastikan seluruh nama data yang dipakai Dashboard dikirim sebagai props.
- ZIP diperiksa integritasnya.
- Build Vite/browser belum dapat dijalankan karena folder node_modules tidak tersedia pada lingkungan pemeriksaan.
- Tidak ada migrasi database baru.
