EduSpace V46

Pembaruan:
1. Menyamakan perilaku ukuran kartu pada grid modul, video, refleksi, latihan, tugas, konten, dan riwayat agar setiap baris memiliki tinggi yang konsisten dan konten tidak membuat kartu saling berbeda ukuran secara mencolok.
2. Memperbaiki tata letak responsif kartu untuk layar kecil.
3. Mengubah Profil Pembuat: admin kini melihat kartu/menu Kelola Profil terlebih dahulu. Form edit nama, deskripsi, dan foto dibuka melalui popup, bukan langsung tampil di halaman.
4. Setelah profil berhasil disimpan, popup tertutup dan profil publik diperbarui.

Database:
Tidak ada perubahan skema atau migrasi baru. Pengaturan upload foto tetap menggunakan konfigurasi storage dan migrasi profil yang sudah ada.

Pemasangan:
Backup folder proyek sebelumnya, ekstrak folder edu dari ZIP ini, lalu pertahankan file .env.local milik sendiri. ZIP tidak menyertakan .env.local.

Pengujian:
Source JSX ditranspilasi untuk pemeriksaan sintaks dan CSS diperiksa keseimbangan kurung kurawal. Build Vite dan pengujian browser belum dilakukan karena node_modules tidak tersedia pada lingkungan pembuatan.
