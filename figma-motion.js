/* PRATAMA SPACE — gerak ala Figma (Smart Animate).
   File tambahan: tidak mengubah JS lain dan tidak bergantung pada library.
   1) Kartu dan panel muncul bertahap dengan spring saat masuk layar.
   2) Elemen yang ditekan mengecil lalu memantul kembali.
   Pasang di <head> dengan defer, setelah figma-motion.css.
   Matikan dengan <html data-fm-off>. Otomatis mati bila pengguna memilih "kurangi gerakan". */
(() => {
  'use strict';
  const doc = document, root = doc.documentElement;
  if (root.hasAttribute('data-fm-off')) return;

  let reduced = false;
  try { reduced = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  if (reduced) return;

  // Spring: pakai linear() bila didukung, kalau tidak pakai cubic-bezier yang sedikit memantul.
  const FALLBACK = 'cubic-bezier(.34,1.56,.64,1)';
  let SPRING = FALLBACK;
  try {
    if (window.CSS && CSS.supports('animation-timing-function', 'linear(0,1)')) {
      SPRING = getComputedStyle(root).getPropertyValue('--fm-spring').trim() || FALLBACK;
    }
  } catch (e) {}

  /* ---------- 1) Muncul bertahap saat masuk layar ---------- */
  const REVEAL = '.as-card,.as-tile,.glass-panel,.community-panel,.action-card,.study-panel,.section-heading';
  const SKIP = '#siteIntro,.site-intro,.as-tabbar,.as-welcome-overlay';
  const STAGGER = 70;      // jeda antar elemen yang muncul bersamaan (ms)
  const MAX_STEPS = 8;     // batas jeda supaya halaman panjang tidak terasa lambat
  const seen = new WeakSet();
  const queue = new Set();
  let io = null, flushTimer = 0;

  const introActive = () => !!doc.getElementById('siteIntro') ||
    (doc.body && doc.body.classList.contains('intro-playing'));

  const prepare = (el) => {
    if (seen.has(el) || (el.closest && el.closest(SKIP))) return;
    seen.add(el);
    el.classList.add('fm-pre');
    io.observe(el);
  };

  const reveal = (el, delay) => {
    el.style.setProperty('--fm-delay', delay + 'ms');
    el.classList.add('fm-in');
    // Setelah selesai, lepas semua kelas supaya gaya asli elemen (hover, dll.) kembali penuh.
    setTimeout(() => {
      el.classList.remove('fm-pre', 'fm-in');
      el.style.removeProperty('--fm-delay');
    }, delay + 1300);
  };

  const flush = () => {
    flushTimer = 0;
    if (introActive()) { flushTimer = setTimeout(flush, 250); return; } // tunggu intro selesai
    const items = Array.from(queue).filter((el) => el.isConnected);
    queue.clear();
    items.sort((a, b) => {
      const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      return (ra.top - rb.top) || (ra.left - rb.left);
    });
    items.forEach((el, i) => reveal(el, Math.min(i, MAX_STEPS) * STAGGER));
  };

  const scan = (node) => {
    if (!node || node.nodeType !== 1) return;
    if (node.matches && node.matches(REVEAL)) prepare(node);
    if (node.querySelectorAll) node.querySelectorAll(REVEAL).forEach(prepare);
  };

  const initReveal = () => {
    if (!('IntersectionObserver' in window)) return; // tanpa dukungan: biarkan semuanya tampil biasa
    io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        queue.add(en.target);
      });
      if (queue.size && !flushTimer) flushTimer = setTimeout(flush, 30);
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    scan(doc.body);

    // Konten yang dibuat belakangan (dashboard, komentar, dll.) ikut dianimasikan.
    let pending = [], raf = 0;
    new MutationObserver((muts) => {
      muts.forEach((m) => m.addedNodes.forEach((n) => pending.push(n)));
      if (!raf) raf = requestAnimationFrame(() => {
        raf = 0; const batch = pending; pending = []; batch.forEach(scan);
      });
    }).observe(doc.body, { childList: true, subtree: true });
  };

  /* ---------- 2) Efek tekan: mengecil cepat, kembali dengan spring ---------- */
  // .as-tile dan tab bawah sudah punya efek sendiri, jadi tidak dimasukkan.
  const PRESS = '.action-card,.primary-link,.hero-side-link,.bottom-nav-card,' +
    '.workspace-card button,.community-panel button,.study-panel button';
  let current = null;

  const pressDown = (e) => {
    const t = e.target.closest && e.target.closest(PRESS);
    if (!t || t.disabled || current) return;
    try {
      current = {
        el: t,
        anim: t.animate([{ scale: '1' }, { scale: '.955' }],
          { duration: 130, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' })
      };
    } catch (err) { current = null; }
  };
  const pressUp = () => {
    if (!current) return;
    const { el, anim } = current; current = null;
    try {
      let from = getComputedStyle(el).scale;
      if (!from || from === 'none') from = '1';
      el.animate([{ scale: from }, { scale: '1' }], { duration: 620, easing: SPRING });
      anim.cancel();
    } catch (err) {}
  };

  doc.addEventListener('pointerdown', pressDown, { passive: true });
  ['pointerup', 'pointercancel', 'dragend'].forEach((n) => doc.addEventListener(n, pressUp, { passive: true }));
  window.addEventListener('blur', pressUp);

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', initReveal, { once: true });
  else initReveal();
})();
