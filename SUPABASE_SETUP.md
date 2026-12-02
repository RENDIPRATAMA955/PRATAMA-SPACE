# Setup Google Login, Profil, dan Komunitas — PRATAMA SPACE

## 1. Jalankan migrasi database
Buka Supabase Dashboard → SQL Editor. Salin seluruh isi file `community-schema.sql`, lalu Run. Skrip ini membuat profil publik, username unik, komentar bertingkat, aturan Row Level Security, dan bucket foto profil.

## 2. Aktifkan Google Login di Supabase
1. Buka Authentication → Providers → Google, lalu aktifkan Google.
2. Buat OAuth Client ID bertipe Web di Google Cloud Console.
3. Masukkan Client ID dan Client Secret ke provider Google di Supabase.
4. Tambahkan callback URL yang ditampilkan Supabase ke Authorized redirect URIs pada Google Cloud.
5. Di Supabase Authentication → URL Configuration, set Site URL ke `https://rendipratama955.github.io`.
6. Tambahkan redirect URL `https://rendipratama955.github.io/PUSATKITA/**` ke daftar Redirect URLs.

Jangan masukkan Google Client Secret ke repository. Simpan hanya di pengaturan provider Supabase.

## 3. Cek konfigurasi frontend
`supabase-config.js` harus berisi Project URL dan publishable/anon key yang cocok dengan proyek Supabase. Jangan pernah memakai service_role/secret key di browser.

## 4. Perilaku aplikasi
- Pengunjung tanpa login tetap dapat membaca komentar publik; composer/kolom menulis tampil blur dan terkunci.
- Login Google membuka kolom komentar, balasan, dan profil pengguna.
- Username 3–20 karakter: huruf kecil, angka, garis bawah; unik tanpa membedakan kapital.
- Nama tampilan 2–40 karakter; bio maksimal 240 karakter.
- ID profil adalah UUID permanen dari Supabase Auth.
- Email login tidak ditampilkan di profil publik.
- Pemilik akun dapat mengedit profil dan menghapus komentarnya sendiri.

## 5. Catatan keamanan dan pengujian
Semua tabel memakai Row Level Security. Pengguna hanya dapat mengubah profil sendiri dan menghapus komentar sendiri. Komentar bersifat publik untuk dibaca, sedangkan penulisan membutuhkan sesi login.
Setelah konfigurasi Google OAuth dan migrasi SQL selesai, uji login, logout, username duplikat, edit foto, komentar, balasan, dan akses profil dari browser lain.
