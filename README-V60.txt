EduSpace V60 — Paket pengembangan V56 sampai V60

Dikembangkan secara additive dari V55. Fitur lama dan migrasi 002–015 dipertahankan.

Penambahan:
V56 — Pembelajaran Bertahap
- Mengambil konten kategori Pembelajaran yang sudah ada.
- Siswa dapat menandai materi selesai; progres disimpan per akun.

V57 — Evaluasi Pembelajaran
- Admin dapat membuat evaluasi berupa instruksi/pertanyaan terbuka dan batas waktu opsional.
- Siswa mengirim jawaban; admin melihat jawaban dan memberi nilai 0–100.
- Evaluasi merupakan alur mandiri, tidak mengubah paket Latihan Soal yang sudah ada.

V58 — Laporan Kemajuan
- Ringkasan progres Pembelajaran dan Evaluasi per siswa.
- Laporan ini belum menggantikan Ringkasan Nilai yang sudah ada; cakupan ditampilkan secara eksplisit.

V59 — Notifikasi
- Admin dapat mengirim pengumuman tersimpan ke seluruh akun siswa.
- Siswa dapat menandai notifikasi sudah dibaca.

V60 — Daftar Pustaka
- Referensi terstruktur: judul, penulis, tahun, penerbit, mata pelajaran, dan URL sumber.
- Admin dapat menambah/menghapus referensi; siswa dapat membacanya.

Pemasangan:
1. Cadangkan folder EduSpace yang sedang digunakan.
2. Ekstrak ZIP ini dan salin isi folder edu ke folder proyek. Jangan timpa .env.local milikmu; ZIP ini tidak menyertakannya.
3. Di Supabase SQL Editor, jalankan satu kali file supabase/migrations/016_020_v60_features.sql.
4. Jalankan npm.cmd install jika diperlukan, lalu npm.cmd run dev dari folder yang berisi package.json.

Keamanan dan kompatibilitas:
- Migrasi baru hanya menambahkan tabel; tidak menghapus atau mengubah tabel/fitur lama.
- RLS diaktifkan untuk seluruh tabel baru.
- Tetap gunakan .env.local milikmu secara lokal. Jangan pernah mengirim file tersebut dalam ZIP.

Catatan batasan versi ini:
- Evaluasi saat ini menggunakan jawaban uraian, bukan pembuat soal pilihan ganda.
- Pembelajaran bertahap menggunakan urutan konten yang tersedia; belum ada penguncian langkah berdasarkan prasyarat.
- Laporan Kemajuan menampilkan progres Pembelajaran dan Evaluasi, bukan rekap semua jenis nilai.
- Notifikasi saat ini berupa pengumuman admin tersimpan; belum otomatis membuat notifikasi untuk setiap aktivitas aplikasi.

Pengecekan:
- Build Vite/browser belum diklaim berhasil. Jalankan npm.cmd run build setelah dependensi tersedia dan uji dengan akun admin serta siswa.
