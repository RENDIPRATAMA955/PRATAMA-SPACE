# Catatan Pembaruan Desain PUSATKITA

## Arah visual
- Mengikuti referensi: tema biru navy, aksen neon biru/sian, garis bercahaya, panel transparan, dan tampilan portofolio satu halaman.
- Foto profil memakai file `foto-rendi-studio.jpg` yang sudah tersimpan di repositori.
- Area hero menampilkan nama, pengantar singkat, foto, dan ilustrasi laptop berbasis CSS.
- Bagian ringkasan menampilkan Tentang Saya, Minat & Keahlian, Proyek Saya, profil lengkap, dan kontak GitHub.

## Animasi dan interaksi
- Foto dan teks hero masuk dengan animasi saat halaman dibuka.
- Lingkaran cahaya, garis neon, dan ilustrasi laptop bergerak perlahan.
- Panel muncul saat digulir dan memiliki efek hover.
- Tombol tema mengubah tampilan gelap/terang dan menyimpan pilihan di browser.
- Navigasi ponsel menggunakan tombol menu.
- Preferensi `prefers-reduced-motion` dihormati agar animasi dapat dikurangi bagi pengguna yang membutuhkannya.

## Catatan konten
- Data yang belum diberikan (misalnya email, LinkedIn, CV, dan persentase tingkat keahlian) tidak dibuat-buat. Saat ini kontak yang ditampilkan adalah GitHub.
- Label keahlian menggunakan keterangan minat/dipelajari, bukan persentase kemampuan yang belum diverifikasi.
- Jika ingin menambah email, LinkedIn, CV, atau proyek lain, berikan alamat/berkas dan informasi yang benar.

## File yang diperbarui
- `index.html` — struktur halaman, isi profil, navigasi, interaksi tema dan menu.
- `style.css` — tema visual, responsif, animasi, dan efek interaktif.
- `CATATAN-DESAIN.md` — dokumentasi desain dan hal yang perlu dilengkapi.

## Setelah publikasi
1. Tunggu GitHub Pages menyelesaikan deployment.
2. Buka website lalu lakukan hard refresh: `Ctrl + Shift + R` (Windows/Linux) atau `Cmd + Shift + R` (Mac).
3. Periksa tampilan desktop dan ponsel.
