/* PRATAMA SPACE — procedural sound library.
   No external audio assets: short Web Audio tones, unlocked only after user gesture. */
(() => {
  'use strict';
  if (window.PratamaSound) return;
  // Satu jalur audio untuk semua efek agar level suara konsisten di seluruh halaman.
  const readPrefs = () => {
    try {
      const saved = JSON.parse(localStorage.getItem('pratama-settings-v1') || '{}');
      return { sound: saved.sound !== false, soundVolume: Number.isFinite(Number(saved.soundVolume)) ? Math.max(0, Math.min(100, Number(saved.soundVolume))) : 100 };
    } catch (_) { return { sound: true, soundVolume: 100 }; }
  };
  let context = null;
  let masterGain = null;
  let compressor = null;
  function getMaster(ctx) {
    if (!masterGain) {
      compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -19;
      compressor.knee.value = 16;
      compressor.ratio.value = 5;
      compressor.attack.value = .004;
      compressor.release.value = .18;
      masterGain = ctx.createGain();
      masterGain.gain.value = 1;
      masterGain.connect(compressor);
      compressor.connect(ctx.destination);
    }
    return masterGain;
  }
  let unlocked = false;
  let lastGenericAt = 0;
  let ambientNodes = [];
  let ambientName = '';
  let ambientGain = null;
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
  function unlock() {
    const ctx = getContext();
    if (!ctx) return Promise.resolve(false);
    try {
      // Panggil resume dan buat node senyap langsung dari gesture pengguna.
      // Pola ini membantu Safari iOS yang kadang menolak audio sebelum ada node
      // Web Audio yang pernah dimulai dalam interaksi pengguna.
      const resumed = ctx.state === 'running' ? Promise.resolve() : ctx.resume();
      const oscillator = ctx.createOscillator();
      const silentGain = ctx.createGain();
      silentGain.gain.value = 0;
      oscillator.connect(silentGain);
      silentGain.connect(ctx.destination);
      oscillator.start();
      oscillator.stop(ctx.currentTime + 0.01);
      return Promise.resolve(resumed).then(() => {
        unlocked = ctx.state === 'running';
        return unlocked;
      }).catch(() => {
        unlocked = false;
        return false;
      });
    } catch (_) {
      unlocked = false;
      return Promise.resolve(false);
    }
  }
  function play(name) {
    const prefs = readPrefs();
    if (document.hidden) return false;
    const pattern = patterns[name] || patterns.tap;
    const ctx = getContext();
    if (!ctx) return false;
    // Resume dipanggil langsung dari event pengguna. Jangan menunggu Promise
    // sebelum menjadwalkan oscillator: Safari iOS dapat kehilangan user activation
    // setelah callback async, sehingga suara tidak pernah dimulai.
    if (ctx.state !== 'running') {
      try {
        const resumeResult = ctx.resume();
        if (resumeResult && typeof resumeResult.then === 'function') {
          resumeResult.then(() => { unlocked = ctx.state === 'running'; }).catch(() => { unlocked = false; });
        }
      } catch (_) { unlocked = false; }
    } else {
      unlocked = true;
    }
    if (!prefs.sound || prefs.soundVolume <= 0) return false;
    const volume = Math.min(1.8, (prefs.soundVolume / 100) * 1.75);
    const output = getMaster(ctx);
    const now = ctx.currentTime;
    pattern.forEach(note => {
      const start = now + (note.at || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = note.type || 'sine';
      osc.frequency.setValueAtTime(note.f, start);
      if (note.end) osc.frequency.exponentialRampToValueAtTime(Math.max(1, note.end), start + note.d);
      gain.gain.setValueAtTime(.0001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(.0002, Math.min(.22, note.g * volume)), start + .012);
      gain.gain.exponentialRampToValueAtTime(.0001, start + note.d);
      osc.connect(gain);
      gain.connect(output);
      osc.start(start);
      osc.stop(start + note.d + .015);
    });
    return true;
  }
  function stopAmbient() {
    ambientNodes.forEach(node => { try { node.stop?.(); } catch (_) {} try { node.disconnect?.(); } catch (_) {} });
    ambientNodes = []; ambientName = '';
    if (ambientGain) { try { ambientGain.disconnect(); } catch (_) {} ambientGain = null; }
  }
  function setAmbient(name, volume) {
    const ctx = getContext();
    if (!ctx || !unlocked || ctx.state !== 'running') return false;
    stopAmbient();
    if (!name || name === 'off' || volume <= 0) return true;
    ambientName = name;
    ambientGain = ctx.createGain();
    const prefs = readPrefs();
    if (!prefs.sound || prefs.soundVolume <= 0) return true;
    ambientGain.gain.value = Math.max(0, Math.min(1, Number(volume) / 100)) * (prefs.soundVolume / 100) * 0.2;
    ambientGain.connect(getMaster(ctx));
    const makeTone = (frequency, type, gainValue, detune = 0) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = type; osc.frequency.value = frequency; osc.detune.value = detune;
      gain.gain.value = gainValue; osc.connect(gain); gain.connect(ambientGain); osc.start();
      ambientNodes.push(osc, gain);
    };
    const makeNoise = (cutoff, resonance, gainValue) => {
      const length = ctx.sampleRate * 3, buffer = ctx.createBuffer(1, length, ctx.sampleRate), data = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + .025 * white) / 1.025;
        data[i] = name === 'rain' ? white : last * 3.5;
      }
      const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
      source.buffer = buffer; source.loop = true; filter.type = 'lowpass'; filter.frequency.value = cutoff; filter.Q.value = resonance;
      gain.gain.value = gainValue; source.connect(filter); filter.connect(gain); gain.connect(ambientGain); source.start();
      ambientNodes.push(source, gain, filter);
    };
    if (name === 'rain') makeNoise(1250, .6, .24);
    else if (name === 'library') makeNoise(520, .4, .28);
    else if (name === 'zen') { makeTone(130.81, 'sine', .25); makeTone(196, 'sine', .16, 2); makeTone(261.63, 'sine', .08, -3); }
    else if (name === 'digital') { makeTone(98, 'sine', .24); makeTone(146.83, 'triangle', .12, 5); makeTone(196, 'sine', .06, -4); }
    else return false;
    return true;
  }
  const api = {
    play, unlock, preview: play, isEnabled: () => { const p = readPrefs(); return !!p.sound && p.soundVolume > 0; },
    patterns: Object.keys(patterns), setAmbient, stopAmbient,
    getAmbient: () => ambientName
  };
  window.PratamaSound = api;
  const ignored = '.music-button,.music-play,.music-progress,.focus-start,.focus-reset,.focus-preset,.focus-test-bell,.quiz-option,#musicButton,#musicPlay,#musicProgress,#focusStart,#focusReset,#focusTestBell,[data-sound-ignore]';
  const customSound = '#quizChoices button,#quizOptions button,#flashCard,#flashKnown,#flashAgain,#flashNext,#flashPrev,#flashShuffle,#startFlashcards,#startQuiz,#startReview,#startFlash,#quizNext,#quizClose,#flashClose,#libraryExpand,#closeDetail,#kanjiGrid [data-kanji],#taskList button,#clearCompleted,.vocab-cat,.grammar-toggle,.level-opt,[data-learning-tab],#focusStart,#focusReset,#focusTestBell,.focus-preset,.community-send,.community-login,.community-logout';
  document.addEventListener('pointerdown', unlock, { passive: true });
  document.addEventListener('keydown', unlock);
  document.addEventListener('click', event => {
    const target = event.target.closest('button,a,summary,[role="button"]');
    if (!target || target.matches(ignored) || target.closest(ignored)) return;
    if (target.matches(customSound) || target.closest(customSound)) return;
    if (target.dataset.sound) { play(target.dataset.sound); return; }
    if (target.matches('a')) {
      const now = Date.now();
      if (now - lastGenericAt > 65) { play('navigation'); lastGenericAt = now; }
    } else if (target.matches('button,summary,[role="button"]')) {
      const now = Date.now();
      if (now - lastGenericAt > 65) { play('tap'); lastGenericAt = now; }
    }
  }, true);
  // AudioContext dibuka pada interaksi pertama karena browser melarang autoplay audio tanpa gesture pengguna.
})();
