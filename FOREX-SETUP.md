# Mengaktifkan Forex OANDA di Market Bar Replay

Website utama tetap statis di GitHub Pages. Karena token OANDA adalah rahasia, data forex diambil lewat Cloudflare Worker sebagai proxy.

## 1. Buat Worker

1. Buat Cloudflare Worker baru.
2. Salin isi `oanda-worker.js` ke editor Worker dan deploy.
3. Pada Worker > Settings > Variables and Secrets, tambahkan **Secret** `OANDA_ACCOUNT_ID` dan **Secret** `OANDA_API_TOKEN`.
4. Tambahkan variable `OANDA_ENV` bernilai `practice` untuk akun demo atau `live` untuk akun live.
5. Pastikan URL Worker memiliki endpoint `/candles`.

Jangan pernah menaruh token atau account ID di `crypto-replay.js`, `forex-api-config.js`, HTML, atau repository publik.

## 2. Sambungkan website

Edit `forex-api-config.js` dan isi:

```js
window.FOREX_API_BASE = 'https://NAMA-WORKER.NAMA-AKUN.workers.dev';
```

Gunakan URL Worker tanpa akhiran slash. Commit perubahan tersebut ke GitHub.

## 3. Instrumen dan timeframe

UI menyediakan USD/JPY, EUR/USD, GBP/USD, AUD/USD, USD/CAD, XAU/USD, JPY/IDR, dan USD/IDR. OANDA hanya akan mengembalikan data untuk instrumen yang tersedia pada akun/server yang digunakan. Pilihan timeframe: M1, M5, M15, M30, H1, H4, dan D.

## 4. Catatan OANDA Japan

OANDA Japan menyatakan REST API v20 memerlukan syarat akun tertentu, termasuk Gold status, Pro Course, dan saldo akun NY server minimal ¥250.000. Periksa kelayakan akun sebelum mengandalkan REST API. Untuk uji awal, gunakan akun demo dan token practice bila tersedia. Lihat [ketentuan resmi OANDA Japan](https://www.oanda.jp/platform/api).

Forex belum aktif sampai Worker dipasang dan URL Worker diisi. Crypto Binance tetap dapat digunakan tanpa konfigurasi tambahan.
