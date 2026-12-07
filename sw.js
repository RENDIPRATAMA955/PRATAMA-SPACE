/* PRATAMA SPACE — service worker.
   Halaman: jaringan dulu, cadangan dari cache (jadi pembaruan langsung terlihat).
   File statis: tampil dari cache lalu diperbarui di latar belakang.
   Naikkan CACHE_VERSION setiap kali ada rilis besar. */
const CACHE_VERSION = 'v121-liquid-glass-surface-hierarchy';
const CACHE = 'pratama-space-' + CACHE_VERSION;
const CORE = [
  './', 'index.html', 'profil.html', 'tentang.html', 'keahlian.html', 'proyek.html', 'kontak.html',
  'workspace.html', 'shopping.html', 'shopping.css', 'shopping.js', 'flashcards.html', 'kosakata.html', 'tatabahasa.html', 'belajar.html', 'belajar.js', 'guestbook.html', 'workspace-timer.css', 'workspace-timer.js',
  'style.css', 'chrome.css', 'multipage.css', 'financial.css', 'financial-access.js', 'financial.html', 'crypto-replay.css', 'crypto-replay.js', 'replay.html', 'replay-enhancements.js', 'replay-enhancements.css', 'replay-terminal.css', 'replay-fullscreen.css', 'replay-terminal.js', 'jpy-market.css', 'jpy-market.js', 'smiles-guide.css', 'data/smiles-jpy-idr.json', 'forex-api-config.js', 'idr-api-config.js', 'flashcards.css', 'kanji-learning.css', 'kanji-card-design.css', 'liquid-glass.css', 'kanji-motion.css', 'kanji-motion.js', 'app-shell.css',
  'app.js', 'auth-gate.js', 'community.js', 'settings.js', 'sound-manager.js', 'i18n.js', 'community.css', 'community-schema.sql', 'flashcards.js', 'vocab.js', 'vocab-n5-data.js', 'vocab-n4-data.js', 'tata-n5-data.js', 'tata.js', 'kanji-learning.js', 'kanji-n4-data.js', 'chrome.js', 'app-shell.js', 'page-navigation.js', 'supabase-config.js', 'academy-data.js',
  'manifest.webmanifest', 'assets/pratama-welcome.webp', 'icons/icon-192.png', 'icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('pratama-space-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.headers.has('range') || url.pathname.endsWith('.mp3')) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request, { ignoreSearch: true }).then((hit) => hit || caches.match('index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const refresh = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || refresh;
    })
  );
});