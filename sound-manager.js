/* PRATAMA SPACE — procedural sound library.
   No external audio assets: short Web Audio tones, unlocked only after user gesture. */
(() => {
  'use strict';
  if (window.PratamaSound) return;
  const KEY = 'pratama-settings-v1';
  const readPrefs = () => {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; }
    catch (_) { return {}; }
  };
  let context = null;
  let unlocked = false;
  let lastGenericAt = 0;
  const patterns = {
    tap: [{ f: 720, end: 610, d: .045, g: .045, type: 'sine' }],
    click: [{ f: 660, end: 560, d: .055, g: .05, type: 'sine' }],
    open: [{ f: 520, end: 760, d: .12, g: .055 }, { f: 780, end: 920, d: .1, g: .035, at: .045 }],
    close: [{ f: 760, end: 500, d: .11, g: .045 }],
    toggle: [{ f: 560, end: 840, d: .085, g: .05 }],
    navigation: [{ f: 480, end: 620, d: .08, g: .04 }],
    flip: [{ f: 880, end: 660, d: .07, g: .045, type: 'triangle' }],
    next: [{ f: 540, end: 740, d: .09, g: .045 }],
    previous: [{ f: 740, end: 520, d: .09, g: .045 }],
    bookmark: [{ f: 740, d: .07, g: .04 }, { f: 990, d: .11, g: .035, at: .065 }],
    saved: [{ f: 660, d: .08, g: .04 }, { f: 880, d: .14, g: .045, at: .075 }],
    correct: [{ f: 660, d: .11, g: .07 }, { f: 880, d: .16, g: .065, at: .09 }],
    perfect: [{ f: 660, d: .12, g: .06 }, { f: 830, d: .12, g: .06, at: .09 }, { f: 1100, d: .23, g: .06, at: .18 }],
    wrong: [{ f: 330, end: 245, d: .19, g: .055, type: 'triangle' }],
    streak: [{ f: 660, d: .08, g: .05 }, { f: 880, d: .08, g: .05, at: .07 }, { f: 1100, d: .16, g: .06, at: .14 }],
    quizStart: [{ f: 440, d: .09, g: .045 }, { f: 660, d: .12, g: .05, at: .09 }],
    quizComplete: [{ f: 523, d: .12, g: .055 }, { f: 659, d: .12, g: .055, at: .1 }, { f: 784, d: .12, g: .055, at: .2 }, { f: 1047, d: .24, g: .06, at: .3 }],
    achievement: [{ f: 784, d: .12, g: .055 }, { f: 988, d: .12, g: .055, at: .1 }, { f: 1175, d: .18, g: .06, at: .2 }, { f: 1568, d: .28, g: .06, at: .32 }],
    levelUp: [{ f: 523, d: .1, g: .05 }, { f: 659, d: .1, g: .05, at: .08 }, { f: 784, d: .1, g: .05, at: .16 }, { f: 1047, d: .22, g: .06, at: .24 }],
    notification: [{ f: 880, d: .09, g: .045 }, { f: 1175, d: .13, g: .04, at: .12 }],
    message: [{ f: 740, d: .07, g: .04 }, { f: 990, d: .1, g: .045, at: .07 }],
    like: [{ f: 880, end: 1040, d: .12, g: .045 }],
    error: [{ f: 260, end: 190, d: .2, g: .055, type: 'triangle' }],
    warning: [{ f: 440, d: .09, g: .045 }, { f: 390, d: .12, g: .045, at: .13 }],
    timer: [{ f: 880, d: .18, g: .05 }, { f: 1175, d: .25, g: .05, at: .2 }]
  };
  function getContext() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return null;
    if (!context) context = new Audio();
    return context;
  }
  async function unlock() {
    const ctx = getContext();
    if (!ctx) return false;
    try { if (ctx.state === 'suspended') await ctx.resume(); unlocked = ctx.state === 'running'; }
    catch (_) { unlocked = false; }
    return unlocked;
  }
  function play(name) {
    const prefs = readPrefs();
    if (!prefs.sound || document.hidden) return false;
    const pattern = patterns[name] || patterns.tap;
    const ctx = getContext();
    if (!ctx || !unlocked || ctx.state !== 'running') return false;
    const volume = Math.max(0, Math.min(1, Number(prefs.soundVolume ?? 35) / 100));
    if (!volume) return false;
    const now = ctx.currentTime;
    pattern.forEach(note => {
      const start = now + (note.at || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = note.type || 'sine';
      osc.frequency.setValueAtTime(note.f, start);
      if (note.end) osc.frequency.exponentialRampToValueAtTime(Math.max(1, note.end), start + note.d);
      gain.gain.setValueAtTime(.0001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(.0002, note.g * volume), start + .012);
      gain.gain.exponentialRampToValueAtTime(.0001, start + note.d);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + note.d + .015);
    });
    return true;
  }
  window.PratamaSound = { play, unlock, preview: play, isEnabled: () => !!readPrefs().sound, patterns: Object.keys(patterns) };
  const ignored = '.music-button,.music-play,.music-progress,.focus-start,.focus-reset,.focus-preset,.focus-test-bell,.quiz-option,[data-sound-ignore]';
  document.addEventListener('pointerdown', unlock, { once: true, passive: true });
  document.addEventListener('keydown', unlock, { once: true });
  document.addEventListener('click', event => {
    const target = event.target.closest('button,a,[role="button"]');
    if (!target || target.matches(ignored) || target.closest(ignored)) return;
    if (target.dataset.sound) { play(target.dataset.sound); return; }
    if (target.matches('a,.as-tab,.as-btn,.as-tile,.settings-row,.settings-action')) {
      const now = Date.now();
      if (now - lastGenericAt > 65) { play(target.matches('a') ? 'navigation' : 'tap'); lastGenericAt = now; }
    } else if (target.matches('button') && !target.closest('form')) {
      const now = Date.now();
      if (now - lastGenericAt > 65) { play('tap'); lastGenericAt = now; }
    }
  }, true);
  window.addEventListener('pratama-settings-change', () => {
    if (readPrefs().sound) unlock();
  });
  window.addEventListener('storage', event => {
    if (event.key === KEY && readPrefs().sound) unlock();
  });
})();
