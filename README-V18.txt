# EduSpace V18 — Tujuan Pembelajaran

## Fitur V18
- Admin dapat menambahkan tujuan pembelajaran.
- Admin dapat mengedit dan menghapus tujuan pembelajaran.
- Tujuan dikelompokkan otomatis berdasarkan mata pelajaran.
- Siswa dapat membaca tujuan pembelajaran berdasarkan mata pelajaran.
- Data disimpan di Supabase pada tabel `learning_objectives`.
- Mendukung tema klasik dan fantasi yang sudah ada.

## Cara memasang
1. Cadangkan folder proyek EduSpace yang sedang digunakan.
2. Ekstrak ZIP V18 ke folder baru atau replace file proyek lama.
3. Pertahankan file `.env.local` milikmu. ZIP ini menyertakannya sebagai konfigurasi proyek yang kamu kirim; jangan membagikan `service_role` atau `sb_secret`.
4. Buka folder proyek di VS Code.
5. Di Supabase, buka SQL Editor, buat query baru, lalu jalankan seluruh isi `supabase/migrations/007_learning_objectives.sql` satu kali.
6. Jalankan `npm.cmd install` hanya jika dependensi berubah atau folder `node_modules` belum ada. Untuk pembaruan V18 ini tidak ada dependensi baru.
7. Jalankan `npm.cmd run dev` dan buka alamat localhost yang muncul.

## Catatan database
Migrasi V18 hanya membuat tabel baru, index, dan kebijakan akses. Migrasi ini tidak menghapus atau mengubah tabel/data EduSpace yang sudah ada. Jalankan migrasi setelah versi V18 dipasang.

## Struktur file
- `src/main.jsx` — aplikasi React.
- `src/style.css` — tampilan aplikasi.
- `supabase/migrations/007_learning_objectives.sql` — migrasi database V18.
- `package.json` dan `package-lock.json` — daftar dependensi.

`node_modules`, `.git`, dan `dist` tidak disertakan dalam ZIP.
