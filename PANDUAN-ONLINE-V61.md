# EduSpace V61 — Persiapan Uji Coba Online

V61 tidak menambah menu atau fitur pembelajaran baru. Versi ini menyiapkan konfigurasi hosting untuk aplikasi React + Vite dan memberi panduan uji coba online.

## Sebelum deploy

1. Pastikan semua migrasi Supabase yang memang digunakan proyek sudah dijalankan, termasuk `016_020_v60_features.sql` bila fitur V60 dipakai.
2. Pastikan akun admin dan akun siswa sudah tersedia.
3. Siapkan **Project URL** dan **Publishable Key** dari Supabase.
4. Jangan pernah memasukkan `service_role`, `sb_secret`, password database, atau kredensial pribadi ke variabel `VITE_*`.
5. Jangan unggah `.env.local` ke ZIP, GitHub, atau hosting sebagai file publik.

## Opsi A — Vercel

1. Unggah folder proyek `edu` ke repository GitHub pribadi.
2. Masuk ke Vercel dan pilih **Add New → Project**, lalu impor repository.
3. Framework preset: **Vite**.
4. Build command: `npm run build`.
5. Output directory: `dist`.
6. Tambahkan Environment Variables:
   - `VITE_SUPABASE_URL` = Project URL Supabase.
   - `VITE_SUPABASE_PUBLISHABLE_KEY` = Publishable Key Supabase.
7. Deploy. File `vercel.json` sudah menyiapkan fallback agar refresh pada URL aplikasi tidak menghasilkan 404.

## Opsi B — Netlify

1. Unggah folder proyek `edu` ke repository GitHub pribadi.
2. Di Netlify pilih **Add new site → Import an existing project**.
3. Build command: `npm run build`.
4. Publish directory: `dist`.
5. Tambahkan environment variables yang sama seperti opsi Vercel.
6. Deploy. File `netlify.toml` sudah menyiapkan fallback SPA.

## Supabase Auth setelah mendapat domain

1. Buka Supabase → Authentication → URL Configuration.
2. Atur **Site URL** ke alamat domain hosting yang diberikan.
3. Tambahkan domain tersebut ke **Redirect URLs**. Jika menggunakan domain preview, tambahkan URL preview yang memang akan dipakai.
4. Simpan, lalu tes login, logout, refresh, dan login ulang pada domain online.

## Checklist uji coba sebelum dibagikan

- [ ] Login admin dan siswa.
- [ ] Siswa tidak dapat membuka halaman/fungsi admin.
- [ ] Refresh halaman tidak mengeluarkan pengguna dari sesi.
- [ ] Materi, video, tugas, latihan, LKPD, refleksi, evaluasi, dan profil dapat dibuka.
- [ ] Pengumpulan dan penilaian tersimpan di Supabase.
- [ ] Upload video berjalan jika bucket dan kebijakan Storage sudah disiapkan.
- [ ] Tampilan diperiksa di HP dan laptop.
- [ ] Tidak ada error merah di Console browser.

## Penting

Hosting hanya membuat aplikasi dapat diakses lewat internet. Data tetap berada di Supabase. Uji coba online belum berarti aplikasi sudah siap untuk publik luas; lakukan pengujian hak akses/RLS dan alur data menggunakan akun siswa dan admin terpisah.

Untuk uji coba pertama, bagikan domain hanya kepada orang yang dipercaya. Jangan kirim file `.env.local` atau kunci rahasia.
