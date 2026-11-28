# Catatan Desain PUSATKITA

## Referensi visual
Arah desain halaman utama mengacu pada screenshot AlfariDev yang diberikan pengguna, dengan identitas, teks, foto, dan tautan milik Rendi Pratama sendiri.

## Konsep tampilan
- Dark futuristic portfolio: latar hitam-biru, cahaya biru lembut, titik bintang, dan panel kaca transparan (glassmorphism).
- Header mengambang dengan wordmark PUSATKITA dan navigasi ringkas.
- Hero mobile-first menampilkan lanyard dan kartu identitas portofolio bergaya 3D.
- Judul "Welcome to My Portfolio", peran, dan deskripsi singkat di bawah kartu.
- Bagian Tentang, Keahlian, Proyek, dan Kontak dilanjutkan sebagai panel transparan.
- Layout responsif untuk layar ponsel dan desktop.

## Foto
- Foto utama kartu menggunakan `foto-rendi-studio.jpg` yang sudah ada di repositori.
- Foto ditampilkan di dalam bingkai kartu dengan crop portrait.
- Foto profil yang sama digunakan pada bagian Tentang.
- Parameter query gambar dinaikkan ke `v=5` untuk meminta browser memuat ulang file terbaru.
- Foto belum diubah secara fisik; tampilan kartu memberi bingkai desain pada foto sumber.

## Animasi dan interaksi
- Kartu ID masuk dengan animasi 3D dan bergerak mengambang secara perlahan.
- Tali lanyard bergoyang lembut.
- Kilau melintas pada kartu, bintang bergerak perlahan, dan bagian konten muncul saat digulir.
- Menu navigasi mobile dapat dibuka dan ditutup.
- Dukungan `prefers-reduced-motion` untuk pengguna yang mengurangi animasi.

## Konten
- Identitas: Rendi Pratama / PUSATKITA.
- Keahlian ditulis sebagai bidang yang sedang dikembangkan, tanpa persentase kemampuan yang tidak terverifikasi.
- Proyek: PUSATKITA.
- Kontak: email dan GitHub yang sudah digunakan pada portofolio.

## File utama
- `index.html`: struktur, teks, navigasi, dan interaksi.
- `style.css`: tema, kartu 3D, animasi, dan layout responsif.
- `CATATAN-DESAIN.md`: dokumentasi arah desain.
