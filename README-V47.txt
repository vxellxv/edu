EduSpace V47

Perubahan:
- Menyamakan gaya ikon judul menu dengan ikon Lucide berukuran dan wadah visual yang konsisten; ikon Profil Pembuat dibedakan dari Profil Saya.
- Merapikan kartu tugas pada sisi siswa, termasuk tata letak responsif untuk layar kecil.
- Pada daftar tugas siswa, tugas yang sudah dikumpulkan kini memiliki aksi "Lihat kiriman" yang langsung membuka popup riwayat berisi jawaban, tanggal, nilai, dan umpan balik (jika tersedia).
- Aksi "Edit jawaban" tetap tersedia terpisah selama tugas masih bisa diedit.
- Menghilangkan tombol riwayat jawaban yang berulang di dalam halaman edit tugas agar tidak membingungkan.

Database:
- Tidak ada perubahan skema atau migrasi database.
- Pertahankan file .env.local milik instalasi sebelumnya; file rahasia tidak disertakan dalam ZIP.

Pemeriksaan:
- ZIP diperiksa setelah dibuat.
- Build Vite dan pengujian browser belum terverifikasi karena npm ci mengalami timeout pada lingkungan kerja ini.
