EDUSPACE V29 — PENYERAGAMAN TAMPILAN PENGUMPULAN & HASIL SISWA

Fokus versi:
- Menyamakan pola kartu hasil/pengumpulan LKPD dengan daftar hasil Latihan Soal.
- Menampilkan identitas siswa, waktu pengumpulan, status, dan tombol untuk membuka jawaban dalam satu baris kartu yang konsisten.
- Menyamakan gaya daftar refleksi admin dengan kartu hasil siswa.
- Memperkuat lebar kartu agar memenuhi area konten, tidak menyempit, dan tetap responsif di HP.
- Daftar pengumpulan Tugas Menulis tetap menggunakan komponen kartu hasil siswa yang sama dengan Latihan Soal.

Tidak ada perubahan skema database atau SQL migration pada V29.

PENTING — KONFIGURASI:
File .env.local tidak disertakan demi menjaga kredensial Supabase. Jika memasang di komputer lain:
1. Salin .env.example menjadi .env.local
2. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_PUBLISHABLE_KEY dengan nilai proyek Supabase milikmu.
3. Jalankan npm install, lalu npm run dev atau npm run build.

CATATAN PENGUJIAN:
Build Vite belum dapat dijalankan di lingkungan pembuatan ini karena dependency npm tidak tersedia di cache offline. Jalankan npm install pada komputer pengembangan dan lakukan uji admin/siswa sebelum deployment.
