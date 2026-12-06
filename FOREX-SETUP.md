# Sumber data Market Bar Replay

Setiap instrumen memakai feed candle terpisah. Harga referensi FX_IDC tidak digunakan sebagai pengganti OHLC.

| Instrumen | Sumber candle | Status |
|---|---|---|
| BTC/USDT | Binance Spot | Aktif tanpa konfigurasi |
| ETH/USDT | Binance Spot | Aktif tanpa konfigurasi |
| XAU/USD | OANDA | Memerlukan OANDA Worker dan kredensial akun |
| USD/IDR | Twelve Data `time_series/cross` | Memerlukan Cloudflare Worker dan API key |
| JPY/IDR | Twelve Data `time_series/cross` | Memerlukan Cloudflare Worker dan API key |

## Mengaktifkan USD/IDR dan JPY/IDR

1. Buat akun Twelve Data dan ambil API key dari dashboard.
2. Buat Cloudflare Worker baru, salin isi `twelvedata-worker.js`, lalu deploy.
3. Buka Worker > Settings > Variables and Secrets.
4. Tambahkan **Secret** bernama `TWELVE_DATA_API_KEY` berisi API key Twelve Data.
5. Isi `idr-api-config.js` dengan URL Worker tanpa slash di akhir:

```js
window.IDR_API_BASE = 'https://NAMA-WORKER.NAMA-AKUN.workers.dev';
```

API key hanya disimpan sebagai Secret di Cloudflare. Jangan memasukkannya ke JavaScript frontend, HTML, atau GitHub.

Worker hanya mengizinkan `USD_IDR` dan `JPY_IDR`, lalu meminta OHLC historis melalui endpoint `time_series/cross`. Endpoint cross menghitung cross-rate untuk pasangan mata uang yang tidak umum; hasilnya bukan bukti bahwa pasangan tersebut diperdagangkan langsung sebagai satu instrumen. Akses endpoint, batas kredit, interval, dan kedalaman historis mengikuti paket akun Twelve Data. Jika penyedia menolak pasangan atau timeframe, aplikasi menampilkan error dan tidak membuat candle palsu.

Timeframe UI dipetakan: 1m → 1min, 5m → 5min, 15m → 15min, 30m → 30min, 1h → 1h, 4h → 4h, 1d → 1day.

## Mengaktifkan OANDA untuk XAU/USD

1. Buat Cloudflare Worker baru.
2. Salin isi `oanda-worker.js` ke editor Worker dan deploy.
3. Tambahkan **Secret** `OANDA_ACCOUNT_ID` dan `OANDA_API_TOKEN`.
4. Tambahkan variable `OANDA_ENV` bernilai `practice` atau `live`.
5. Isi `forex-api-config.js` dengan URL Worker.

Worker OANDA hanya mengizinkan `XAU_USD`. Pasangan IDR tidak pernah diteruskan ke OANDA.

## Catatan sumber dan penggunaan

- Twelve Data mendokumentasikan endpoint `time_series/cross` untuk perhitungan historical cross-rate dan endpoint `time_series` untuk OHLC. Lihat [dokumentasi Twelve Data](https://twelvedata.com/docs) dan [katalog pasangan Forex](https://support.twelvedata.com/en/articles/5620513-how-to-find-all-available-symbols-at-twelve-data).
- Pastikan paket Twelve Data dan lisensi display mengizinkan penggunaan data pada website publik.
- FX_IDC tetap hanya referensi. Jangan melakukan scraping TradingView.
- Candle dinormalisasi ke timestamp Unix UTC dalam detik dan nilai OHLC numerik.
