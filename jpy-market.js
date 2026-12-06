/* JPY/IDR benchmark from Bank Indonesia.
   BI publishes the Non-USD/IDR reference rate daily on business days.
   BI quotes JPY per 100 yen; convert to IDR per 1 JPY for the calculator.
   This is a benchmark, not Smiles/bank/money-changer executable pricing. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const rateEl = $('jpyIdrRate');
  const statusEl = $('jpyMarketStatus');
  const updatedEl = $('jpyMarketUpdated');
  const amountEl = $('jpyConvertAmount');
  const directionEl = $('jpyConvertDirection');
  const resultEl = $('jpyConvertResult');
  const refreshEl = $('jpyRefreshRate');
  if (!rateEl || !amountEl || !directionEl || !resultEl) return;

  const BI_ENDPOINT = 'https://www.bi.go.id/biwebservice/wskursbi.asmx/getSubKursNonUSD_IDR1';
  let jpyToIdr = null;
  const number = (value, digits = 4) => new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: digits, minimumFractionDigits: 0
  }).format(value);
  const money = (value, currency) => new Intl.NumberFormat('id-ID', {
    style: 'currency', currency, maximumFractionDigits: 2
  }).format(value);

  function calculate() {
    const amount = Number(amountEl.value);
    if (!Number.isFinite(amount) || amount < 0 || jpyToIdr === null) {
      resultEl.textContent = jpyToIdr === null ? 'Menunggu data kurs BI…' : 'Masukkan jumlah yang valid';
      return;
    }
    const converted = directionEl.value === 'JPY_IDR' ? amount * jpyToIdr : amount / jpyToIdr;
    resultEl.textContent = directionEl.value === 'JPY_IDR'
      ? money(converted, 'IDR') : money(converted, 'JPY');
  }

  function parseLocalizedNumber(value) {
    let s = String(value || '').trim().replace(/[^0-9,.-]/g, '');
    if (!s) return NaN;
    if (s.includes(',') && s.includes('.')) {
      s = s.lastIndexOf(',') > s.lastIndexOf('.')
        ? s.replace(/\./g, '').replace(',', '.')
        : s.replace(/,/g, '');
    } else if (s.includes(',')) {
      s = /,\d{1,2}$/.test(s) ? s.replace(',', '.') : s.replace(/,/g, '');
    }
    return Number(s);
  }

  function parseBI(xmlText) {
    const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
    if (doc.querySelector('parsererror')) throw new Error('Format data BI tidak terbaca');
    const all = Array.from(doc.getElementsByTagName('*'));
    const isCurrencyField = (el) => /^(kode|currency|mata.?uang|singkatan|code|mts|currencycode)$/i.test(el.localName);
    const isRateField = (el) => /(kurs|rate|nilai|idr|jual|beli)/i.test(el.localName);
    let match = null;

    for (const field of all.filter(isCurrencyField)) {
      if ((field.textContent || '').trim().toUpperCase() !== 'JPY') continue;
      let row = field.parentElement;
      for (let depth = 0; row && depth < 4 && !match; depth++, row = row.parentElement) {
        const fields = Array.from(row.children).flatMap(child => [child, ...Array.from(child.getElementsByTagName('*'))]);
        const rateField = fields.find(el => isRateField(el) && el !== field);
        const raw = rateField && parseLocalizedNumber(rateField.textContent);
        if (Number.isFinite(raw) && raw > 1000 && raw < 1000000) {
          const dateField = fields.find(el => /tanggal|date|update/i.test(el.localName));
          match = { per100: raw, date: dateField ? dateField.textContent.trim() : '' };
        }
      }
      if (match) break;
    }

    if (!match) {
      // Fallback for BI DataSet variants: currency may be MTS and rate may be NILAI/KURS/IDR.
      const rows = all.filter(el =>
        el.children.length > 1 && /\bJPY\b/i.test(el.textContent || '') && el.textContent.length < 1200
      );
      for (const row of rows) {
        const fields = Array.from(row.getElementsByTagName('*'));
        const currencyField = fields.find(el => (el.textContent || '').trim().toUpperCase() === 'JPY');
        const candidates = fields.filter(el => el !== currencyField && isRateField(el));
        const raw = candidates.map(el => parseLocalizedNumber(el.textContent))
          .find(value => Number.isFinite(value) && value > 1000 && value < 1000000);
        if (Number.isFinite(raw)) {
          const dateField = fields.find(el => /tanggal|date|update/i.test(el.localName));
          match = { per100: raw, date: dateField ? dateField.textContent.trim() : '' };
          break;
        }
      }
    }
    if (!match) throw new Error('Kurs JPY tidak ditemukan pada data BI');
    return { rate: match.per100 / 100, date: match.date };
  }

  async function fetchBI() {
    try {
      const direct = await fetch(BI_ENDPOINT, {
        headers: { Accept: 'text/xml, application/xml' }, cache: 'no-store'
      });
      if (direct.ok) return await direct.text();
    } catch (_) {
      // The legacy BI SOAP endpoint may not expose browser CORS headers.
    }
    const proxyUrl = 'https://api.allorigins.win/raw?url=' + encodeURIComponent(BI_ENDPOINT);
    const proxy = await fetch(proxyUrl, { cache: 'no-store' });
    if (!proxy.ok) throw new Error('Data BI HTTP ' + proxy.status);
    return await proxy.text();
  }

  async function loadRate() {
    if (refreshEl) refreshEl.disabled = true;
    if (statusEl) {
      statusEl.classList.remove('is-error');
      statusEl.lastChild.textContent = ' MEMUAT BI';
    }
    try {
      const xml = await fetchBI();
      const data = parseBI(xml);
      jpyToIdr = data.rate;
      rateEl.textContent = 'Rp ' + number(jpyToIdr, 4);
      if (statusEl) {
        statusEl.classList.remove('is-error');
        statusEl.lastChild.textContent = ' ACUAN BI';
      }
      const date = data.date ? new Date(data.date) : null;
      if (updatedEl) updatedEl.textContent = 'Sumber: Bank Indonesia · ' +
        (date && !Number.isNaN(date.getTime())
          ? date.toLocaleDateString('id-ID', { dateStyle: 'medium', timeZone: 'Asia/Jakarta' })
          : 'data acuan terbaru') + ' · JPY per 1 yen';
      calculate();
    } catch (_) {
      jpyToIdr = null;
      rateEl.textContent = '—';
      if (statusEl) {
        statusEl.classList.add('is-error');
        statusEl.lastChild.textContent = ' DATA BI GAGAL';
      }
      if (updatedEl) updatedEl.textContent = 'Data BI belum dapat dimuat. Coba perbarui; tidak menggunakan angka perkiraan.';
      calculate();
    } finally {
      if (refreshEl) refreshEl.disabled = false;
    }
  }

  amountEl.addEventListener('input', calculate);
  directionEl.addEventListener('change', calculate);
  refreshEl && refreshEl.addEventListener('click', loadRate);
  loadRate();
  // BI reference rate is published on Indonesian business days, not tick-by-tick.
  window.setInterval(loadRate, 30 * 60 * 1000);
})();
