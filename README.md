# PRATAMA SPACE

**PRATAMA SPACE** adalah website pribadi Rendi Pratama yang dikembangkan sebagai ruang untuk memperkenalkan diri, menampilkan karya, belajar, dan mengelola aktivitas sederhana dalam satu tempat.

Website ini dibuat dengan HTML, CSS, dan JavaScript. Setiap bagian utama memiliki halaman tersendiri agar navigasi lebih terarah dan pengalaman penggunaan lebih nyaman, termasuk pada perangkat mobile.

🌐 **Website:** https://rendipratama955.github.io/PUSATKITA/

## Seperti aplikasi

PRATAMA SPACE dibuat seperti aplikasi: ada **tab bawah** yang selalu tampil dan **dashboard** di Beranda.

| Tab | Halaman | Isi |
| --- | --- | --- |
| **Beranda** | `index.html` | Dashboard: sapaan, progres kartu kanji, poin dan level kuis, daftar tugas, dan jalan pintas. |
| **Belajar** | `flashcards.html` | Flashcards kanji JLPT (mulai N5), mode kartu, dan kuis pilihan ganda dengan poin dan level. |
| **Workspace** | `workspace.html` | Timer fokus, catatan cepat, dan daftar tugas. |
| **Komunitas** | `guestbook.html` | Diskusi publik: komentar dan balasan. Pengunjung dapat membaca; login Google diperlukan untuk menulis. |
| **Profil** | `profil.html` | Profil publik, ID permanen, username unik, edit nama/foto/bio, dan pencarian pengguna. |

Belajar, Workspace, dan Profil memerlukan **login Google**; tanpa login tampil blur dengan ajakan masuk, dan data tersinkron ke akun setelah login (lihat `SUPABASE_SETUP.md`).

Dashboard membaca data yang sama dengan Flashcards dan Workspace (disimpan di browser), jadi progres langsung terlihat di Beranda. Tanpa login: data tersimpan per perangkat.

Jalan pintas yang tersedia: `flashcards.html#kuis`, `flashcards.html#belajar`, `workspace.html#timer`, `workspace.html#catatan`.

## Kanji Learning

Halaman **Belajar** berfokus pada pembelajaran Kanji JLPT N5. Fitur yang tersedia:

- Perpustakaan Kanji dengan pencarian dan filter status.
- Detail Kanji: arti, Onyomi, Kunyomi, jumlah goresan, dan contoh kosakata.
- Flashcard dengan navigasi, acak, dan penanda hafalan.
- Quiz pilihan ganda tentang arti dan bacaan Kanji.
- Review untuk Kanji yang belum dikuasai atau pernah dijawab salah.
- Statistik belajar, akurasi, dan XP yang terhubung ke dashboard.

Materi memuat **103 Kanji N5** beserta arti, Onyomi, Kunyomi, jumlah goresan, dan contoh kosakata. Catatan: JLPT tidak menerbitkan daftar Kanji resmi per level sejak revisi 2010; jumlah dan pembagian Kanji N5 merupakan daftar rekonstruksi yang dapat berbeda antar sumber. Rujukan cakupan: [Nihongo Master — JLPT N5 Kanji List](https://www.nihongomaster.com/jlpt-n5-kanji-list). Progres Kanji disimpan di browser pada `pratama-kanji-progress-v1`; XP menggunakan kunci poin PRATAMA SPACE yang sudah ada. Belum ada sinkronisasi progres lintas perangkat atau akun pada tahap ini.

## Pasang di HP

Situs ini PWA. Di Android atau Chrome, buka halaman **Profil** lalu ketuk **Pasang aplikasi**. Di iPhone, buka lewat Safari, ketuk **Bagikan**, lalu **Tambah ke Layar Utama**. Halaman yang pernah dibuka tetap bisa dibuka tanpa internet (Guestbook tetap butuh internet untuk memuat pesan).

Setelah mengubah file CSS atau JS, naikkan `CACHE_VERSION` di `sw.js` supaya perangkat yang sudah memasang aplikasi mengambil versi terbaru.

## Tampilan

- Tema gelap futuristik dengan panel kaca (glassmorphism).
- Tab bawah di semua halaman, dibuat oleh `app-shell.js`. Sub-halaman Profil punya tombol kembali.
- Perpindahan halaman halus di browser yang mendukung View Transitions. Browser lain berpindah seperti biasa.
- Penyesuaian layar ponsel dan desktop, termasuk area aman iPhone.

## Teknologi

- **HTML5, CSS3, JavaScript** tanpa framework.
- **Supabase**: penyimpanan data Guestbook.
- **Service worker dan Web App Manifest**: pasang di HP dan akses offline.
- **GitHub Pages**: hosting website statis.

## Struktur proyek

- `index.html`, `flashcards.html`, `workspace.html`, `guestbook.html`, `profil.html`: lima tab utama.
- `tentang.html`, `keahlian.html`, `proyek.html`, `kontak.html`: sub-halaman Profil.
- `app-shell.css` dan `app-shell.js`: tab bawah, dashboard, hub Profil, tombol pasang, dan pendaftaran service worker.
- `chrome.css` dan `chrome.js`: bingkai yang sama di semua halaman (navbar, menu, pemutar musik, latar bintang, footer). Ubah tampilan bingkai cukup di sini. Di HTML, `chrome.css` harus dimuat tepat setelah `style.css`.
- `style.css` dan `multipage.css`: gaya visual umum. `flashcards.css`: gaya khusus Flashcards.
- `app.js`: timer, catatan, tugas, dan Guestbook. `flashcards.js`: logika Flashcards.
- `page-navigation.js`: membuka setiap halaman dari atas.
- `manifest.webmanifest`, `sw.js`, `icons/`: PWA.
- `supabase-config.js`, `supabase-schema.sql`, `community-schema.sql`, `SUPABASE_SETUP.md`: konfigurasi Supabase dan migrasi komunitas.\n- `community.js`, `community.css`: Google Auth, profil publik, komentar, balasan, dan pencarian pengguna.
- `foto-rendi.png`, `musik.mp3`: aset.

## PRATAMA ACADEMY — Kanji N5 dan N4

Halaman belajar Kanji menyediakan pemilih JLPT N5/N4 dalam satu tampilan. Materi, progres, statistik, dan riwayat koreksi disimpan terpisah untuk setiap tingkat. XP dan level akun tetap digunakan bersama.

- `kanji-learning.js`: logika flashcard, quiz, review, progres, dan koreksi untuk tingkat aktif.
- `kanji-n4-data.js`: 200 Kanji kurasi N4.
- `flashcards.html`: pemilih tingkat JLPT dan tampilan belajar.
- `kanji-learning.css`: gaya halaman belajar dan pemilih tingkat.
- `academy-data.js`: sinkronisasi riwayat koreksi ke Supabase.
- `supabase/migrations/20261202_kanji_corrections.sql`: tabel, indeks, trigger, dan kebijakan Row Level Security.

### Catatan sumber data

JLPT tidak menerbitkan daftar Kanji resmi per tingkat sejak revisi 2010. Karena itu, 200 karakter N4 di PRATAMA ACADEMY adalah kurasi belajar, bukan daftar resmi. Set ini menggunakan 169 entri dari OpenJLPT N4 dan 31 karakter pelengkap dari data OpenJLPT N3. Data OpenJLPT dilisensikan di bawah CC BY-SA 4.0; sumber dan atribusi: https://github.com/evanclan/OpenJLPT. Tingkat karakter merupakan perkiraan komunitas dan dapat berbeda antar sumber.

### Riwayat koreksi dan sinkronisasi

Riwayat kesalahan disimpan lokal sebagai cadangan dan disinkronkan ke Supabase setelah pengguna masuk dengan Google. Data N5/N4 dipisahkan melalui kolom `jlpt_level`. RLS aktif agar setiap akun hanya dapat membaca dan mengubah riwayat miliknya sendiri. Tanpa login, data tetap berada di browser/perangkat tersebut.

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

## Konfigurasi Akun dan Komunitas

Login Google, profil publik, dan komentar menggunakan Supabase. Ikuti langkah pada `SUPABASE_SETUP.md`. File skema tersedia pada:

- `supabase-config.js`
- `supabase-schema.sql`
- `SUPABASE_SETUP.md`

Jangan pernah memasukkan secret key atau kredensial privat ke dalam kode frontend maupun repositori publik. Gunakan hanya kunci publik yang memang dirancang untuk penggunaan client-side dan atur Row Level Security (RLS) pada Supabase.

## Pengembangan

PRATAMA SPACE merupakan proyek yang terus dikembangkan. Fitur, materi belajar, dan tampilan dapat diperbarui secara bertahap sesuai kebutuhan.

---

Dibuat dan dikembangkan oleh **Rendi Pratama**.

## Arsitektur Repository

Peta struktur folder, pengelompokan file, dan tahapan migrasi tersedia di [docs/architecture/PROJECT_STRUCTURE.md](docs/architecture/PROJECT_STRUCTURE.md).
