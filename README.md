# EduSpace V11 – Editor materi dan hasil latihan per paket

V11 dikembangkan dari proyek V10 yang kamu kirim. Versi ini mempertahankan login Supabase, profil, materi, latihan Google Forms, pengerjaan satu kali, dan penilaian esai.

## Perubahan V11

### Editor materi seperti Word / Google Docs
- Admin dapat membuat dan mengedit konten dari satu editor.
- Mendukung teks tebal, miring, garis bawah, heading, daftar bullet, daftar bernomor, gambar melalui URL, dan tautan.
- Isi materi disimpan ke kolom `materials.body_html` di Supabase.
- Siswa dapat membuka konten dan membaca isi lengkapnya.
- Materi lama yang belum memiliki isi tetap bisa dibuka; admin dapat mengedit untuk menambahkan isi.

### Hasil siswa berada di dalam paket latihan
- Tombol **Hasil siswa** tersedia di setiap kartu paket latihan (akun admin).
- Saat dibuka, hanya hasil pengerjaan untuk paket tersebut yang ditampilkan.
- Admin dapat melihat jawaban tiap siswa dan memberi nilai serta komentar untuk esai tanpa meninggalkan kartu latihan.
- Penilaian otomatis, nilai akhir, dan aturan satu kali pengerjaan tetap menggunakan fungsi serta tabel Supabase yang sudah ada.

## Memasang V11
1. Cadangkan folder EduSpace V10 terlebih dahulu.
2. Ekstrak ZIP ini dan salin isi folder `eduspace` ke folder proyek lama.
3. Pertahankan `.env.local` yang sudah berisi Project URL dan Publishable Key Supabase milikmu.
4. Buka terminal VS Code di folder proyek, lalu jalankan:

   ```powershell
   npm.cmd install
   npm.cmd run dev
   ```

## Perubahan Supabase – wajib satu kali
Karena migrasi V10 sudah dijalankan, jangan jalankan ulang `schema.sql` atau migrasi 002, 003, dan 004.

1. Buka Supabase Dashboard → **SQL Editor** → **New query**.
2. Buka `supabase/migrations/005_rich_material_content.sql` dari ZIP ini.
3. Salin seluruh isi file ke tab query baru, lalu klik **Run**.
4. Pastikan hasilnya menunjukkan **Success**.

Migrasi 005 hanya menambahkan kolom `body_html` pada tabel `materials`. Tidak menghapus akun, materi, latihan, ataupun riwayat pengerjaan. Kebijakan RLS tabel `materials` yang sudah ada tetap berlaku: pengguna terautentikasi dapat membaca, sedangkan hanya admin yang dapat membuat dan mengubah konten.

## Cara menggunakan
### Admin
1. Login dengan akun admin.
2. Buka salah satu bagian konten, misalnya **Materi**.
3. Klik **Tambah konten**.
4. Isi judul, kategori, mata pelajaran, lalu tulis isi materi di editor.
5. Gunakan toolbar untuk memformat teks, membuat daftar, menyisipkan gambar melalui URL, atau menambahkan tautan.
6. Klik **Simpan konten**. Untuk memperbarui konten, klik ikon pensil pada baris konten.
7. Pada **Latihan Soal**, klik **Hasil siswa** di kartu paket yang ingin diperiksa.

### Siswa
1. Buka bagian Materi atau bagian pembelajaran lainnya.
2. Pilih judul konten untuk membaca isi lengkapnya.
3. Pada Latihan Soal, pilih paket dan kerjakan seperti biasa. Setiap paket tetap hanya dapat dikirim satu kali per akun.

## Catatan
- Gambar dimasukkan menggunakan URL gambar yang dapat diakses publik. Upload file langsung ke Supabase Storage belum termasuk V11.
- Editor menggunakan format rich-text dasar berbasis HTML, bukan seluruh fitur Microsoft Word/Google Docs.
- Penilaian esai tetap dilakukan manual oleh admin.
- Jangan masukkan `sb_secret_...`, `service_role`, atau password database ke `.env.local` frontend. Gunakan Publishable Key.
- Hosting/deployment tetap tahap terakhir.


## V12 – Dialog hasil siswa
- Tombol **Hasil siswa** pada setiap paket latihan sekarang membuka jendela dialog di tengah layar, bukan menampilkan daftar hasil memanjang di bawah kartu.
- Dialog hanya menampilkan pengerjaan untuk paket latihan yang dipilih.
- Admin dapat membuka detail jawaban, memberi nilai esai, menyimpan komentar, memuat ulang daftar, dan menutup dialog.
- Tidak ada perubahan database/Supabase pada versi ini.

## V13 — Navigasi browser

V13 menambahkan pengelolaan riwayat navigasi aplikasi menggunakan History API browser.
- Tombol Back Chrome/Android kembali ke halaman EduSpace sebelumnya.
- Tampilan detail materi, pengerjaan latihan, dan modal hasil siswa membuat entri riwayat internal sehingga tombol Back menutup tampilan detail terlebih dahulu.
- Saat pengguna sudah berada di Dashboard, tombol Back dijaga agar tidak langsung meninggalkan EduSpace menuju halaman awal Chrome.
- Tidak ada perubahan database atau migrasi Supabase pada V13.


## EduSpace V14 – Tugas Menulis

### Perubahan Supabase
Jalankan `supabase/migrations/006_student_assignments.sql` satu kali di Supabase SQL Editor melalui **New query**, setelah migrasi 002–005 yang digunakan versi sebelumnya. Jangan jalankan ulang seluruh `schema.sql`.

### Fitur
- Admin membuat tugas dengan mata pelajaran, instruksi, dan deadline.
- Siswa mengumpulkan jawaban dan dapat memperbarui jawaban yang sama sebelum deadline.
- Database menolak pengumpulan/perubahan setelah deadline, bukan hanya mengandalkan tampilan browser.
- Admin melihat daftar pengumpulan dan memberi nilai 0–100 serta komentar.
- Siswa melihat nilai dan komentar pada halaman tugas.

Pertahankan `.env.local` saat mengganti folder proyek.


## EduSpace V15 – Penyempurnaan alur Tugas Menulis

- Admin melihat daftar tugas terlebih dahulu; formulir tugas baru dibuka melalui tombol **Buat tugas** dalam jendela dialog.
- Setelah tugas diterbitkan, dialog tertutup dan admin kembali ke daftar tugas.
- Detail tugas/pengumpulan memiliki riwayat navigasi internal. Tombol kembali membawa pengguna ke daftar Tugas Menulis.
- Setelah siswa berhasil mengumpulkan atau memperbarui jawaban, aplikasi kembali ke daftar Tugas Menulis.
- Berpindah menu melalui sidebar membersihkan tampilan detail yang sedang terbuka agar saat kembali ke menu tersebut pengguna melihat daftar utamanya.
- Tidak ada perubahan database atau migrasi Supabase pada V15.

### Memasang V15
1. Cadangkan folder proyek yang sedang digunakan.
2. Ekstrak ZIP V15 dan salin isi folder proyek ke folder kerja (pertahankan `.env.local` milikmu).
3. Jalankan `npm.cmd install`, lalu `npm.cmd run dev` dari terminal VS Code di Windows.
4. Tidak perlu menjalankan SQL baru di Supabase.


## V18 — Tujuan Pembelajaran
Lihat `README-V18.txt` dan jalankan migrasi `supabase/migrations/007_learning_objectives.sql` satu kali.
