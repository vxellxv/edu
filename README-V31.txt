EDUSPACE V31 — MENU TUJUAN PEMBELAJARAN & REFLEKSI KERJA

Tujuan Pembelajaran:
- Halaman tidak lagi langsung menampilkan formulir penulisan.
- Halaman awal menampilkan pilihan mata pelajaran sebagai menu/kartu.
- Siswa memilih mata pelajaran untuk melihat tujuan pembelajarannya.
- Admin mendapat menu Tambah Tujuan dan petunjuk pengelolaan, lalu dapat memilih mata pelajaran untuk melihat/mengedit/menghapus tujuan.
- Form tambah/edit dibuka sebagai tampilan terpisah dan memiliki tombol kembali.
- Setelah penyimpanan berhasil, pengguna kembali ke menu mata pelajaran.
- Data tetap menggunakan tabel learning_objectives yang sudah ada; tidak ada SQL migration baru.

Refleksi Kerja:
- Tampilan admin memiliki ringkasan jumlah refleksi yang masuk.
- Kartu refleksi dibuat dalam grid responsif, tinggi dan jarak lebih konsisten.
- Cuplikan isi refleksi lebih mudah dibaca dan kartu punya ajakan untuk membuka detail.
- Modal isi refleksi diperjelas dengan area baca yang lebih nyaman.
- Kartu siswa diperlebar dan riwayat refleksi ditata sebagai panel terpisah.
- Alur pengiriman dan penyimpanan refleksi tidak diubah.

Pengujian:
- File JSX dan CSS diperbarui.
- npm ci mengalami timeout pada lingkungan pengerjaan, sehingga build Vite dan tes browser belum dapat diverifikasi.
- Jalankan npm ci lalu npm run build di lingkungan lokal sebelum deployment.
