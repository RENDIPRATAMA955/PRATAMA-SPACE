# Catatan Desain PRATAMA SPACE

Website ini sebelumnya bernama PUSATKITA. Nama repositori dan beberapa nama internal (misalnya `PUSATKITA_SUPABASE_CONFIG`) masih memakai nama lama agar tidak merusak konfigurasi yang sudah berjalan.

## Konsep tampilan
- Dark futuristic: latar hitam-biru, cahaya biru lembut, titik bintang, dan panel kaca transparan (glassmorphism).
- Header mengambang dengan wordmark PRATAMA SPACE, tombol menu, dan tombol pemutar musik.
- Setiap bagian utama punya halaman HTML sendiri: Beranda, Tentang, Keahlian, Workspace, Flashcards, Guestbook, Proyek, Kontak.
- Navigasi bawah bergaya direktori ("Explore your space") muncul di semua halaman dan menandai halaman aktif.
- Layout responsif untuk ponsel dan desktop.

## Beranda
- Intro sinematik sekali per tab (bisa dilewati, `?intro` untuk memutar ulang) dengan suara sintetis Web Audio yang mulai setelah interaksi pertama.
- Hero berisi potret dalam bingkai dengan cincin teks berputar, orbit, dan efek scan.

## Foto
- Foto utama: `foto-rendi.png`, dipakai di Beranda (`index.html`) dan Tentang (`tentang.html`).
- Parameter `?v=2` pada URL gambar meminta browser memuat ulang file terbaru. Naikkan angkanya setiap foto diganti.

## Animasi dan interaksi
- Animasi masuk, kilau, bintang bergerak, dan konten yang muncul saat digulir.
- Dukungan `prefers-reduced-motion` (intro dilewati otomatis).
- Menu dan panel musik saling menutup; tombol Escape menutup keduanya.

## File utama
- `index.html` dan halaman lain: struktur, teks, dan interaksi per halaman.
- `style.css` dan `multipage.css`: tema, animasi, dan layout responsif.
- `flashcards.css`: gaya khusus Flashcards.
- `app.js`, `flashcards.js`, `page-navigation.js`: logika interaktif.
- `CATATAN-DESAIN.md`: dokumentasi arah desain ini.
