# Arsitektur Folder PRATAMA SPACE

Dokumen ini menjadi peta resmi pengelompokan repository.

## Prinsip

- `index.html`, `manifest.webmanifest`, dan `sw.js` tetap di root sebagai entry point PWA/GitHub Pages.
- Folder `pages/` menampung halaman HTML berdasarkan domain fitur.
- Folder `styles/` menampung CSS berdasarkan fondasi, komponen, halaman, dan efek.
- Folder `scripts/` menampung JavaScript berdasarkan core, fitur, layanan, komponen, dan interaksi.
- Folder `assets/` menampung media; `icons/` tetap menjadi lokasi ikon PWA selama referensinya belum dimigrasikan.
- Folder `database/` menampung skema, migrasi, kebijakan, dan seed database.
- Folder `data/` menampung data materi dan konfigurasi.
- Folder `docs/` menampung dokumentasi teknis dan panduan.
- Folder `tests/` menampung pengujian.

## Struktur target

```text
PUSATKITA/
├── index.html
├── manifest.webmanifest
├── sw.js
├── README.md
├── pages/
│   ├── dashboard/
│   ├── learning/
│   │   ├── kanji-library/
│   │   ├── vocab-library/
│   │   ├── grammar/
│   │   ├── flashcards/
│   │   └── learning-path/
│   ├── community/
│   │   ├── members/
│   │   ├── ranking/
│   │   ├── smiles/
│   │   └── activity/
│   ├── workspace/
│   │   ├── focus-mode/
│   │   ├── notes/
│   │   ├── tasks/
│   │   └── tools/
│   ├── finance/
│   ├── profile/
│   └── settings/
├── assets/
│   ├── images/
│   ├── avatars/
│   ├── illustrations/
│   ├── audio/
│   ├── video/
│   └── fonts/
├── styles/
│   ├── core/
│   ├── layout/
│   ├── components/
│   ├── navigation/
│   ├── pages/
│   │   ├── dashboard/
│   │   ├── learning/
│   │   ├── community/
│   │   ├── workspace/
│   │   ├── finance/
│   │   └── profile/
│   └── effects/
│       ├── liquid-glass/
│       ├── motion/
│       ├── transitions/
│       └── responsive/
├── scripts/
│   ├── core/
│   │   ├── app-init/
│   │   ├── router/
│   │   └── auth/
│   ├── features/
│   │   ├── learning/
│   │   ├── community/
│   │   ├── ranking/
│   │   ├── workspace/
│   │   ├── finance/
│   │   └── profile/
│   ├── services/
│   │   ├── supabase/
│   │   ├── storage/
│   │   └── synchronization/
│   ├── components/
│   └── effects/
├── data/
│   ├── kanji/
│   ├── vocabulary/
│   ├── grammar/
│   └── configuration/
├── database/
│   ├── migrations/
│   ├── schema/
│   ├── policies/
│   └── seeds/
├── docs/
│   ├── architecture/
│   ├── features/
│   ├── database/
│   └── changelog/
└── tests/
    ├── components/
    ├── features/
    └── integration/
```

## Pemetaan file saat ini ke lokasi target

### Halaman
- Dashboard: `index.html`
- Pusat belajar: `belajar.html`
- Flashcards dan kuis: `flashcards.html`
- Kosakata: `kosakata.html`
- Tata bahasa: `tatabahasa.html`
- Komunitas/guestbook: `guestbook.html`
- Peringkat: `peringkat.html`
- Workspace: `workspace.html`
- Keuangan: `financial.html`, `replay.html`, `shopping.html`
- Profil: `profil.html`, `tentang.html`, `keahlian.html`, `proyek.html`, `kontak.html`

### JavaScript
- Core dan shell: `app-shell.js`, `app.js`, `chrome.js`, `page-navigation.js`, `i18n.js`, `sound-manager.js`, `settings.js`
- Autentikasi dan sinkronisasi: `auth-gate.js`, `supabase-config.js`, `academy-data.js`
- Learning: `belajar.js`, `flashcards.js`, `kanji-learning.js`, `kanji-motion.js`, `vocab.js`, `tata.js`
- Community dan ranking: `community.js`, `ranking.js`
- Workspace: `workspace-timer.js`
- Finance: `financial-access.js`, `crypto-replay.js`, `replay-enhancements.js`, `replay-terminal.js`, `jpy-market.js`, `oanda-worker.js`, `twelvedata-worker.js`
- Shopping: `shopping.js`

### CSS
- Fondasi dan layout: `style.css`, `multipage.css`, `chrome.css`, `app-shell.css`
- Efek: `liquid-glass.css`, `kanji-motion.css`
- Learning: `flashcards.css`, `kanji-learning.css`, `kanji-card-design.css`
- Community/ranking: `community.css`, `ranking.css`, `smiles-guide.css`
- Workspace: `workspace-timer.css`
- Finance: `financial.css`, `crypto-replay.css`, `replay-enhancements.css`, `replay-terminal.css`, `replay-fullscreen.css`, `jpy-market.css`
- Shopping: `shopping.css`

### Data, database, aset, dan dokumentasi
- Data materi: `kanji-n4-data.js`, `vocab-n4-data.js`, `vocab-n5-data.js`, `tata-n5-data.js`, `academy-data.js`
- JSON data: `berita.json`, `data/smiles-jpy-idr.json`
- SQL: `supabase-schema.sql`, `community-schema.sql`, `supabase/migrations/*.sql`
- Konfigurasi API: `forex-api-config.js`, `idr-api-config.js`
- Dokumentasi: `CATATAN-DESAIN.md`, `FOREX-SETUP.md`, `SUPABASE_SETUP.md`
- Aset: `assets/`, `icons/`, `foto-rendi.png`, `musik.mp3`, dan dua gambar unggahan di root.

## Status migrasi

Struktur folder tujuan sudah dibuat. File runtime yang masih dipanggil menggunakan jalur root **belum dipindahkan**. Pemindahan massal tanpa memperbarui semua HTML, import JavaScript, URL aset di CSS, manifest, workflow GitHub Actions, dan daftar cache Service Worker dapat membuat website/PWA gagal dimuat.

Karena itu, struktur ini adalah fondasi pengelompokan dan peta migrasi; tahap pemindahan file harus dilakukan secara terukur per kelompok, lalu diverifikasi sebelum file sumber lama dihapus.

## Checklist migrasi berikutnya

1. Inventarisasi seluruh referensi file, termasuk pemanggilan dinamis dan `url(...)` CSS.
2. Pindahkan satu kelompok pada satu waktu.
3. Perbarui seluruh referensi relatif pada HTML, CSS, JavaScript, manifest, worker, dan workflow.
4. Perbarui `CORE` dan versi cache di `sw.js`.
5. Uji semua halaman, navigasi, login, sinkronisasi Supabase, PWA install, dan offline fallback.
6. Hapus salinan lama hanya setelah semua pemeriksaan lulus.
