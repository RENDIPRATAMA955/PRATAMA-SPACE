/* PRATAMA SPACE — local preferences and settings interactions. */
(() => {
  'use strict';
  const KEY = 'pratama-settings-v1';
  const defaults = { theme:'dark', accent:'blue', fontSize:'normal', reduceMotion:false, sound:false, soundVolume:35, ambientEnabled:false, ambient:'zen', ambientVolume:20, dailyGoal:20, jlpt:'N5', language:'id' };
  const $ = id => document.getElementById(id);
  const read = () => { try { return { ...defaults, ...(JSON.parse(localStorage.getItem(KEY) || '{}') || {}) }; } catch (e) { return { ...defaults }; } };
  let prefs = read();
  const save = (message) => {
    try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) { feedback('Penyimpanan perangkat tidak tersedia.'); return; }
    apply();
    window.dispatchEvent(new CustomEvent('pratama-language-change',{detail:{language:prefs.language}}));
    window.dispatchEvent(new CustomEvent('pratama-settings-change',{detail:{...prefs}}));
    if (message) feedback(message);
  };
  const feedback = message => { const node=$('settingsFeedback'); if(node) node.textContent=message; };
  const apply = () => {
    const root=document.documentElement;
    const systemLight=window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    root.dataset.appTheme=prefs.theme==='system'?(systemLight?'light':'dark'):prefs.theme;
    root.dataset.appAccent=prefs.accent;
    root.dataset.appFont=prefs.fontSize;
    root.classList.toggle('app-reduce-motion',!!prefs.reduceMotion);
  };
  apply();
  document.querySelectorAll('[data-settings-toggle]').forEach(button => {
    button.addEventListener('click', () => {
      const key=button.dataset.settingsToggle, panel=$('settings-'+key);
      const open=button.getAttribute('aria-expanded')!=='true';
      document.querySelectorAll('[data-settings-toggle]').forEach(other=>{
        other.setAttribute('aria-expanded','false');
        const otherPanel=$('settings-'+other.dataset.settingsToggle);
        if(otherPanel) otherPanel.hidden=true;
      });
      button.setAttribute('aria-expanded',String(open));
      if(panel) panel.hidden=!open;
    });
  });
  const bind=(id,field,convert=value=>value)=>{const el=$(id);if(!el)return;el.value=String(prefs[field]);el.addEventListener('change',()=>{prefs[field]=convert(el.value);save('Pengaturan tampilan berhasil disimpan.');});};
  bind('settingTheme','theme');
  bind('settingAccent','accent');
  bind('settingFont','fontSize');
  bind('settingGoal','dailyGoal',Number);
  bind('settingJlpt','jlpt');
  bind('settingLanguage','language');
  const motion=$('settingMotion');if(motion){motion.checked=!!prefs.reduceMotion;motion.addEventListener('change',()=>{prefs.reduceMotion=motion.checked;save('Preferensi animasi disimpan.');});}
  const sound=$('settingSound');if(sound){sound.checked=!!prefs.sound;sound.addEventListener('change',()=>{prefs.sound=sound.checked;save(prefs.sound?'Efek suara aktif. Coba tombol preview.':'Efek suara dinonaktifkan.');});}
  const soundVolume=$('settingSoundVolume'),soundVolumeValue=$('settingSoundVolumeValue');
  if(soundVolume){soundVolume.value=String(prefs.soundVolume);if(soundVolumeValue)soundVolumeValue.textContent=prefs.soundVolume+'%';soundVolume.addEventListener('input',()=>{prefs.soundVolume=Number(soundVolume.value);if(soundVolumeValue)soundVolumeValue.textContent=prefs.soundVolume+'%';save('Volume efek suara diperbarui.');});}
  $('settingSoundPreview')?.addEventListener('click',()=>{if(!prefs.sound){feedback('Aktifkan Efek suara terlebih dahulu.');return;}window.PratamaSound?.unlock().then(()=>window.PratamaSound?.preview('tap'));});
  $('settingSuccessPreview')?.addEventListener('click',()=>{if(!prefs.sound){feedback('Aktifkan Efek suara terlebih dahulu.');return;}window.PratamaSound?.unlock().then(()=>window.PratamaSound?.preview('achievement'));});
  const ambient=$('settingAmbient'),ambientType=$('settingAmbientType'),ambientVolume=$('settingAmbientVolume'),ambientVolumeValue=$('settingAmbientVolumeValue');
  if(ambient){ambient.checked=!!prefs.ambientEnabled;ambient.addEventListener('change',async()=>{prefs.ambientEnabled=ambient.checked;await window.PratamaSound?.unlock();if(prefs.ambientEnabled)window.PratamaSound?.setAmbient(prefs.ambient,prefs.ambientVolume);else window.PratamaSound?.stopAmbient();save(prefs.ambientEnabled?'Suasana ambient diaktifkan.':'Suasana ambient dimatikan.');});}
  if(ambientType){ambientType.value=prefs.ambient;ambientType.addEventListener('change',async()=>{prefs.ambient=ambientType.value;if(prefs.ambientEnabled){await window.PratamaSound?.unlock();window.PratamaSound?.setAmbient(prefs.ambient,prefs.ambientVolume);}save('Tema ambient diperbarui.');});}
  if(ambientVolume){ambientVolume.value=String(prefs.ambientVolume);if(ambientVolumeValue)ambientVolumeValue.textContent=prefs.ambientVolume+'%';ambientVolume.addEventListener('input',()=>{prefs.ambientVolume=Number(ambientVolume.value);if(ambientVolumeValue)ambientVolumeValue.textContent=prefs.ambientVolume+'%';if(prefs.ambientEnabled)window.PratamaSound?.setAmbient(prefs.ambient,prefs.ambientVolume);save('Volume ambient diperbarui.');});}
  const notifyStatus=$('settingsNotificationStatus'), notifyButton=$('settingsEnableNotifications');
  const refreshNotification=()=>{
    if(!notifyStatus)return;
    if(!('Notification' in window)){notifyStatus.textContent='Browser ini tidak mendukung notifikasi.';if(notifyButton)notifyButton.disabled=true;return;}
    const state=Notification.permission;
    notifyStatus.textContent=state==='granted'?'Izin notifikasi sudah aktif.':state==='denied'?'Izin ditolak. Ubah melalui pengaturan situs di browser.':'Izin notifikasi belum diberikan.';
    if(notifyButton){notifyButton.disabled=state!=='default';notifyButton.textContent=state==='granted'?'Notifikasi sudah aktif':state==='denied'?'Izin diblokir browser':'Aktifkan izin notifikasi';}
  };
  if(notifyButton)notifyButton.addEventListener('click',async()=>{
    if(!('Notification' in window)){refreshNotification();return;}
    try{await Notification.requestPermission();refreshNotification();feedback('Status izin notifikasi diperbarui.');}
    catch(e){feedback('Browser tidak mengizinkan permintaan notifikasi.');}
  });
  refreshNotification();
  const exportButton=$('settingsExport');
  if(exportButton)exportButton.addEventListener('click',()=>{
    const data={application:'PRATAMA SPACE',exportedAt:new Date().toISOString(),preferences:prefs};
    const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='pratama-space-preferences.json';a.click();URL.revokeObjectURL(url);feedback('File preferensi berhasil disiapkan.');
  });
  const resetButton=$('settingsReset');
  if(resetButton)resetButton.addEventListener('click',()=>{
    if(!window.confirm('Kembalikan semua pengaturan aplikasi ke kondisi awal?'))return;
    prefs={...defaults};save('Pengaturan dikembalikan ke kondisi awal.');
    bindValues();
  });
  function bindValues(){
    [['settingTheme','theme'],['settingAccent','accent'],['settingFont','fontSize'],['settingGoal','dailyGoal'],['settingJlpt','jlpt'],['settingLanguage','language']].forEach(([id,field])=>{if($(id))$(id).value=String(prefs[field]);});
    if(motion)motion.checked=!!prefs.reduceMotion;
    if(sound)sound.checked=!!prefs.sound;
    if(soundVolume){soundVolume.value=String(prefs.soundVolume);if(soundVolumeValue)soundVolumeValue.textContent=prefs.soundVolume+'%';}
    if(ambient)ambient.checked=!!prefs.ambientEnabled;if(ambientType)ambientType.value=prefs.ambient;if(ambientVolume){ambientVolume.value=String(prefs.ambientVolume);if(ambientVolumeValue)ambientVolumeValue.textContent=prefs.ambientVolume+'%';}
  }
  window.addEventListener('storage',event=>{if(event.key===KEY){prefs=read();apply();bindValues();window.dispatchEvent(new CustomEvent('pratama-settings-change',{detail:{...prefs}}));}});
})();
