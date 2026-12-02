# PRATAMA SPACE

**PRATAMA SPACE** adalah website pribadi Rendi Pratama yang dikembangkan sebagai ruang untuk memperkenalkan diri, menampilkan karya, belajar, dan mengelola aktivitas sederhana dalam satu tempat.

Website ini dibuat dengan HTML, CSS, dan JavaScript. Setiap bagian utama memiliki halaman tersendiri agar navigasi lebih terarah dan pengalaman penggunaan lebih nyaman, termasuk pada perangkat mobile.

🌐 **Website:** https://rendipratama955.github.io/PUSATKITA/

## Fitur dan halaman

| Halaman | Isi |
| --- | --- |
| **Beranda** | Halaman pembuka PRATAMA SPACE. |
| **Tentang** | Profil dan informasi tentang Rendi Pratama. |
| **Keahlian** | Menampilkan kemampuan dan bidang yang sedang dikembangkan. |
| **Workspace** | Ruang kerja pribadi dengan alat bantu produktivitas seperti catatan, daftar tugas, dan timer. |
| **Flashcards** | Media belajar kanji bahasa Jepang. Materi disusun berdasarkan level JLPT, dimulai dari N5, dengan latihan pilihan ganda, poin, dan level. |
| **Guestbook** | Buku tamu agar pengunjung dapat meninggalkan pesan. Data buku tamu menggunakan Supabase. |
| **Proyek** | Menampilkan proyek dan karya yang sedang atau pernah dibuat. |
| **Kontak** | Informasi untuk menghubungi pemilik website melalui WhatsApp. |

## Tampilan dan navigasi

- Identitas visual bertema futuristik dengan nuansa gelap.
- Navigasi bawah bergaya glassmorphism dengan aksen cahaya.
- Menu navigasi ditampilkan pada bagian bawah halaman.
- Setiap menu membuka halaman HTML tersendiri.
- Penyesuaian tampilan untuk layar desktop dan ponsel.
- Penanganan posisi scroll saat berpindah halaman, termasuk untuk Safari di iPhone.

## Teknologi

- **HTML5** — struktur halaman.
- **CSS3** — tata letak, responsivitas, animasi, dan tampilan.
- **JavaScript** — interaksi dan fungsi pada halaman.
- **Supabase** — penyimpanan data Guestbook.
- **GitHub Pages** — hosting website statis.

## Struktur proyek

- `index.html` — halaman Beranda.
- `tentang.html` — halaman Tentang.
- `keahlian.html` — halaman Keahlian.
- `workspace.html` — halaman Workspace.
- `flashcards.html` — halaman Flashcards.
- `guestbook.html` — halaman Guestbook.
- `proyek.html` — halaman Proyek.
- `kontak.html` — halaman Kontak.
- `style.css` dan `multipage.css` — gaya visual website.
- `flashcards.css` — gaya khusus Flashcards.
- `app.js` — fungsi interaktif utama.
- `flashcards.js` — logika Flashcards.
- `page-navigation.js` — pengaturan navigasi dan posisi scroll antarhalaman.
- `supabase-config.js` — konfigurasi koneksi Supabase.
- `supabase-schema.sql` — skema tabel Supabase.
- `82E95499-CAF7-4BD7-BD58-1D7B360D48FF.png` — aset foto profil.
- `musik.mp3` — aset audio website.

## Menjalankan secara lokal

1. Clone repositori ini:
   ```bash
   git clone https://github.com/RENDIPRATAMA955/PUSATKITA.git
   ```
2. Masuk ke folder proyek:
   ```bash
   cd PUSATKITA
   ```
3. Buka `index.html` melalui browser atau gunakan ekstensi server lokal seperti Live Server.

## Deployment melalui GitHub Pages

1. Buka **Settings → Pages** pada repositori.
2. Pada **Build and deployment**, pilih **Deploy from a branch**.
3. Pilih branch `main` dan folder `/(root)`.
4. Simpan pengaturan dan tunggu proses deployment selesai.

## Konfigurasi Guestbook

Guestbook menggunakan Supabase. Konfigurasi koneksi dan skema tabel tersedia pada:

- `supabase-config.js`
- `supabase-schema.sql`
- `SUPABASE_SETUP.md`

Jangan pernah memasukkan secret key atau kredensial privat ke dalam kode frontend maupun repositori publik. Gunakan hanya kunci publik yang memang dirancang untuk penggunaan client-side dan atur Row Level Security (RLS) pada Supabase.

## Pengembangan

PRATAMA SPACE merupakan proyek yang terus dikembangkan. Fitur, materi belajar, dan tampilan dapat diperbarui secara bertahap sesuai kebutuhan.

---

Dibuat dan dikembangkan oleh **Rendi Pratama**.
