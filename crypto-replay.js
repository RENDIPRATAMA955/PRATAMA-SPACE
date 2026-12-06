/* Crypto Bar Replay — Binance Spot historical candles. No real orders. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const els = {
    symbol: $('symbolSelect'), interval: $('intervalSelect'), date: $('startDate'),
    load: $('loadData'), play: $('playPause'), back: $('stepBack'), next: $('stepForward'),
    speed: $('speedSelect'), range: $('replayRange'), chart: $('replayChart'),
    status: $('dataStatus'), message: $('replayMessage'), symbolLabel: $('chartSymbol'),
    intervalLabel: $('chartInterval'), price: $('currentPrice'), count: $('candleCount'),
    time: $('candleTime'), statPrice: $('statPrice'), progress: $('progressLabel')
  };
  if (!els.chart || !window.LightweightCharts) {
    if (els.message) els.message.textContent = 'Chart tidak dapat dimuat. Periksa koneksi internet lalu muat ulang halaman.';
    return;
  }
  const now = new Date();
  now.setDate(now.getDate() - 7);
  els.date.value = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0,10);
  let candles = [], cursor = -1, timer = null, chart, series;
  const intervals = {'1m':'1 menit','5m':'5 menit','15m':'15 menit','30m':'30 menit','1h':'1 jam','4h':'4 jam','1d':'1 hari'};
  const fmt = (n) => Number(n).toLocaleString('en-US',{maximumFractionDigits:8});
  const setStatus = (text, ready=false) => { els.status.lastChild.textContent = ' ' + text; els.status.classList.toggle('is-ready',ready); };
  const stop = () => { if(timer){clearInterval(timer);timer=null;} els.play.textContent='▶ Putar'; };
  const render = () => {
    const visible = candles.slice(0, cursor + 1);
    series.setData(visible);
    const c = candles[cursor];
    if (!c) {
      els.price.textContent='—'; els.statPrice.textContent='—'; els.count.textContent='0 / '+candles.length;
      els.time.textContent='—'; els.progress.textContent='Belum ada candle'; return;
    }
    els.price.textContent=fmt(c.close); els.statPrice.textContent=fmt(c.close);
    els.count.textContent=(cursor+1)+' / '+candles.length;
    els.time.textContent=new Date(c.time*1000).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Tokyo'})+' JST';
    els.progress.textContent='Candle '+(cursor+1)+' dari '+candles.length;
    els.range.value=String(cursor);
    chart.timeScale().fitContent();
  };
  const step = () => { if(cursor < candles.length-1){cursor++;render();} else {stop();els.message.textContent='Replay selesai. Pilih tanggal atau timeframe lain untuk sesi baru.';} };
  const play = () => {
    if(!candles.length){els.message.textContent='Muat data candle terlebih dahulu.';return;}
    if(timer){stop();return;}
    if(cursor>=candles.length-1) cursor=-1;
    els.play.textContent='Ⅱ Jeda';
    timer=setInterval(step,Number(els.speed.value));
  };
  const initChart = () => {
    chart=LightweightCharts.createChart(els.chart,{
      width:els.chart.clientWidth,height:els.chart.clientHeight,
      layout:{background:{type:'solid',color:'#0b1426'},textColor:'#9fb2ce'},
      grid:{vertLines:{color:'rgba(150,180,220,.07)'},horzLines:{color:'rgba(150,180,220,.07)'}},
      rightPriceScale:{borderColor:'rgba(150,180,220,.2)'},
      timeScale:{borderColor:'rgba(150,180,220,.2)',timeVisible:true,secondsVisible:false},
      crosshair:{mode:LightweightCharts.CrosshairMode.Normal}
    });
    series=chart.addCandlestickSeries({
      upColor:'#26c99a',downColor:'#ef647d',borderUpColor:'#26c99a',borderDownColor:'#ef647d',
      wickUpColor:'#26c99a',wickDownColor:'#ef647d'
    });
    new ResizeObserver(()=>chart.applyOptions({width:els.chart.clientWidth,height:els.chart.clientHeight})).observe(els.chart);
  };
  const load = async () => {
    stop(); candles=[];cursor=-1;series.setData([]);render();
    const symbol=els.symbol.value, interval=els.interval.value;
    const start=new Date(els.date.value+'T00:00:00+09:00').getTime();
    if(!els.date.value || !Number.isFinite(start)){els.message.textContent='Pilih tanggal mulai yang valid.';return;}
    if(start>Date.now()){els.message.textContent='Tanggal mulai tidak boleh di masa depan.';return;}
    els.load.disabled=true;setStatus('Mengambil data…');els.message.textContent='Menghubungi Binance dan mengambil candle historis…';
    els.symbolLabel.textContent=symbol.replace('USDT','/USDT');els.intervalLabel.textContent=intervals[interval];
    try{
      const url=new URL('https://api.binance.com/api/v3/klines');
      url.search=new URLSearchParams({symbol,interval,startTime:String(start),limit:'1000'}).toString();
      const response=await fetch(url.toString(),{headers:{'Accept':'application/json'}});
      if(!response.ok) throw new Error('Binance merespons HTTP '+response.status+'.');
      const rows=await response.json();
      if(!Array.isArray(rows)||!rows.length) throw new Error('Tidak ada candle untuk tanggal dan pair tersebut.');
      candles=rows.map(r=>({time:Math.floor(r[0]/1000),open:Number(r[1]),high:Number(r[2]),low:Number(r[3]),close:Number(r[4])}));
      cursor=0;els.range.min='0';els.range.max=String(candles.length-1);els.range.value='0';
      render();setStatus('Data siap',true);
      els.message.textContent='Berhasil memuat '+candles.length+' candle. Putar untuk mulai; candle setelah posisi aktif belum ditampilkan.';
    }catch(error){setStatus('Gagal memuat');els.message.textContent=error.message+' Coba lagi beberapa saat.';}
    finally{els.load.disabled=false;}
  };
  initChart();
  els.load.addEventListener('click',load);
  els.play.addEventListener('click',play);
  els.back.addEventListener('click',()=>{stop();if(cursor>0){cursor--;render();}});
  els.next.addEventListener('click',()=>{stop();step();});
  els.range.addEventListener('input',()=>{stop();cursor=Number(els.range.value);render();});
  els.speed.addEventListener('change',()=>{if(timer){stop();play();}});
  els.symbol.addEventListener('change',()=>{els.symbolLabel.textContent=els.symbol.value.replace('USDT','/USDT');});
  window.addEventListener('beforeunload',stop);
  load();
})();
