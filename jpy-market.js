/* JPY/IDR live reference rate + two-way calculator.
   Public reference feed: open.er-api.com (base JPY); not a bank/money-changer quote. */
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

  let jpyToIdr = null;
  const number = (value, digits = 2) => new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0
  }).format(value);
  const money = (value, currency) => new Intl.NumberFormat('id-ID', {
    style: 'currency', currency, maximumFractionDigits: currency === 'IDR' ? 2 : 4
  }).format(value);

  function calculate() {
    const amount = Number(amountEl.value);
    if (!Number.isFinite(amount) || amount < 0 || jpyToIdr === null) {
      resultEl.textContent = jpyToIdr === null ? 'Menunggu data kurs…' : 'Masukkan jumlah yang valid';
      return;
    }
    const converted = directionEl.value === 'JPY_IDR' ? amount * jpyToIdr : amount / jpyToIdr;
    resultEl.textContent = directionEl.value === 'JPY_IDR'
      ? money(converted, 'IDR')
      : money(converted, 'JPY');
  }

  async function loadRate() {
    refreshEl && (refreshEl.disabled = true);
    if (statusEl) {
      statusEl.classList.remove('is-error');
      statusEl.lastChild.textContent = ' MEMUAT';
    }
    try {
      const response = await fetch('https://open.er-api.com/v6/latest/JPY', {
        headers: { Accept: 'application/json' },
        cache: 'no-store'
      });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const data = await response.json();
      const rate = Number(data && data.rates && data.rates.IDR);
      if (data.result !== 'success' || !Number.isFinite(rate) || rate <= 0) {
        throw new Error('Data kurs tidak valid');
      }
      jpyToIdr = rate;
      rateEl.textContent = 'Rp ' + number(rate, 4);
      if (statusEl) {
        statusEl.classList.remove('is-error');
        statusEl.lastChild.textContent = ' REFERENSI';
      }
      const date = data.time_last_update_utc ? new Date(data.time_last_update_utc) : new Date();
      if (updatedEl) updatedEl.textContent = 'Pembaruan sumber: ' + date.toLocaleString('id-ID', {
        dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Tokyo'
      }) + ' JST';
      calculate();
    } catch (error) {
      if (statusEl) {
        statusEl.classList.add('is-error');
        statusEl.lastChild.textContent = ' TIDAK TERSEDIA';
      }
      rateEl.textContent = '—';
      if (updatedEl) updatedEl.textContent = 'Kurs belum dapat dimuat. Periksa koneksi lalu coba muat ulang.';
      calculate();
    } finally {
      if (refreshEl) refreshEl.disabled = false;
    }
  }

  amountEl.addEventListener('input', calculate);
  directionEl.addEventListener('change', calculate);
  refreshEl && refreshEl.addEventListener('click', loadRate);
  loadRate();
  window.setInterval(loadRate, 15 * 60 * 1000);
})();
