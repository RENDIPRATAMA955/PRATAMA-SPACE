# Catatan Desain PUSATKITA

## Arah desain terbaru
Tampilan halaman utama mengikuti referensi yang diberikan:
- Latar biru royal/navy dengan bentuk geometris dan cahaya biru.
- Foto utama berukuran besar di sisi kiri.
- Foto wajah berbentuk lingkaran di kiri atas.
- Sisi kanan berisi sapaan, nama, slogan, dan deskripsi.
- Bagian bawah kanan berisi daftar keahlian, proyek PUSATKITA, email, GitHub, dan kalimat penutup.

## Penanganan foto
- Foto utama menggunakan `object-fit: contain` agar seluruh proporsi foto tetap terlihat dan tidak terpotong.
- Foto lingkaran menggunakan `object-fit: cover` karena memang dimaksudkan sebagai crop potret wajah.
- Foto yang sama digunakan untuk kedua posisi. Untuk hasil studio biru yang benar-benar bersih, gunakan foto portrait dengan latar yang sudah dihapus atau diubah menjadi biru.

## Animasi dan responsif
- Animasi masuk untuk foto dan teks.
- Lingkaran foto berdenyut lembut, foto utama bergerak sangat halus, dan garis bawah bercahaya.
- Layout berubah menjadi satu kolom pada layar ponsel.
- Navigasi ponsel memakai tombol menu.
- Preferensi `prefers-reduced-motion` didukung.

## Data
- Email yang ditampilkan mengikuti alamat yang telah tercantum pada referensi desain.
- GitHub: https://github.com/RENDIPRATAMA955
- Tingkat keahlian tidak diberi persentase karena belum ada data tingkat kemampuan yang dikonfirmasi.

## File
- `index.html`: struktur dan konten.
- `style.css`: tema, tata letak, responsif, dan animasi.
- `CATATAN-DESAIN.md`: dokumentasi desain.
