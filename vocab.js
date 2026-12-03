/* PRATAMA SPACE — Kosakata N5: daftar, flashcard, quiz, review (pengulangan berjarak), streak bersama. */
(() => {
  'use strict';
  const WORDS = (window.PRATAMA_VOCAB_N5 || []).map(w => ({ id: w[0] + '|' + w[1], w: w[0], kana: w[1], romaji: w[2], meaning: w[3], cat: w[4] }));
  const PROGRESS_KEY = 'pratama-vocab-progress-v1', SCORE_KEY = 'pusatkita-flashcards-score-v1', STREAK_KEY = 'pratama-streak-v1';
  const BOX_DAYS = [0, 1, 2, 4, 8, 16, 32], DAILY_GOAL = 10;
  const $ = id => document.getElementById(id);
  const readJSON = (k, f) => { try { const v = localStorage.getItem(k); return v === null ? f : JSON.parse(v); } catch (_) { return f; } };
  const saveJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* penyimpanan penuh / dinonaktifkan */ } };
  const dayKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const today = () => dayKey(new Date());
  const inDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return dayKey(d); };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  let progress = readJSON(PROGRESS_KEY, {}) || {};
  let score = readJSON(SCORE_KEY, { points: 0 }) || { points: 0 };
  let streak = readJSON(STREAK_KEY, { days: {} }) || { days: {} };
  if (typeof streak.days !== 'object') streak = { days: {} };
  WORDS.forEach(w => { if (!progress[w.id]) progress[w.id] = { seen: 0, correct: 0, wrong: 0, mastered: false, box: 0, due: '9999-12-31' }; });
  let cat = 'Semua', session = [], idx = 0, flipped = false, quiz = [], qi = 0, qCorrect = 0, locked = false;

  /* ---- penilaian & streak (sama dengan halaman Kanji) ---- */
  function recordStudy() {
    streak.days[today()] = (streak.days[today()] || 0) + 1;
    const days = {}; Object.keys(streak.days).sort().slice(-60).forEach(k => { days[k] = streak.days[k]; });
    streak = { days }; saveJSON(STREAK_KEY, streak);
  }
  function grade(p, ok) {
    p.seen++;
    if (ok) { p.correct++; p.box = Math.min(6, (p.box || 0) + 1); p.due = inDays(BOX_DAYS[p.box]); p.mastered = p.correct >= 2; }
    else { p.wrong++; p.box = 0; p.due = today(); p.mastered = false; }
    recordStudy(); saveJSON(PROGRESS_KEY, progress);
  }
  const streakCount = () => { let n = 0; const d = new Date(); if (!streak.days[dayKey(d)]) d.setDate(d.getDate() - 1); while (streak.days[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); } return n; };
  const pool = () => cat === 'Semua' ? WORDS : WORDS.filter(w => w.cat === cat);

  /* ---- tampilan ---- */
  function renderStats() {
    const mastered = WORDS.filter(w => progress[w.id].mastered).length;
    $('statTotal').textContent = WORDS.length; $('vTotalNote').textContent = WORDS.length + ' kata tersedia';
    $('statStudied').textContent = WORDS.filter(w => progress[w.id].seen > 0).length;
    $('statMastered').textContent = mastered;
    $('statReview').textContent = WORDS.filter(w => progress[w.id].seen > 0 && progress[w.id].due <= today()).length;
    const pct = WORDS.length ? Math.round(mastered / WORDS.length * 100) : 0;
    $('mainProgress').style.width = pct + '%'; $('mainProgressText').textContent = pct + '%';
    $('xpValue').textContent = Number(score.points) || 0;
    const done = streak.days[today()] || 0, n = streakCount();
    $('streakCount').textContent = n; $('streakLabel').textContent = n ? 'hari beruntun' : 'mulai streak hari ini';
    $('goalText').textContent = Math.min(done, DAILY_GOAL) + ' / ' + DAILY_GOAL + ' kartu hari ini' + (done >= DAILY_GOAL ? ' ✓' : '');
    $('goalBar').style.width = Math.min(100, done / DAILY_GOAL * 100) + '%';
    const dots = $('streakDots'); dots.replaceChildren();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const s = document.createElement('i'); s.className = 'streak-dot' + (streak.days[dayKey(d)] ? ' on' : '') + (i === 0 ? ' today' : '');
      s.title = dayKey(d); s.textContent = ['M', 'S', 'S', 'R', 'K', 'J', 'S'][d.getDay()]; dots.append(s);
    }
  }
  function renderCats() {
    const box = $('vocabCats'); box.replaceChildren();
    ['Semua', ...new Set(WORDS.map(w => w.cat))].forEach(name => {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab');
      b.className = 'vocab-cat' + (name === cat ? ' is-active' : ''); b.setAttribute('aria-selected', String(name === cat));
      b.textContent = name; b.addEventListener('click', () => { cat = name; renderCats(); renderList(); }); box.append(b);
    });
  }
  function renderList() {
    const list = pool(); $('listCount').textContent = list.length + ' kata';
    const box = $('vocabList'); box.replaceChildren();
    list.forEach(w => {
      const p = progress[w.id], row = document.createElement('div'); row.className = 'vocab-row' + (p.mastered ? ' is-mastered' : '');
      const jp = document.createElement('div'); jp.className = 'vocab-jp';
      const big = document.createElement('strong'); big.textContent = w.w;
      const kana = document.createElement('span'); kana.textContent = w.kana === w.w ? w.romaji : w.kana + ' · ' + w.romaji; jp.append(big, kana);
      const mean = document.createElement('div'); mean.className = 'vocab-mean'; mean.textContent = w.meaning;
      const tag = document.createElement('em'); tag.textContent = p.mastered ? '✓' : p.seen ? 'belajar' : ''; 
      row.append(jp, mean, tag); box.append(row);
    });
  }
  const refresh = () => { renderStats(); renderList(); };

  /* ---- flashcard ---- */
  function openFlash(items, label) {
    if (!items.length) return false;
    session = items; idx = 0; flipped = false;
    $('quizPanel').hidden = true; $('flashPanel').hidden = false; $('flashCatLabel').textContent = label.toUpperCase(); $('flashMessage').textContent = '';
    drawFlash(); $('flashPanel').scrollIntoView({ behavior: 'smooth', block: 'start' }); return true;
  }
  function drawFlash() {
    const w = session[idx]; if (!w) return;
    $('flashIndex').textContent = (idx + 1) + ' / ' + session.length; $('flashProgress').style.width = ((idx + 1) / session.length * 100) + '%';
    $('flashLabel').textContent = flipped ? 'ARTI' : 'KOSAKATA';
    $('flashWord').textContent = flipped ? w.meaning : w.w;
    $('flashBack').hidden = !flipped; $('flashKana').textContent = w.kana + ' · ' + w.romaji; $('flashMeaning').textContent = w.w;
    $('flashHint').textContent = flipped ? 'Ketuk kartu untuk kembali' : 'Ketuk kartu untuk melihat bacaan dan arti';
  }
  const moveFlash = s => { if (!session.length) return; idx = (idx + s + session.length) % session.length; flipped = false; drawFlash(); };
  function markFlash(ok) {
    const w = session[idx]; grade(progress[w.id], ok); refresh();
    if (idx < session.length - 1) moveFlash(1); else $('flashMessage').textContent = 'Sesi selesai. Status hafalan sudah disimpan.';
  }

  /* ---- quiz ---- */
  function buildQuiz() {
    const size = Math.min(Number($('quizSize').value) || 10, Math.max(4, pool().length));
    const source = shuffle(pool()).slice(0, size);
    quiz = source.map(w => {
      const wrong = shuffle(WORDS.filter(x => x.meaning !== w.meaning)).slice(0, 3).map(x => x.meaning);
      return { w, choices: shuffle([w.meaning, ...wrong]) };
    });
    qi = 0; qCorrect = 0; $('flashPanel').hidden = true; $('quizPanel').hidden = false; drawQuiz();
    $('quizPanel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function drawQuiz() {
    const q = quiz[qi]; locked = false;
    $('quizNumber').textContent = 'SOAL ' + (qi + 1) + ' / ' + quiz.length; $('quizProgress').style.width = (qi / quiz.length * 100) + '%';
    $('quizPrompt').textContent = 'Apa arti kata ini?'; $('quizWord').textContent = q.w.w;
    $('quizKanaHint').textContent = q.w.kana === q.w.w ? '' : q.w.kana;
    $('quizFeedback').textContent = ''; $('quizFeedback').className = 'quiz-feedback';
    $('quizNext').disabled = true; $('quizNext').textContent = qi === quiz.length - 1 ? 'Lihat hasil' : 'Soal berikutnya →';
    const box = $('quizChoices'); box.replaceChildren();
    q.choices.forEach(c => { const b = document.createElement('button'); b.type = 'button'; b.dataset.choice = c; b.textContent = c; b.addEventListener('click', () => answer(b)); box.append(b); });
  }
  function answer(button) {
    if (locked) return; locked = true;
    const q = quiz[qi], ok = button.dataset.choice === q.w.meaning;
    $('quizChoices').querySelectorAll('button').forEach(b => { b.disabled = true; if (b.dataset.choice === q.w.meaning) b.classList.add('is-correct'); else if (b === button) b.classList.add('is-wrong'); });
    grade(progress[q.w.id], ok);
    if (ok) { qCorrect++; score.points = (Number(score.points) || 0) + 10; saveJSON(SCORE_KEY, score); }
    $('quizFeedback').textContent = ok ? 'Benar! +10 XP' : 'Belum tepat. Jawaban: ' + q.w.meaning;
    $('quizFeedback').className = 'quiz-feedback ' + (ok ? 'is-good' : 'is-bad');
    $('quizNext').disabled = false; refresh();
  }
  function nextQuiz() {
    if (qi < quiz.length - 1) { qi++; drawQuiz(); return; }
    $('quizProgress').style.width = '100%'; $('quizNumber').textContent = 'SELESAI'; $('quizPrompt').textContent = 'Hasil latihan kosakata';
    $('quizWord').textContent = qCorrect + ' / ' + quiz.length; $('quizKanaHint').textContent = '';
    $('quizChoices').innerHTML = '<p class="quiz-result-copy">Progres dan XP sudah disimpan.</p>';
    $('quizFeedback').textContent = 'Pertahankan konsistensi belajar.'; $('quizFeedback').className = 'quiz-feedback';
    $('quizNext').textContent = 'Ulangi quiz'; $('quizNext').onclick = () => { $('quizNext').onclick = null; buildQuiz(); }; $('quizNext').disabled = false;
  }

  /* ---- pasang ---- */
  $('startFlash').addEventListener('click', () => { const items = pool(); $('reviewMessage').textContent = ''; openFlash(shuffle(items), cat === 'Semua' ? 'Semua kategori' : cat); });
  $('startQuiz').addEventListener('click', () => { $('reviewMessage').textContent = ''; buildQuiz(); });
  $('startReview').addEventListener('click', () => {
    const due = WORDS.filter(w => progress[w.id].seen > 0 && progress[w.id].due <= today());
    if (!due.length) { $('reviewMessage').textContent = 'Belum ada kata yang perlu diulang. Pelajari kata baru terlebih dahulu.'; return; }
    $('reviewMessage').textContent = due.length + ' kata masuk sesi review.'; openFlash(shuffle(due), 'Review');
  });
  $('flashClose').addEventListener('click', () => { $('flashPanel').hidden = true; });
  $('quizClose').addEventListener('click', () => { $('quizPanel').hidden = true; });
  $('flashCard').addEventListener('click', () => { flipped = !flipped; drawFlash(); });
  $('flashPrev').addEventListener('click', () => moveFlash(-1)); $('flashNext').addEventListener('click', () => moveFlash(1));
  $('flashShuffle').addEventListener('click', () => { session = shuffle(session); idx = 0; flipped = false; drawFlash(); });
  $('flashKnown').addEventListener('click', () => markFlash(true)); $('flashAgain').addEventListener('click', () => markFlash(false));
  $('quizNext').addEventListener('click', nextQuiz);
  renderCats(); refresh();
  if (location.hash === '#kuis') $('startQuiz').click();
  if (location.hash === '#belajar') $('startFlash').click();
  if (location.hash === '#review') $('startReview').click();
})();
