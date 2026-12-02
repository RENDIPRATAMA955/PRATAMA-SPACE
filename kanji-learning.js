(() => {
  'use strict';

  const PROGRESS_KEY = 'pratama-kanji-progress-v1';
  const LEGACY_CARDS_KEY = 'pusatkita-flashcards-v1';
  const SCORE_KEY = 'pusatkita-flashcards-score-v1';
  const LEVELS = [['Pemula',0],['Penjelajah',100],['Pembelajar',250],['Menengah',500],['Mahir',800],['Master',1200]];

  // Batch awal materi N5. Bacaan dicantumkan sesuai kosakata yang umum dipakai.
  const KANJI = [
    {k:'一',meaning:'satu',on:['イチ','イツ'],kun:['ひと','ひと.つ'],strokes:1,words:[['一つ','ひとつ','satu buah'],['一日','いちにち','satu hari']]},
    {k:'二',meaning:'dua',on:['ニ'],kun:['ふた','ふた.つ'],strokes:2,words:[['二人','ふたり','dua orang'],['二月','にがつ','Februari']]},
    {k:'三',meaning:'tiga',on:['サン'],kun:['み','み.つ','みっ.つ'],strokes:3,words:[['三つ','みっつ','tiga buah'],['三月','さんがつ','Maret']]},
    {k:'四',meaning:'empat',on:['シ'],kun:['よ','よ.つ','よっ.つ','よん'],strokes:5,words:[['四つ','よっつ','empat buah'],['四月','しがつ','April']]},
    {k:'五',meaning:'lima',on:['ゴ'],kun:['いつ','いつ.つ'],strokes:4,words:[['五つ','いつつ','lima buah'],['五月','ごがつ','Mei']]},
    {k:'六',meaning:'enam',on:['ロク'],kun:['む','む.つ','むっ.つ','むい'],strokes:4,words:[['六つ','むっつ','enam buah'],['六月','ろくがつ','Juni']]},
    {k:'七',meaning:'tujuh',on:['シチ'],kun:['なな','なな.つ','なの'],strokes:2,words:[['七つ','ななつ','tujuh buah'],['七月','しちがつ','Juli']]},
    {k:'八',meaning:'delapan',on:['ハチ'],kun:['や','や.つ','やっ.つ','よう'],strokes:2,words:[['八つ','やっつ','delapan buah'],['八月','はちがつ','Agustus']]},
    {k:'九',meaning:'sembilan',on:['キュウ','ク'],kun:['ここの','ここの.つ'],strokes:2,words:[['九つ','ここのつ','sembilan buah'],['九月','くがつ','September']]},
    {k:'十',meaning:'sepuluh',on:['ジュウ','ジッ'],kun:['とお','と'],strokes:2,words:[['十','じゅう','sepuluh'],['十月','じゅうがつ','Oktober']]},
    {k:'百',meaning:'seratus',on:['ヒャク'],kun:[],strokes:6,words:[['百円','ひゃくえん','seratus yen'],['三百','さんびゃく','tiga ratus']]},
    {k:'千',meaning:'seribu',on:['セン'],kun:['ち'],strokes:3,words:[['千円','せんえん','seribu yen'],['三千','さんぜん','tiga ribu']]},
    {k:'万',meaning:'sepuluh ribu',on:['マン','バン'],kun:[],strokes:3,words:[['一万','いちまん','sepuluh ribu'],['一万円','いちまんえん','sepuluh ribu yen']]},
    {k:'円',meaning:'yen; lingkaran',on:['エン'],kun:['まる.い'],strokes:4,words:[['百円','ひゃくえん','seratus yen'],['円','えん','yen']]},
    {k:'日',meaning:'hari; matahari',on:['ニチ','ジツ'],kun:['ひ','か'],strokes:4,words:[['日本','にほん','Jepang'],['日曜日','にちようび','Minggu'],['毎日','まいにち','setiap hari']]},
    {k:'月',meaning:'bulan',on:['ゲツ','ガツ'],kun:['つき'],strokes:4,words:[['月曜日','げつようび','Senin'],['一月','いちがつ','Januari']]},
    {k:'火',meaning:'api',on:['カ'],kun:['ひ'],strokes:4,words:[['火曜日','かようび','Selasa'],['火山','かざん','gunung berapi']]},
    {k:'水',meaning:'air',on:['スイ'],kun:['みず'],strokes:4,words:[['水曜日','すいようび','Rabu'],['水','みず','air']]},
    {k:'木',meaning:'pohon; kayu',on:['モク','ボク'],kun:['き','こ'],strokes:4,words:[['木曜日','もくようび','Kamis'],['木','き','pohon']]},
    {k:'金',meaning:'emas; uang',on:['キン','コン'],kun:['かね','かな'],strokes:8,words:[['金曜日','きんようび','Jumat'],['お金','おかね','uang']]},
    {k:'土',meaning:'tanah',on:['ド','ト'],kun:['つち'],strokes:3,words:[['土曜日','どようび','Sabtu'],['土','つち','tanah']]},
    {k:'年',meaning:'tahun',on:['ネン'],kun:['とし'],strokes:6,words:[['今年','ことし','tahun ini'],['一年','いちねん','satu tahun']]},
    {k:'時',meaning:'waktu; jam',on:['ジ'],kun:['とき'],strokes:10,words:[['時間','じかん','waktu'],['三時','さんじ','pukul tiga']]},
    {k:'分',meaning:'menit; bagian',on:['ブン','フン','ブ'],kun:['わ.かる','わ.ける'],strokes:4,words:[['五分','ごふん','lima menit'],['十分','じゅっぷん','sepuluh menit']]},
    {k:'半',meaning:'setengah',on:['ハン'],kun:['なか.ば'],strokes:5,words:[['半分','はんぶん','setengah'],['三時半','さんじはん','pukul setengah empat']]},
    {k:'今',meaning:'sekarang',on:['コン','キン'],kun:['いま'],strokes:4,words:[['今日','きょう','hari ini'],['今週','こんしゅう','minggu ini']]},
    {k:'人',meaning:'orang',on:['ジン','ニン'],kun:['ひと'],strokes:2,words:[['日本人','にほんじん','orang Jepang'],['三人','さんにん','tiga orang']]},
    {k:'子',meaning:'anak',on:['シ','ス'],kun:['こ'],strokes:3,words:[['子ども','こども','anak-anak'],['女の子','おんなのこ','anak perempuan']]},
    {k:'大',meaning:'besar',on:['ダイ','タイ'],kun:['おお.きい','おお'],strokes:3,words:[['大学','だいがく','universitas'],['大きい','おおきい','besar']]},
    {k:'小',meaning:'kecil',on:['ショウ'],kun:['ちい.さい','こ','お'],strokes:3,words:[['小学校','しょうがっこう','sekolah dasar'],['小さい','ちいさい','kecil']]}
  ];

  const $ = id => document.getElementById(id);
  const readJSON = (key, fallback) => { try { const v=localStorage.getItem(key); return v===null?fallback:JSON.parse(v); } catch (_) { return fallback; } };
  const saveJSON = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (_) { return false; } };
  function syncDashboardCards(){ const cards=KANJI.map(k=>({id:'kanji-n5-'+k.k,question:k.k+' — arti dan bacaan?',answer:k.meaning,category:'JLPT N5 Kanji',mastered:!!progress[k.k]?.mastered})); const old=readJSON(LEGACY_CARDS_KEY,[]); const extras=Array.isArray(old)?old.filter(item=>item && !String(item.id||'').startsWith('kanji-n5-') && !String(item.id||'').startsWith('n5-')):[]; saveJSON(LEGACY_CARDS_KEY,cards.concat(extras)); }
  const today = () => new Date().toISOString().slice(0,10);
  const safe = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let progress = readJSON(PROGRESS_KEY, {});
  let score = readJSON(SCORE_KEY, {points:0});
  let session = [];
  let sessionIndex = 0;
  let flipped = false;
  let quiz = [];
  let quizIndex = 0;
  let quizCorrect = 0;
  let quizLocked = false;
  let quizSize = 10;
  let selectedFilter = 'all';

  KANJI.forEach(item => { if (!progress[item.k]) progress[item.k] = {seen:0,correct:0,wrong:0,mastered:false,due:'9999-12-31',lastStudied:null}; });
  saveJSON(PROGRESS_KEY, progress);
  syncDashboardCards();

  function masteredCount(){ return KANJI.filter(k=>progress[k.k].mastered).length; }
  function renderStats(){
    const mastered=masteredCount(), studied=KANJI.filter(k=>progress[k.k].seen>0).length;
    $('statTotal').textContent=KANJI.length;
    $('statStudied').textContent=studied;
    $('statMastered').textContent=mastered;
    $('statReview').textContent=KANJI.filter(k=>!progress[k.k].mastered && progress[k.k].due<=today() && progress[k.k].seen>0).length;
    $('mainProgress').style.width=(mastered/KANJI.length*100)+'%';
    $('mainProgressText').textContent=Math.round(mastered/KANJI.length*100)+'% dikuasai';
    $('xpValue').textContent=Number(score.points)||0;
    const points=Number(score.points)||0;
    let level=LEVELS[0]; LEVELS.forEach(l=>{if(points>=l[1])level=l;});
    $('levelValue').textContent=level[0];
  }

  function renderLibrary(){
    const query=$('kanjiSearch').value.trim().toLowerCase();
    const list=KANJI.filter(k=>(selectedFilter==='all'||(selectedFilter==='mastered'?progress[k.k].mastered:selectedFilter==='new'?progress[k.k].seen===0:selectedFilter==='review'?progress[k.k].due<=today()&&!progress[k.k].mastered:true)) && (!query || (k.k+k.meaning+k.on.join(' ')+k.kun.join(' ')+k.words.map(w=>w.join(' ')).join(' ')).toLowerCase().includes(query)));
    $('kanjiGrid').innerHTML=list.map(k=>'<button class="kanji-tile" type="button" data-kanji="'+k.k+'"><span class="kanji-tile-char">'+k.k+'</span><span class="kanji-tile-meaning">'+safe(k.meaning)+'</span><span class="kanji-tile-status">'+(progress[k.k].mastered?'Dikuasai':progress[k.k].seen?'Dipelajari':'Belum dipelajari')+'</span></button>').join('');
    $('libraryCount').textContent=list.length+' Kanji';
    $('libraryEmpty').hidden=list.length>0;
  }

  function openDetail(character){
    const k=KANJI.find(x=>x.k===character); if(!k)return;
    progress[k.k].seen++;
    progress[k.k].lastStudied=today();
    saveJSON(PROGRESS_KEY,progress);
    $('detailCharacter').textContent=k.k;
    $('detailMeaning').textContent=k.meaning;
    $('detailOnyomi').textContent=k.on.length?k.on.join(' ・ '):'—';
    $('detailKunyomi').textContent=k.kun.length?k.kun.join(' ・ '):'—';
    $('detailStrokes').textContent=k.strokes+' goresan';
    $('detailWords').innerHTML=k.words.map(w=>'<div class="word-row"><strong>'+safe(w[0])+'</strong><span>'+safe(w[1])+'</span><small>'+safe(w[2])+'</small></div>').join('');
    $('detailModal').hidden=false;
    renderStats(); renderLibrary();
  }
  function closeDetail(){ $('detailModal').hidden=true; }

  function beginFlashcards(items){
    session=(items||KANJI).slice(); if(!session.length)return;
    sessionIndex=0;flipped=false;
    $('flashcardPanel').hidden=false;
    $('quizPanel').hidden=true;
    $('flashcardPanel').scrollIntoView({behavior:'smooth',block:'start'});
    drawFlashcard();
  }
  function drawFlashcard(){
    const k=session[sessionIndex]; if(!k)return;
    $('flashIndex').textContent=(sessionIndex+1)+' / '+session.length;
    $('flashProgress').style.width=((sessionIndex+1)/session.length*100)+'%';
    $('flashCharacter').textContent=flipped?k.meaning:k.k;
    $('flashLabel').textContent=flipped?'ARTI KANJI':'KANJI';
    $('flashHint').textContent=flipped?'Ketuk kartu untuk kembali':'Ketuk kartu untuk melihat arti dan bacaan';
    $('flashReadings').hidden=!flipped;
    $('flashOnyomi').textContent=k.on.length?'Onyomi: '+k.on.join(' ・ '):'Onyomi: —';
    $('flashKunyomi').textContent=k.kun.length?'Kunyomi: '+k.kun.join(' ・ '):'Kunyomi: —';
    $('flashExamples').textContent=k.words.slice(0,2).map(w=>w[0]+' ('+w[1]+')').join(' · ');
  }
  function moveFlash(step){
    if(!session.length)return;
    sessionIndex=(sessionIndex+step+session.length)%session.length;flipped=false;drawFlashcard();
  }
  function markFlash(mastered){
    const k=session[sessionIndex],p=progress[k.k];
    p.seen++;p.lastStudied=today();
    if(mastered){p.correct++;p.mastered=p.correct>=2;p.due=new Date(Date.now()+3*86400000).toISOString().slice(0,10);}
    else{p.wrong++;p.mastered=false;p.due=today();}
    saveJSON(PROGRESS_KEY,progress);syncDashboardCards();
    renderStats();renderLibrary();
    if(sessionIndex<session.length-1)moveFlash(1);else{$('flashMessage').textContent='Sesi selesai. Status hafalan sudah disimpan.';}
  }

  function buildQuiz(){
    const pool=KANJI.slice().sort(()=>Math.random()-.5);
    quiz=pool.slice(0,Math.min(quizSize,pool.length)).map(k=>{
      const modes=['meaning']; if(k.on.length)modes.push('onyomi'); if(k.kun.length)modes.push('kunyomi');
      const type=modes[Math.floor(Math.random()*modes.length)];
      const readings=type==='onyomi'?k.on:type==='kunyomi'?k.kun:[];
      const correct=type==='meaning'?k.meaning:readings[Math.floor(Math.random()*readings.length)];
      const distractors=KANJI.filter(x=>x.k!==k.k).sort(()=>Math.random()-.5).map(x=>type==='meaning'?x.meaning:(type==='onyomi'?x.on[0]:x.kun[0])).filter(Boolean).slice(0,3);
      const choices=[...new Set([correct,...distractors])].sort(()=>Math.random()-.5);
      return {kanji:k,type,correct,choices};
    });
    quizIndex=0;quizCorrect=0;quizLocked=false;
    $('quizPanel').hidden=false;$('flashcardPanel').hidden=true;
    $('quizPanel').scrollIntoView({behavior:'smooth',block:'start'});
    drawQuiz();
  }
  function drawQuiz(){
    const q=quiz[quizIndex];if(!q)return;
    $('quizNumber').textContent='SOAL '+(quizIndex+1)+' / '+quiz.length;
    $('quizPrompt').textContent=q.type==='meaning'?'Apa arti Kanji ini?':q.type==='onyomi'?'Pilih bacaan Onyomi (音読み).':'Pilih bacaan Kunyomi (訓読み).';
    $('quizKanji').textContent=q.kanji.k;
    $('quizChoices').innerHTML=q.choices.map((v,i)=>'<button class="quiz-choice" type="button" data-choice="'+safe(v)+'"><b>'+String.fromCharCode(65+i)+'</b><span>'+safe(v)+'</span></button>').join('');
    $('quizFeedback').textContent='';
    $('quizNext').disabled=true;
    $('quizProgress').style.width=(quizIndex/quiz.length*100)+'%';
    quizLocked=false;
  }
  function answerQuiz(button){
    if(quizLocked)return;quizLocked=true;
    const q=quiz[quizIndex],chosen=button.dataset.choice,correct=chosen===q.correct;
    $('quizChoices').querySelectorAll('button').forEach(b=>{b.disabled=true;if(b.dataset.choice===q.correct)b.classList.add('is-correct');else if(b===button)b.classList.add('is-wrong');});
    const p=progress[q.kanji.k];p.seen++;p.lastStudied=today();
    if(correct){quizCorrect++;p.correct++;score.points=(Number(score.points)||0)+10;p.due=new Date(Date.now()+3*86400000).toISOString().slice(0,10);p.mastered=p.correct>=2;$('quizFeedback').textContent='Benar! +10 XP';$('quizFeedback').className='quiz-feedback is-good';}
    else{p.wrong++;p.mastered=false;p.due=today();$('quizFeedback').textContent='Belum tepat. Jawaban: '+q.correct;$('quizFeedback').className='quiz-feedback is-bad';}
    saveJSON(PROGRESS_KEY,progress);syncDashboardCards();saveJSON(SCORE_KEY,score);
    $('quizNext').disabled=false;
    renderStats();renderLibrary();
  }
  function nextQuiz(){
    if(quizIndex<quiz.length-1){quizIndex++;drawQuiz();return;}
    $('quizNumber').textContent='SELESAI';
    $('quizPrompt').textContent='Hasil latihan Kanji';
    $('quizKanji').textContent=quizCorrect+' / '+quiz.length;
    $('quizChoices').innerHTML='<p class="quiz-result-copy">Jawaban benar. Progres dan XP sudah disimpan.</p>';
    $('quizFeedback').textContent='Pertahankan konsistensi belajar.';
    $('quizNext').textContent='Ulangi quiz';$('quizNext').disabled=false;
    $('quizNext').onclick=()=>{ $('quizNext').onclick=null;$('quizNext').textContent='Soal berikutnya';buildQuiz(); };
  }

  function startReview(){
    const due=KANJI.filter(k=>progress[k.k].seen>0 && !progress[k.k].mastered && progress[k.k].due<=today());
    const items=due;
    if(!items.length){$('reviewMessage').textContent='Belum ada Kanji yang perlu diulang. Pelajari materi baru terlebih dahulu.';return;}
    $('reviewMessage').textContent=items.length+' Kanji masuk sesi review.';
    beginFlashcards(items);
  }

  function renderHistory(){
    const learned=KANJI.filter(k=>progress[k.k].lastStudied===today()).length;
    const correct=KANJI.reduce((n,k)=>n+progress[k.k].correct,0);
    const wrong=KANJI.reduce((n,k)=>n+progress[k.k].wrong,0);
    $('todayLearned').textContent=learned;
    $('totalCorrect').textContent=correct;
    $('totalWrong').textContent=wrong;
    $('accuracyValue').textContent=(correct+wrong?Math.round(correct/(correct+wrong)*100):0)+'%';
    $('reviewList').innerHTML=KANJI.filter(k=>progress[k.k].wrong>0&&!progress[k.k].mastered).slice(0,8).map(k=>'<div class="review-row"><strong>'+k.k+'</strong><span>'+safe(k.meaning)+'</span><small>'+progress[k.k].wrong+' kali salah</small></div>').join('')||'<p class="muted">Belum ada catatan pengulangan.</p>';
  }

  $('kanjiGrid').addEventListener('click',e=>{const b=e.target.closest('[data-kanji]');if(b)openDetail(b.dataset.kanji);});
  $('closeDetail').addEventListener('click',closeDetail);
  $('detailModal').addEventListener('click',e=>{if(e.target===$('detailModal'))closeDetail();});
  $('kanjiSearch').addEventListener('input',renderLibrary);
  $('kanjiFilter').addEventListener('change',e=>{selectedFilter=e.target.value;renderLibrary();});
  $('startFlashcards').addEventListener('click',()=>beginFlashcards());
  $('startQuiz').addEventListener('click',buildQuiz);
  $('startReview').addEventListener('click',startReview);
  $('flashCard').addEventListener('click',()=>{flipped=!flipped;drawFlashcard();});
  $('flashPrev').addEventListener('click',()=>moveFlash(-1));
  $('flashNext').addEventListener('click',()=>moveFlash(1));
  $('flashShuffle').addEventListener('click',()=>{session.sort(()=>Math.random()-.5);sessionIndex=0;flipped=false;drawFlashcard();});
  $('flashKnown').addEventListener('click',()=>markFlash(true));
  $('flashAgain').addEventListener('click',()=>markFlash(false));
  $('flashClose').addEventListener('click',()=>{$('flashcardPanel').hidden=true;});
  $('quizChoices').addEventListener('click',e=>{const b=e.target.closest('.quiz-choice');if(b)answerQuiz(b);});
  $('quizNext').addEventListener('click',nextQuiz);
  $('quizClose').addEventListener('click',()=>{$('quizPanel').hidden=true;});
  $('quizSize').addEventListener('change',e=>{quizSize=Number(e.target.value)||10;});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeDetail();$('flashcardPanel').hidden=true;$('quizPanel').hidden=true;}});
  $('year').textContent=new Date().getFullYear();
  renderStats();renderLibrary();renderHistory();
  if(location.hash==='#kuis')buildQuiz();
  if(location.hash==='#belajar')beginFlashcards();
})();