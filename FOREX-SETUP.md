# Sumber data Market Bar Replay

Daftar instrumen di halaman Replay disatukan dalam satu pilihan. Setiap instrumen harus memakai feed candle yang sesuai; harga referensi dari satu penyedia tidak boleh dicampur dengan OHLC dari penyedia lain.

## Instrumen dan sumber

| Instrumen | Sumber candle | Catatan |
|---|---|---|
| BTC/USDT | Binance Spot | Aktif tanpa konfigurasi tambahan |
| ETH/USDT | Binance Spot | Aktif tanpa konfigurasi tambahan |
| XAU/USD | OANDA | Memerlukan Cloudflare Worker dan akses API OANDA |
| USD/IDR | API resmi terpisah | FX_IDC hanya referensi tampilan; endpoint candle belum dikonfigurasi |
| JPY/IDR | API resmi terpisah | FX_IDC hanya referensi tampilan; endpoint candle belum dikonfigurasi |

## Mengaktifkan OANDA untuk XAU/USD

1. Buat Cloudflare Worker baru.
2. Salin isi `oanda-worker.js` ke editor Worker dan deploy.
3. Pada Worker > Settings > Variables and Secrets, tambahkan **Secret** `OANDA_ACCOUNT_ID` dan **Secret** `OANDA_API_TOKEN`.
4. Tambahkan variable `OANDA_ENV` bernilai `practice` untuk akun demo atau `live` untuk akun live.
5. Pastikan URL Worker memiliki endpoint `/candles`.

Jangan pernah menaruh token atau account ID di `crypto-replay.js`, `forex-api-config.js`, HTML, atau repository publik.

Edit `forex-api-config.js` dan isi:

```js
window.FOREX_API_BASE = 'https://NAMA-WORKER.NAMA-AKUN.workers.dev';
```

Gunakan URL Worker tanpa akhiran slash. Worker ini hanya mengizinkan instrumen `XAU_USD`; pasangan IDR sengaja tidak diteruskan ke OANDA.

## USD/IDR dan JPY/IDR

Kedua pasangan tetap tersedia di dropdown, tetapi pemuatan candle dinonaktifkan sampai penyedia API resmi dan hak penggunaan datanya untuk website publik dipastikan. FX_IDC adalah sumber referensi di TradingView, bukan endpoint candle yang digunakan aplikasi. Jangan melakukan scraping TradingView atau mengganti candle replay dengan harga referensi.

Sebelum mengaktifkan feed IDR, validasi simbol pasangan secara langsung di katalog penyedia, interval historis, batas request, dan lisensi display publik.

## Timeframe dan format

Pilihan timeframe UI: 1m, 5m, 15m, 30m, 1h, 4h, dan 1d. Data candle yang masuk ke chart harus dinormalisasi menjadi timestamp Unix UTC dalam detik serta nilai numerik OHLC.

## Catatan OANDA Japan

OANDA Japan menyatakan REST API v20 memerlukan syarat akun tertentu. Periksa kelayakan akun dan ketersediaan instrumen XAU/USD pada akun/server sebelum mengandalkan API. Lihat [ketentuan resmi OANDA Japan](https://www.oanda.jp/platform/api).

Crypto Binance tetap dapat digunakan tanpa konfigurasi tambahan.