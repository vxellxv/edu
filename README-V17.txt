EDUSPACE V17 - RINGKASAN NILAI TERPADU

Perubahan V17:
- Ringkasan Nilai siswa menggabungkan nilai Latihan Soal dan Tugas Menulis yang sudah dinilai.
- Menampilkan rata-rata nilai, jumlah latihan, jumlah tugas yang sudah dinilai, dan riwayat nilai beserta komentar.
- Ringkasan Nilai admin menampilkan rata-rata keseluruhan dan rekap per siswa dari hasil latihan dan tugas menulis.
- Tidak ada perubahan database atau SQL baru. Menggunakan tabel dan fungsi yang sudah tersedia dari migrasi V8 dan V14.

Pemasangan:
1. Ekstrak ZIP ke folder baru atau backup folder project sebelumnya.
2. Pastikan file .env.local tetap ada (sudah disertakan dalam ZIP ini).
3. Buka folder eduspace di VS Code.
4. Jalankan: npm.cmd install
5. Jalankan: npm.cmd run dev

Catatan:
Build produksi belum dapat diverifikasi di lingkungan pembuat karena instalasi dependensi npm tidak selesai. Jalankan perintah di atas pada komputer lokal dan kabari jika terminal menampilkan error.
