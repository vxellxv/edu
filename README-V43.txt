EduSpace V43 — Audit alur tugas dan penguncian jawaban

Perbaikan:
- Pembuatan tugas memeriksa sesi autentikasi terlebih dahulu agar tidak membaca user.id dari sesi kosong.
- Mencegah pengiriman ganda saat proses pembuatan tugas atau pengumpulan sedang berjalan.
- Pengumpulan tugas memvalidasi sesi pengguna aktif dan mencocokkan ID pengguna dengan akun yang sedang login.
- Jawaban tugas yang sudah dinilai kini dikunci di tampilan siswa; siswa tetap dapat membuka popup riwayat jawaban, nilai, dan komentar guru.
- Pengiriman LKPD memeriksa sesi login dan mencegah submit ganda.
- Penilaian tugas mencegah pemanggilan ganda saat penyimpanan sedang berlangsung.

Dipertahankan:
- Perbaikan Dashboard V41/V42 dan seluruh halaman/fitur yang sudah ada.
- Popup riwayat refleksi, LKPD, latihan soal, tugas, dan nilai.
- Tidak ada perubahan skema database atau migrasi baru.

Pemeriksaan:
- Pemeriksaan sintaks JSX menggunakan TypeScript transpileModule.
- Pemeriksaan keseimbangan kurung CSS.
- Pemeriksaan integritas arsip ZIP.
- npm ci --offline tidak dapat dijalankan karena paket tidak tersedia di cache lokal; karena itu build Vite dan tes browser belum dapat diverifikasi di lingkungan ini.

Konfigurasi:
- .env.local tidak disertakan. Pertahankan file konfigurasi lokal milik pengguna ketika mengganti folder proyek.
