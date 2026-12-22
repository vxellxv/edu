EduSpace V34 — Student UI & Admin Alignment

Perubahan:
- Merapikan posisi tombol "Buat latihan" agar rata kanan pada header menu Latihan Soal admin, dengan penyesuaian layar kecil.
- Memperbarui halaman Refleksi Kerja siswa: kartu ajakan menulis, riwayat refleksi, dan form menulis.
- Menyamakan hierarki visual kartu latihan, status latihan selesai, ringkasan nilai, dan area jawaban LKPD siswa.
- Mempertahankan alur data, autentikasi, Supabase, dan fitur yang sudah ada.

Database: tidak ada perubahan skema atau migrasi.

Catatan pengujian:
- Arsip ZIP diperiksa integritasnya.
- Build Vite dan uji browser belum dapat diverifikasi pada lingkungan ini karena dependensi node_modules tidak tersedia.

Pemasangan:
1. Cadangkan folder proyek yang sedang dipakai.
2. Ekstrak isi EduSpace-V34.zip.
3. Ganti folder proyek lama dengan folder edu dari arsip ini (jangan menimpa file .env yang berisi kredensial milikmu; pindahkan nilainya ke folder baru).
4. Jalankan npm install bila diperlukan, lalu npm run dev untuk memeriksa tampilan.
