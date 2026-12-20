
/* ---- الصوت: نغمة قصيرة داخل الصفحة (WebAudio) ---- */
(function(){
  var on = true, ctx = null;
  var b = document.getElementById('snd');
  if(!b) return;
  b.addEventListener('click', function(){ on = !on; b.style.opacity = on ? 1 : .4; b.title = on ? 'الصوت: مفتوح' : 'الصوت: مقفول'; });
  window.akBeep = function(freq, dur, type){
    if(!on) return;
    try{
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'sine'; o.frequency.value = freq || 520;
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (dur || 0.12));
      o.connect(g); g.connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + (dur || 0.12) + 0.02);
    }catch(e){}
  };
  window.akSoundOn = function(){ return on; };
})();

/* ===== AK-L3 — ورشة المنحدرات ===== */
(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var f2 = function(x){ return '\u2066' + (Math.round(x*100)/100).toFixed(2).replace(/\.00$/,'') + '\u2069'; };

  var RAILS = {
    cubic: { name:'تلة',  f:function(x){ return x*x*x/9 - x; }, df:function(x){ return x*x/3 - 1; },
             txt:'f(x) = x³/9 − x', dtxt:'f′(x) = x²/3 − 1', lo:-20, hi:20 },
    parab: { name:'قبة',  f:function(x){ return x*x/4 - 2; }, df:function(x){ return x/2; },
             txt:'f(x) = x²/4 − 2', dtxt:'f′(x) = x/2', lo:-3, hi:8 },
    sine:  { name:'موجة', f:function(x){ return 2*Math.sin(x/1.5); }, df:function(x){ return (2/1.5)*Math.cos(x/1.5); },
             txt:'f(x) = 2 sin(x / 1.5)', dtxt:'f′(x) = (2/1.5) cos(x / 1.5)', lo:-3, hi:3 }
  };

  var S = { rail:'cubic', x:-2.4, L:60, W:40, bx:6 };

  function err(id,msg){ var e=$(id); if(!msg){ e.className='err'; e.textContent=''; } else { e.className='err show'; e.textContent=msg; } }

  /* ================= canvas 1 ================= */
  var cv1 = $('cv1'), c1 = cv1.getContext('2d');
  var W1 = 920, H1 = 560;
  function fit1(){
    var dpr = window.devicePixelRatio||1, w = cv1.clientWidth||920;
    var h = Math.round(w*H1/W1);
    cv1.width = Math.round(w*dpr); cv1.height = Math.round(h*dpr); cv1.style.height = h+'px';
    c1.setTransform(dpr*w/W1,0,0,dpr*w/W1,0,0);
    draw1();
  }

  function draw1(){
    var R = RAILS[S.rail];
    c1.direction='ltr'; c1.clearRect(0,0,W1,H1);
    c1.fillStyle = '#fffdf8'; c1.fillRect(0,0,W1,H1);

    var padL=52, padR=24, top=26, railH=330, derTop=420, derH=110;
    var xmin=-6, xmax=6;
    var sx = function(x){ return padL + (x-xmin)/(xmax-xmin)*(W1-padL-padR); };
    var sy = function(y){ return top + (R.hi-y)/(R.hi-R.lo)*railH; };

    /* grid */
    c1.strokeStyle = '#efe7d8'; c1.lineWidth = 1;
    for(var gx=-6; gx<=6; gx++){
      c1.beginPath(); c1.moveTo(sx(gx), top); c1.lineTo(sx(gx), top+railH); c1.stroke();
    }
    for(var gy=Math.ceil(R.lo/5)*5; gy<=R.hi; gy+=5){
      c1.beginPath(); c1.moveTo(padL, sy(gy)); c1.lineTo(W1-padR, sy(gy)); c1.stroke();
    }
    /* axes */
    c1.strokeStyle = '#d5c9b4'; c1.lineWidth = 1.5;
    c1.beginPath(); c1.moveTo(padL, sy(0)); c1.lineTo(W1-padR, sy(0)); c1.stroke();
    c1.beginPath(); c1.moveTo(sx(0), top); c1.lineTo(sx(0), top+railH); c1.stroke();
    c1.fillStyle = '#a89c88'; c1.font = '600 12px "Segoe UI",Tahoma,sans-serif'; c1.textAlign='center';
    for(var t=-6; t<=6; t+=2){ c1.fillText(String(t), sx(t), top+railH+16); }

    /* rail curve */
    c1.beginPath();
    for(var i=0;i<=240;i++){
      var x = xmin + (xmax-xmin)*i/240, y = R.f(x);
      i ? c1.lineTo(sx(x), sy(y)) : c1.moveTo(sx(x), sy(y));
    }
    c1.strokeStyle = '#8a5a2b'; c1.lineWidth = 3.5; c1.stroke();

    /* tangent */
    var x0 = S.x, y0 = R.f(x0), m = R.df(x0);
    var dx = 1.6;
    var tx1 = x0-dx, tx2 = x0+dx;
    c1.beginPath();
    c1.moveTo(sx(tx1), sy(y0 + m*(tx1-x0)));
    c1.lineTo(sx(tx2), sy(y0 + m*(tx2-x0)));
    c1.strokeStyle = '#c9a227'; c1.lineWidth = 2.5; c1.setLineDash([7,5]); c1.stroke(); c1.setLineDash([]);

    /* slope triangle */
    var run = 1, rise = m;
    c1.beginPath();
    c1.moveTo(sx(x0), sy(y0)); c1.lineTo(sx(x0+run), sy(y0)); c1.lineTo(sx(x0+run), sy(y0+rise));
    c1.closePath();
    c1.fillStyle = 'rgba(201,162,39,.18)'; c1.fill();
    c1.strokeStyle = '#c9a227'; c1.lineWidth = 1.4; c1.stroke();
    c1.fillStyle = '#a9861a'; c1.font = '600 11.5px "Segoe UI",Tahoma,sans-serif'; c1.textAlign='left';
    c1.fillText('ارتفاع ' + f2(rise), sx(x0+run)+6, sy(y0+rise/2));
    c1.fillText('مسافة ١', sx(x0+run/2), sy(y0)+16);

    /* cart */
    var px = sx(x0), py = sy(y0);
    c1.save(); c1.translate(px, py);
    c1.rotate(-Math.atan(m));
    c1.fillStyle = '#1e1a15';
    c1.beginPath(); c1.roundRect(-24,-26,48,20,5); c1.fill();
    c1.fillStyle = '#c9a227';
    c1.beginPath(); c1.arc(-13,-4,5,0,Math.PI*2); c1.fill();
    c1.beginPath(); c1.arc(13,-4,5,0,Math.PI*2); c1.fill();
    c1.restore();
    c1.beginPath(); c1.arc(px, py, 4, 0, Math.PI*2); c1.fillStyle='#8a5a2b'; c1.fill();

    /* derivative panel */
    c1.fillStyle = '#f7f3ea'; c1.fillRect(padL, derTop, W1-padL-padR, derH);
    c1.strokeStyle = '#e3d9c8'; c1.strokeRect(padL, derTop, W1-padL-padR, derH);
    var dmin = 1e9, dmax = -1e9;
    for(var q=0;q<=240;q++){ var dq = R.df(xmin + (xmax-xmin)*q/240); if(dq<dmin) dmin=dq; if(dq>dmax) dmax=dq; }
    var pad = Math.max(0.4, (dmax-dmin)*0.15);
    var dlo = dmin - pad, dhi = dmax + pad;
    var dsy = function(v){ return derTop + (dhi - Math.max(dlo, Math.min(dhi, v)))/(dhi-dlo)*derH; };
    c1.strokeStyle = '#d5c9b4'; c1.beginPath(); c1.moveTo(padL, dsy(0)); c1.lineTo(W1-padR, dsy(0)); c1.stroke();
    c1.beginPath();
    for(var j=0;j<=240;j++){
      var xd = xmin + (xmax-xmin)*j/240, yd = R.df(xd);
      var yy = dsy(yd);
      j ? c1.lineTo(sx(xd), yy) : c1.moveTo(sx(xd), yy);
    }
    c1.strokeStyle = '#1f6b45'; c1.lineWidth = 2.4; c1.stroke();
    c1.beginPath(); c1.arc(sx(x0), dsy(m), 5, 0, Math.PI*2);
    c1.fillStyle = '#1f6b45'; c1.fill();
    c1.strokeStyle = '#fff'; c1.lineWidth = 2; c1.stroke();
    c1.fillStyle = '#6f6759'; c1.font = '600 12px "Segoe UI",Tahoma,sans-serif'; c1.textAlign='left';
    c1.fillText('منحنى المشتقة f′(x) — النقطة دي هي ميل المسار فوق', padL+8, derTop-8);
  }

  /* ================= canvas 2 ================= */
  var cv2 = $('cv2'), c2 = cv2.getContext('2d');
  var W2 = 920, H2 = 560;
  function fit2(){
    var dpr = window.devicePixelRatio||1, w = cv2.clientWidth||920;
    var h = Math.round(w*H2/W2);
    cv2.width = Math.round(w*dpr); cv2.height = Math.round(h*dpr); cv2.style.height = h+'px';
    c2.setTransform(dpr*w/W2,0,0,dpr*w/W2,0,0);
    draw2();
  }
  function xopt(){
    var L = S.L, Wd = S.W;
    return (L + Wd - Math.sqrt(L*L - L*Wd + Wd*Wd)) / 6;
  }
  function vol(x){ return x*(S.L-2*x)*(S.W-2*x); }

  function draw2(){
    c2.direction='ltr'; c2.clearRect(0,0,W2,H2); c2.fillStyle = '#fffdf8'; c2.fillRect(0,0,W2,H2);
    /* --- sheet sketch --- */
    var sheetW = 470, sheetH = 220, ox = (W2-sheetW)/2, oy = 34;
    var scale = Math.min(sheetW/S.L, sheetH/S.W);
    var w = S.L*scale, h = S.W*scale;
    var x0 = ox + (sheetW-w)/2, y0 = oy + (sheetH-h)/2;
    var cut = S.bx*scale;

    c2.fillStyle = '#f3ede1'; c2.fillRect(x0, y0, w, h);
    c2.strokeStyle = '#cbbfa8'; c2.lineWidth = 2; c2.strokeRect(x0, y0, w, h);
    /* cut squares */
    c2.fillStyle = 'rgba(168,68,31,.14)';
    [[x0,y0],[x0+w-cut,y0],[x0,y0+h-cut],[x0+w-cut,y0+h-cut]].forEach(function(p){
      c2.fillRect(p[0], p[1], cut, cut);
    });
    /* base */
    c2.strokeStyle = '#8a5a2b'; c2.lineWidth = 2.5;
    c2.strokeRect(x0+cut, y0+cut, w-2*cut, h-2*cut);
    c2.fillStyle = '#8a5a2b'; c2.font='700 12.5px "Segoe UI",Tahoma,sans-serif'; c2.textAlign='center';
    c2.fillText('القاعدة', x0+w/2, y0+h/2+4);
    c2.fillStyle = '#a8441f'; c2.font='600 11.5px "Segoe UI",Tahoma,sans-serif';
    c2.fillText('x = ' + f2(S.bx) + ' سم', x0+cut/2, y0+cut/2+4);

    /* --- V(x) plot --- */
    var padL=56, padR=24, top=300, hgt=210;
    var xm = Math.min(S.L,S.W)/2;
    var vmax = Math.max(Math.ceil(vol(xopt())*1.15/100)*100, 1);
    var px = function(x){ return padL + (x/xm)*(W2-padL-padR); };
    var py = function(v){ return top + (vmax - v)/vmax*hgt; };

    c2.strokeStyle = '#efe7d8'; c2.lineWidth = 1;
    for(var i=0;i<=5;i++){
      var yy = top + i*hgt/5;
      c2.beginPath(); c2.moveTo(padL, yy); c2.lineTo(W2-padR, yy); c2.stroke();
    }
    c2.strokeStyle = '#d5c9b4'; c2.lineWidth = 1.5;
    c2.beginPath(); c2.moveTo(padL, top+hgt); c2.lineTo(W2-padR, top+hgt); c2.stroke();
    c2.fillStyle = '#a89c88'; c2.font='600 11.5px "Segoe UI",Tahoma,sans-serif'; c2.textAlign='right';
    c2.fillText('0', padL-8, top+hgt);
    c2.fillText(f2(vmax), padL-8, top+10);
    c2.textAlign='center';
    c2.fillText('x = ' + f2(xm) + ' سم', W2-padR-30, top+hgt+16);

    /* curve */
    c2.beginPath();
    for(var k=0;k<=200;k++){
      var xx = xm*k/200, vv = vol(xx);
      k ? c2.lineTo(px(xx), py(vv)) : c2.moveTo(px(xx), py(vv));
    }
    c2.strokeStyle = '#8a5a2b'; c2.lineWidth = 3; c2.stroke();

    /* max marker */
    var xo = xopt();
    c2.beginPath(); c2.arc(px(xo), py(vol(xo)), 6, 0, Math.PI*2);
    c2.fillStyle = '#c9a227'; c2.fill(); c2.strokeStyle='#fff'; c2.lineWidth=2; c2.stroke();
    c2.fillStyle = '#a9861a'; c2.font='700 12.5px "Segoe UI",Tahoma,sans-serif'; c2.textAlign='center';
    c2.fillText('القمة: x = ' + f2(xo), px(xo), py(vol(xo))-14);

    /* current marker */
    var cur = Math.min(S.bx, xm-0.001);
    c2.beginPath(); c2.arc(px(cur), py(vol(cur)), 5, 0, Math.PI*2);
    c2.fillStyle = '#1e1a15'; c2.fill();
    c2.setLineDash([4,4]); c2.strokeStyle='rgba(30,26,21,.3)'; c2.lineWidth=1;
    c2.beginPath(); c2.moveTo(px(cur), py(vol(cur))); c2.lineTo(px(cur), top+hgt); c2.stroke(); c2.setLineDash([]);
  }

  /* ================= numbers ================= */
  function refresh1(){
    var R = RAILS[S.rail];
    var y = R.f(S.x), m = R.df(S.x);
    $('s_fx').textContent = f2(y);
    $('s_df').textContent = f2(m);
    $('s_ang').innerHTML = f2(Math.atan(m)*180/Math.PI) + ' <small>°</small>';
    $('s_sign').textContent = Math.abs(m) < 0.02 ? 'صفر — قمة أو قاع' : (m>0 ? 'موجب — طالع' : 'سالب — نازل');
    $('live_calc').textContent = R.txt + '   →   ' + R.dtxt
      + '\nعند x = ' + f2(S.x) + ' :  f = ' + f2(y) + '   ,   f′ = ' + f2(m);
    $('rail_fn').textContent = R.txt;
    draw1(); renderChallenge();
  }
  function refresh2(){
    var xm = Math.min(S.L,S.W)/2;
    var cur = Math.min(S.bx, xm-0.001);
    var v = vol(cur);
    var dv = (S.L-2*cur)*(S.W-2*cur) - 2*cur*(S.W-2*cur) - 2*cur*(S.L-2*cur);
    $('b_base').textContent = f2(S.L-2*cur) + ' × ' + f2(S.W-2*cur);
    $('b_h').innerHTML = f2(cur) + ' <small>سم</small>';
    $('b_vol').innerHTML = f2(v) + ' <small>سم³</small>';
    $('b_dv').textContent = f2(dv);
    $('b_max').innerHTML = f2(vol(xopt())) + ' <small>سم³</small>';
    $('b_formula').textContent = 'V(x) = x(' + S.L + ' − 2x)(' + S.W + ' − 2x)'
      + '\nV′(x) = (' + S.L + ' − 2x)(' + S.W + ' − 2x) − 2x(' + S.W + ' − 2x) − 2x(' + S.L + ' − 2x)'
      + '\nأقصى حجم عند x = ' + f2(xopt()) + ' سم';
    draw2(); renderChallenge();
  }

  /* ================= wiring ================= */
  function bindPair(rngId, numId, onVal, min, max, msg, errId){
    var r = $(rngId), n = $(numId);
    function apply(raw){
      var v = Number(raw);
      if(raw==='' || !isFinite(v)){ err(errId, msg); return false; }
      if(v<min || v>max){ err(errId, msg); return false; }
      err(errId,''); onVal(v); r.value = v; n.value = v; return true;
    }
    r.addEventListener('input', function(){ apply(this.value); });
    n.addEventListener('change', function(){ if(!apply(this.value)) this.value = r.value; });
  }

  bindPair('x_rng','x_num', function(v){ S.x = v; refresh1(); }, -6, 6, 'موضع العربة لازم يكون بين −٦ و ٦.', 'err1');
  bindPair('L_rng','L_num', function(v){ S.L = v; clampBox(); refresh2(); }, 20, 100, 'طول الورقة لازم يكون بين ٢٠ و ١٠٠ سم.', 'err2');
  bindPair('W_rng','W_num', function(v){ S.W = v; clampBox(); refresh2(); }, 20, 100, 'عرض الورقة لازم يكون بين ٢٠ و ١٠٠ سم.', 'err2');
  (function(){
    var r=$('bx_rng'), n=$('bx_num');
    function go(raw){
      var v = Number(raw), cap = Math.min(S.L,S.W)/2 - 0.2;
      if(raw==='' || !isFinite(v)){ err('err2','القص لازم يكون رقم.'); return false; }
      if(v < 0){ err('err2','القص مينفعش يكون سالب.'); return false; }
      if(v > cap){ err('err2','القص أكبر من نص أصغر بُعد للورقة (' + f2(cap) + ' سم) — القاعدة هتختفي.'); return false; }
      err('err2',''); S.bx = v; r.value = v; n.value = v; refresh2(); return true;
    }
    r.addEventListener('input', function(){ go(this.value); });
    n.addEventListener('change', function(){ if(!go(this.value)) this.value = r.value; });
  })();

  function clampBox(){
    var xm = Math.min(S.L,S.W)/2;
    $('bx_rng').max = Math.round((xm-0.2)*10)/10;
    if(S.bx > xm-0.2){ S.bx = Math.round((xm-0.2)*10)/10; $('bx_rng').value = S.bx; $('bx_num').value = S.bx; }
  }

  Array.prototype.forEach.call($('rail_seg').children, function(b){
    b.addEventListener('click', function(){
      S.rail = b.dataset.rail;
      Array.prototype.forEach.call($('rail_seg').children, function(x){ x.setAttribute('aria-pressed', String(x===b)); });
      refresh1();
      if(window.akBeep) window.akBeep(520,.06,'sine');
    });
  });
  $('snap0').addEventListener('click', function(){
    /* nearest stationary point */
    var R = RAILS[S.rail], best = S.x, bd = 1e9;
    for(var x=-6;x<=6;x+=0.01){
      var d = Math.abs(R.df(x));
      if(d < bd){ bd = d; best = x; }
    }
    S.x = Math.round(best*20)/20; $('x_rng').value = S.x; $('x_num').value = S.x; refresh1();
  });
  $('snapMax').addEventListener('click', function(){
    S.bx = Math.round(xopt()*10)/10; $('bx_rng').value = S.bx; $('bx_num').value = S.bx; refresh2();
  });
  $('snapZero').addEventListener('click', function(){
    S.bx = 0; $('bx_rng').value = 0; $('bx_num').value = 0; refresh2();
  });

  /* ================= challenge ================= */
  var CH = [
    { t:'خلي ميل المسار صفر بالظبط (قمة أو قاع).', test:function(){ return Math.abs(RAILS[S.rail].df(S.x)) <= 0.02; } },
    { t:'خلي ميل المسار يساوي ١.', test:function(){ return Math.abs(RAILS[S.rail].df(S.x) - 1) <= 0.02; } },
    { t:'خلي ميل المسار يساوي −١.', test:function(){ return Math.abs(RAILS[S.rail].df(S.x) + 1) <= 0.02; } },
    { t:'اضبط القص على أقصى حجم ممكن للصندوق.', test:function(){ return Math.abs(S.bx - xopt()) <= 0.06; } }
  ];
  var chIdx = 0;
  function renderChallenge(){
    var el = $('ch_text'); if(!el) return;
    el.textContent = CH[chIdx].t;
    $('ch_now').textContent = 'الميل دلوقتي: ' + f2(RAILS[S.rail].df(S.x))
      + ' · القص: ' + f2(S.bx) + ' سم · الحجم: ' + f2(vol(S.bx)) + ' سم³';
    var p = $('ch_panel');
    if(p) p.innerHTML = '<div style="font-size:13px;color:#6f6759;margin-bottom:8px">المهمة بتتحقق على القراءات الحالية. عدّل من التبويبات التانية.</div>'
      + '<div class="formula">f′(x) = ' + RAILS[S.rail].dtxt + '\nالميل الحالي = ' + f2(RAILS[S.rail].df(S.x))
      + '\nأقصى حجم = ' + f2(vol(xopt())) + ' سم³ عند x = ' + f2(xopt()) + '</div>';
  }
  $('ch_check').addEventListener('click', function(){
    if(CH[chIdx].test()){
      err('err3',''); $('ch_ok').style.display='block';
      if(window.akBeep){ window.akBeep(660,.1); setTimeout(function(){ window.akBeep(880,.16); },120); }
    } else {
      $('ch_ok').style.display='none';
      err('err3','لسه: الميل الحالي ' + f2(RAILS[S.rail].df(S.x)) + ' والقص ' + f2(S.bx) + ' سم.');
    }
  });
  $('ch_new').addEventListener('click', function(){
    chIdx = Math.floor(Math.random()*CH.length);
    $('ch_ok').style.display='none'; err('err3',''); renderChallenge();
    if(window.akBeep) window.akBeep(480,.08,'square');
  });

  /* tabs */
  Array.prototype.forEach.call(document.querySelectorAll('.tab'), function(t){
    t.addEventListener('click', function(){
      var i = t.dataset.st;
      Array.prototype.forEach.call(document.querySelectorAll('.tab'), function(x){ x.setAttribute('aria-selected', String(x===t)); });
      Array.prototype.forEach.call(document.querySelectorAll('.station'), function(s){ s.hidden = (s.dataset.st !== i); });
      if(i==='0') fit1();
      if(i==='1') fit2();
      if(i==='2') renderChallenge();
    });
  });
  window.addEventListener('resize', function(){ fit1(); fit2(); });

  clampBox(); fit1(); fit2(); refresh1(); refresh2(); renderChallenge();
  window.__calc = { S:S, vol:vol, xopt:xopt, df:function(){ return RAILS[S.rail].df(S.x); } };
})();


/* رابط مباشر لتبويب: ?tab=0..3 */
(function(){
  try{
    var m = /[?&]tab=(\d)/.exec(location.search);
    if(!m) return;
    var t = document.querySelector('.tab[data-st="'+m[1]+'"]');
    if(t) setTimeout(function(){ t.click(); }, 80);
  }catch(e){}
})();
