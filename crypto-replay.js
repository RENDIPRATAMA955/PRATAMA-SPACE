/* Market Bar Replay — Binance Spot + OANDA historical candles. No live orders. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const els = {
    market: $('marketSelect'), symbol: $('symbolSelect'), interval: $('intervalSelect'), date: $('startDate'),
    load: $('loadData'), play: $('playPause'), back: $('stepBack'), next: $('stepForward'),
    speed: $('speedSelect'), range: $('replayRange'), chart: $('replayChart'),
    status: $('dataStatus'), message: $('replayMessage'), symbolLabel: $('chartSymbol'),
    intervalLabel: $('chartInterval'), price: $('currentPrice'), count: $('candleCount'),
    time: $('candleTime'), statPrice: $('statPrice'), progress: $('progressLabel'),
    provider: $('dataProvider'), providerNote: $('dataProviderNote')
  };
  if (!els.chart || !window.LightweightCharts) {
    if (els.message) els.message.textContent = 'Chart tidak dapat dimuat. Periksa koneksi internet lalu muat ulang halaman.';
    return;
  }

  const markets = {
    crypto: [
      {value:'BTCUSDT',label:'BTC/USDT'},
      {value:'ETHUSDT',label:'ETH/USDT'}
    ],
    forex: [
      {value:'USD_JPY',label:'USD/JPY'},
      {value:'EUR_USD',label:'EUR/USD'},
      {value:'GBP_USD',label:'GBP/USD'},
      {value:'AUD_USD',label:'AUD/USD'},
      {value:'USD_CAD',label:'USD/CAD'},
      {value:'XAU_USD',label:'XAU/USD · Gold'},
      {value:'JPY_IDR',label:'JPY/IDR · jika tersedia di akun'},
      {value:'USD_IDR',label:'USD/IDR · jika tersedia di akun'}
    ]
  };
  const intervals = {'1m':'1 menit','5m':'5 menit','15m':'15 menit','30m':'30 menit','1h':'1 jam','4h':'4 jam','1d':'1 hari'};
  const oandaGranularity = {'1m':'M1','5m':'M5','15m':'M15','30m':'M30','1h':'H1','4h':'H4','1d':'D'};
  const now = new Date();
  now.setDate(now.getDate() - 7);
  els.date.value = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0,10);

  let candles = [], cursor = -1, timer = null, chart, series;
  const fmt = (n) => Number(n).toLocaleString('en-US',{maximumFractionDigits:8});
  const activeMarket = () => els.market.value;
  const activeSymbol = () => markets[activeMarket()].find(x=>x.value===els.symbol.value);
  const setStatus = (text, ready=false) => {
    const node=els.status.querySelector('.status-copy');
    if(node) node.textContent=text; else els.status.lastChild.textContent=' '+text;
    els.status.classList.toggle('is-ready',ready);
  };
  const stop = () => { if(timer){clearInterval(timer);timer=null;} els.play.textContent='▶ Putar'; };
  const resetOptions = () => {
    const list=markets[activeMarket()];
    els.symbol.replaceChildren(...list.map(item=>{const o=document.createElement('option');o.value=item.value;o.textContent=item.label;return o;}));
    els.provider.textContent=activeMarket()==='crypto'?'Binance Spot':'OANDA';
    els.providerNote.textContent=activeMarket()==='crypto'?'Data publik · OHLCV':'Mid-price · OHLC';
    const item=activeSymbol();
    els.symbolLabel.textContent=item?item.label:'—';
    els.message.textContent=activeMarket()==='crypto'
      ? 'Pilih pair crypto dan tanggal, lalu muat candle.'
      : 'Forex menggunakan OANDA. Proxy server dan token OANDA harus dikonfigurasi terlebih dahulu.';
    if(activeMarket()==='forex' && !window.FOREX_API_BASE) {
      els.message.textContent='Forex dipilih. Konfigurasikan URL OANDA proxy pada forex-api-config.js setelah Worker dipasang.';
    }
  };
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
  const step = () => {
    if(cursor < candles.length-1){cursor++;render();}
    else {stop();els.message.textContent='Replay selesai. Pilih tanggal atau timeframe lain untuk sesi baru.';}
  };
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
  const loadCrypto = async (symbol,interval,start) => {
    const url=new URL('https://api.binance.com/api/v3/klines');
    url.search=new URLSearchParams({symbol,interval,startTime:String(start),limit:'1000'}).toString();
    const response=await fetch(url.toString(),{headers:{'Accept':'application/json'}});
    if(!response.ok) throw new Error('Binance merespons HTTP '+response.status+'.');
    const rows=await response.json();
    if(!Array.isArray(rows)||!rows.length) throw new Error('Tidak ada candle crypto pada tanggal tersebut.');
    return rows.map(r=>({time:Math.floor(r[0]/1000),open:Number(r[1]),high:Number(r[2]),low:Number(r[3]),close:Number(r[4])}));
  };
  const loadForex = async (symbol,interval,start) => {
    const base=String(window.FOREX_API_BASE||'').replace(/\/$/,'');
    if(!base) throw new Error('OANDA belum terhubung. Isi FOREX_API_BASE pada forex-api-config.js setelah memasang OANDA Worker. Jangan masukkan token ke file JavaScript.');
    const url=new URL(base+'/candles');
    url.search=new URLSearchParams({instrument:symbol,granularity:oandaGranularity[interval],from:new Date(start).toISOString(),count:'1000'}).toString();
    const response=await fetch(url.toString(),{headers:{'Accept':'application/json'}});
    const payload=await response.json().catch(()=>({}));
    if(!response.ok) throw new Error(payload.error||'OANDA proxy merespons HTTP '+response.status+'.');
    const rows=payload.candles||[];
    if(!Array.isArray(rows)||!rows.length) throw new Error('OANDA tidak mengembalikan candle. Periksa instrumen dan izin akun.');
    return rows.filter(c=>c.complete!==false && c.mid).map(c=>({
      time:Math.floor(new Date(c.time).getTime()/1000),
      open:Number(c.mid.o),high:Number(c.mid.h),low:Number(c.mid.l),close:Number(c.mid.c)
    })).filter(c=>Number.isFinite(c.time)&&Number.isFinite(c.open)&&Number.isFinite(c.high)&&Number.isFinite(c.low)&&Number.isFinite(c.close));
  };
  const load = async () => {
    stop();candles=[];cursor=-1;series.setData([]);render();
    const market=activeMarket(),symbol=els.symbol.value,interval=els.interval.value;
    const start=new Date(els.date.value+'T00:00:00+09:00').getTime();
    if(!els.date.value||!Number.isFinite(start)){els.message.textContent='Pilih tanggal mulai yang valid.';return;}
    if(start>Date.now()){els.message.textContent='Tanggal mulai tidak boleh di masa depan.';return;}
    els.load.disabled=true;setStatus('Mengambil data…');els.message.textContent='Mengambil candle historis dari '+(market==='crypto'?'Binance':'OANDA')+'…';
    const item=activeSymbol();
    els.symbolLabel.textContent=item?item.label:symbol;
    els.intervalLabel.textContent=intervals[interval];
    try{
      candles=market==='crypto'?await loadCrypto(symbol,interval,start):await loadForex(symbol,interval,start);
      if(!candles.length) throw new Error('Tidak ada candle lengkap untuk instrumen tersebut.');
      candles.sort((a,b)=>a.time-b.time);
      cursor=0;els.range.min='0';els.range.max=String(candles.length-1);els.range.value='0';
      render();setStatus('Data siap',true);
      els.message.textContent='Berhasil memuat '+candles.length+' candle dari '+(market==='crypto'?'Binance Spot':'OANDA')+'. Putar untuk mulai.';
    }catch(error){candles=[];cursor=-1;render();setStatus('Gagal memuat');els.message.textContent=error.message+' Periksa konfigurasi lalu coba lagi.';}
    finally{els.load.disabled=false;}
  };
  initChart();
  els.market.addEventListener('change',resetOptions);
  els.symbol.addEventListener('change',()=>{const item=activeSymbol();els.symbolLabel.textContent=item?item.label:'—';});
  els.load.addEventListener('click',load);
  els.play.addEventListener('click',play);
  els.back.addEventListener('click',()=>{stop();if(cursor>0){cursor--;render();}});
  els.next.addEventListener('click',()=>{stop();step();});
  els.range.addEventListener('input',()=>{stop();cursor=Number(els.range.value);render();});
  els.speed.addEventListener('change',()=>{if(timer){stop();play();}});
  window.addEventListener('beforeunload',stop);
  resetOptions();
  load();
})();
