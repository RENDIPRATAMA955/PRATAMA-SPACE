# Catatan Desain PRATAMA SPACE

Website ini sebelumnya bernama PUSATKITA. Nama repositori dan beberapa nama internal (misalnya `PUSATKITA_SUPABASE_CONFIG` dan kunci localStorage `pusatkita-*`) masih memakai nama lama agar data pengguna dan konfigurasi tidak rusak.

## Konsep: ruang belajar pribadi
Situs dibuat seperti aplikasi, bukan brosur portofolio. Fitur utamanya belajar (Flashcards kanji), bekerja (Workspace), dan komunitas (Guestbook). Portofolio dan profil jadi satu tab.

## Navigasi
- Lima tab bawah: Beranda, Belajar, Workspace, Komunitas, Profil. Dibuat oleh `app-shell.js` di semua halaman, jadi mengubah menu cukup di satu tempat.
- Tentang, Keahlian, Proyek, dan Kontak ada di bawah tab Profil dan punya tombol kembali.
- Bingkai seragam dari navbar sampai tab bawah: header, menu, pemutar musik, latar, dan footer ada di `chrome.css` + `chrome.js`, dipakai semua halaman termasuk Flashcards. Ikon menu HP yang tampil sebagai kotak putih sudah diperbaiki.
- Setiap tab masih halaman HTML sendiri (bukan satu halaman). Rasa "tanpa reload" datang dari View Transitions (`@view-transition` di `app-shell.css`) dan tab bar yang tetap di tempat.

## Beranda (dashboard)
- Sapaan menurut jam dan tanggal.
- Progres kartu dikuasai, poin, dan level, dibaca dari localStorage Flashcards (`pusatkita-flashcards-v1`, `pusatkita-flashcards-score-v1`).
- Daftar tugas dari Workspace (`pusatkita-tasks`), bisa dicentang langsung.
- Jalan pintas ke kuis, timer fokus, catatan, dan komunitas.
- Urutan level di `app-shell.js` harus sama dengan `flashcards.js`.
- Intro sinematik tetap diputar sekali per tab (`?intro` untuk memutar ulang, tersedia di Profil).

## Tampilan
- Dark futuristic: latar hitam-biru, cahaya biru lembut, bintang, panel kaca.
- Kartu dashboard memakai kelas berawalan `as-` agar tidak bentrok dengan `style.css` dan `flashcards.css`.
- Mendukung `prefers-reduced-motion` dan area aman iPhone (`viewport-fit=cover`).

## Foto
- Foto utama: `foto-rendi.png`, dipakai di Profil dan Tentang. Naikkan parameter `?v=` saat foto diganti.

## PWA
- `manifest.webmanifest` dan ikon di `icons/` (dibuat dari huruf "P" dengan cincin cyan).
- `sw.js`: halaman memakai jaringan dulu, file statis memakai cache lalu diperbarui di latar belakang. Audio dan layanan luar (Supabase, Google Fonts) tidak di-cache.

## Catatan teknis
- Bug halaman kosong: `style.css` menyembunyikan isi sampai section diberi class `visible`, tetapi tidak ada kode yang menambahkannya sejak situs dipecah per halaman. Diperbaiki di `multipage.css`.

## Gerak ala Figma (Smart Animate)
- `figma-motion.css` dan `figma-motion.js`: file tambahan, dimuat paling akhir di `<head>` semua halaman. Tidak mengubah kode lain.
- Kartu dan panel (`.as-card`, `.as-tile`, `.glass-panel`, `.community-panel`, `.action-card`, `.study-panel`, `.section-heading`) muncul bertahap dengan spring saat masuk layar. Konten yang dibuat belakangan (dashboard, komentar) ikut dianimasikan. Menunggu intro selesai dulu.
- Efek tekan: elemen mengecil lalu kembali dengan spring (daftar selektor `PRESS` di `figma-motion.js`).
- Transisi antarhalaman memakai View Transitions: halaman lama mengecil dan pudar, halaman baru naik. Menggantikan fade 0,2 detik di `app-shell.css`.
- Kurva spring (`--fm-spring`) memakai `linear()`; browser lama memakai cubic-bezier cadangan.
- Tidak memakai filter/blur pada panel, karena akan menghilangkan `backdrop-filter` selama animasi.
- Mati otomatis bila pengguna memilih "kurangi gerakan"; matikan manual dengan `<html data-fm-off>`.
- Naikkan `?v=` pada tautan `figma-motion.*` dan `CACHE_VERSION` di `sw.js` setiap kali file ini diubah.
