EduSpace V51

Perubahan:
- Merapikan ritme layout umum pada seluruh halaman siswa: jarak antarkomponen, lebar kartu, grid, tombol, dan perilaku responsif.
- Memperbaiki pesan kosong LKPD: jika seluruh LKPD sudah dikumpulkan, siswa melihat pesan bahwa semua LKPD selesai dan diarahkan ke arsip jawaban, bukan pesan bahwa konten belum tersedia.
- Pesan pencarian kosong dibedakan dari kondisi belum ada konten.
- Menghitung dan menampilkan jumlah LKPD yang tersedia serta jumlah yang sudah dikumpulkan.
- Normalisasi kategori LKPD untuk menangani variasi huruf besar/kecil, spasi, dan label "Lembar Kerja Peserta Didik".
- Pencocokan ID LKPD di arsip menggunakan string agar tipe ID yang berbeda tidak memutus judul konten.

Pemasangan:
1. Backup folder proyek sebelumnya.
2. Ekstrak ZIP dan gunakan folder edu sebagai pengganti.
3. Pertahankan file .env.local milik sendiri; file tersebut tidak disertakan.
4. Jalankan npm install bila dependensi belum tersedia, lalu npm run dev.

Catatan pengujian:
- ZIP diperiksa integritasnya.
- CSS diperiksa keseimbangan kurung kurawal.
- Build Vite dan tes browser belum dapat diverifikasi karena npm ci mengalami timeout pada lingkungan kerja.
- Tidak ada migrasi database baru.
