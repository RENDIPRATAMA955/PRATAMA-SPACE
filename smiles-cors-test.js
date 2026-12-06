/* Tes akses langsung ke halaman kurs resmi Smiles.
   Hanya berjalan saat tombol ditekan; tidak mengubah sumber kurs utama. */
(() => {
  'use strict';

  const button = document.getElementById('smilesCorsTest');
  const output = document.getElementById('smilesCorsResult');
  if (!button || !output) return;

  const SOURCE_URL = 'https://www.smileswallet.com/japan/exchange-rates/jpy-to-idr/';

  function findRate(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const text = (doc.body && doc.body.textContent || '')
      .replace(/\\s+/g, ' ')
      .trim();

    const patterns = [
      /1\\s*JPY\\s*[=:：]\\s*([0-9]+(?:[.,][0-9]+)?)\\s*IDR/i,
      /JPY\\s*(?:to|→)\\s*IDR.{0,100}?([0-9]+(?:[.,][0-9]+)?)/i,
      /([0-9]+(?:[.,][0-9]+)?)\\s*IDR\\s*(?:for|per)\\s*1\\s*JPY/i
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) return Number(match[1].replace(',', '.'));
    }
    return null;
  }

  button.addEventListener('click', async () => {
    button.disabled = true;
    output.textContent = 'Menguji izin akses browser ke server Smiles…';
    output.dataset.state = 'loading';

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(SOURCE_URL, {
        method: 'GET',
        mode: 'cors',
        credentials: 'omit',
        cache: 'no-store',
        headers: { Accept: 'text/html' },
        signal: controller.signal
      });

      if (!response.ok) {
        throw new Error('Server Smiles merespons HTTP ' + response.status);
      }

      const html = await response.text();
      const rate = findRate(html);
      output.dataset.state = 'success';
      output.textContent = rate
        ? 'BERHASIL — browser diizinkan membaca halaman Smiles. Kurs yang terbaca: ¥1 = Rp' +
          new Intl.NumberFormat('id-ID', { maximumFractionDigits: 4 }).format(rate) +
          '. Data ini masih hasil tes, belum dipakai kalkulator.'
        : 'BERHASIL — akses CORS diizinkan dan halaman Smiles terbaca, tetapi angka kurs tidak ditemukan pada HTML awal. Kemungkinan data dimuat terpisah oleh JavaScript.';
    } catch (error) {
      output.dataset.state = 'error';
      output.textContent = error && error.name === 'AbortError'
        ? 'GAGAL — koneksi ke halaman Smiles melewati batas 12 detik.'
        : 'GAGAL — browser tidak dapat membaca halaman Smiles secara langsung. Kemungkinan akses CORS diblokir atau server menolak permintaan.';
    } finally {
      window.clearTimeout(timeout);
      button.disabled = false;
    }
  });
})();
