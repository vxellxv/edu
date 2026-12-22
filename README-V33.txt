EduSpace V33 — Popup Video & Pembuat Latihan

Perubahan:
1. Form Tambah Video dan Edit Video sekarang tampil sebagai popup/modal di tengah layar dengan backdrop gelap dan blur. Konten modal dapat discroll, klik area luar menutup dengan kembali ke halaman sebelumnya, dan tombol kembali tetap tersedia.
2. Form Buat Latihan dan Edit Latihan sekarang tampil sebagai popup/modal yang konsisten. Modal responsif di desktop dan mobile, dengan area tombol aksi tetap mudah dijangkau.
3. Membuka Edit Latihan kini menambahkan riwayat halaman sehingga tombol Kembali/browser back kembali ke daftar latihan, bukan langsung ke tab utama.
4. Tidak mengubah struktur tabel atau data Supabase.

Instalasi:
- Ganti folder proyek dengan isi folder edu dari ZIP ini (pertahankan .env.local milik sendiri).
- Tidak ada migration database tambahan untuk V33.

Pengujian:
- Pemeriksaan struktur ZIP dilakukan setelah paket dibuat.
- Build Vite dan tes browser belum dapat dijalankan di lingkungan ini karena dependensi proyek tidak tersedia (node_modules belum terpasang).
