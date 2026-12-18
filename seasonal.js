/* Ezeron Tech – seasonal & holiday theme engine
   Works out today's date, finds the matching event and decorates the site:
   logo decoration (Santa hat at Christmas), falling snow / confetti / hearts, and a small greeting.
   Nothing to switch on or off by hand – it changes itself.

   PREVIEW (add to any page URL):
     ?theme=christmas   ?theme=newyear   ?theme=independence   ?theme=valentine ... (see ids below)
     ?date=2026-03-06   pretend today is that date
     ?theme=off         turn it off
*/
(function () {
  'use strict';

  var BRAND = 'Ezeron Tech';

  /* ---------- ADD YOUR OWN EVENTS HERE (Eid, product launches, sales...) ----------
     Dates that move every year (Eid, etc.) are announced late, so add them here when known.
     effect: 'snow' | 'confetti' | 'hearts' | 'none'     ring: colours around the logo (optional)
  */
  var CUSTOM_EVENTS = [
    /* {
      id: 'eid-fitr', name: 'Eid al-Fitr', from: '2027-03-10', to: '2027-03-10', priority: 6,
      greeting: 'Eid Mubarak from Ezeron Tech \uD83C\uDF19', effect: 'confetti',
      colors: ['#0f9d58', '#f4c20d', '#ffffff'], ring: ['#0f9d58', '#f4c20d']
    }, */
  ];

  /* ---------- date helpers ---------- */
  var qs = new URLSearchParams(location.search);
  var now = new Date();
  if (/^\d{4}-\d{2}-\d{2}$/.test(qs.get('date') || '')) {
    var p = qs.get('date').split('-');
    now = new Date(+p[0], +p[1] - 1, +p[2], 12);
  }
  function D(y, m, d) { return new Date(y, m - 1, d, 0, 0, 0); }
  function E(y, m, d) { return new Date(y, m - 1, d, 23, 59, 59); }
  function nthWeekday(y, m, wd, n) { // wd: 0=Sun..6=Sat
    var first = new Date(y, m - 1, 1).getDay();
    return 1 + ((wd - first + 7) % 7) + (n - 1) * 7;
  }
  function easter(y) { // Gregorian Easter Sunday
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4,
      f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30,
      i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7,
      m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31),
      da = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, mo - 1, da);
  }
  function addDays(dt, n) { return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + n); }

  var GH = ['#CE1126', '#FCD116', '#006B3F', '#111111']; // Ghana flag colours

  /* ---------- the calendar (Ghana-focused) ---------- */
  function eventsFor(y) {
    var es = [];
    var es_easter = easter(y);
    es.push({
      id: 'christmas', name: 'Christmas', start: D(y, 12, 1), end: E(y, 12, 30), priority: 1,
      greeting: function (t) {
        var d = t.getDate();
        return (d >= 24 && d <= 26) ? 'Merry Christmas from ' + BRAND + ' \uD83C\uDF84' : 'Happy holidays from ' + BRAND + ' \uD83C\uDF84';
      },
      effect: 'snow', hat: true, colors: ['#ffffff'], ring: ['#d32f2f', '#1b8a3d']
    });
    es.push({
      id: 'newyear', name: 'New Year', start: D(y, 12, 31), end: E(y + 1, 1, 2), priority: 3,
      greeting: function (t) { return 'Happy New Year ' + (t.getMonth() === 11 ? t.getFullYear() + 1 : t.getFullYear()) + '! \uD83C\uDF89'; },
      effect: 'confetti', colors: ['#f6c945', '#ffffff', '#111111', '#e84a5f', '#2a9d8f'], ring: ['#f6c945', '#111111']
    });
    es.push({
      id: 'constitution', name: 'Constitution Day', start: D(y, 1, 7), end: E(y, 1, 7), priority: 4,
      greeting: 'Happy Constitution Day, Ghana \uD83C\uDDEC\uD83C\uDDED', effect: 'none', ring: GH.slice(0, 3)
    });
    es.push({
      id: 'valentine', name: "Valentine's Day", start: D(y, 2, 12), end: E(y, 2, 14), priority: 4,
      greeting: "Happy Valentine's Day \u2764\uFE0F from " + BRAND, effect: 'hearts', colors: ['#e63950', '#ff7a8a', '#ffb3c1'], ring: ['#e63950', '#ff8fa3']
    });
    es.push({
      id: 'independence', name: 'Independence Day', start: D(y, 3, 4), end: E(y, 3, 6), priority: 6,
      greeting: 'Happy Independence Day, Ghana! \uD83C\uDDEC\uD83C\uDDED', effect: 'confetti', colors: GH, ring: GH.slice(0, 3)
    });
    es.push({
      id: 'easter', name: 'Easter', start: addDays(es_easter, -2), end: E(es_easter.getFullYear(), es_easter.getMonth() + 1, es_easter.getDate() + 1), priority: 5,
      greeting: 'Wishing you a blessed Easter \uD83D\uDC23', effect: 'none', ring: ['#f6c945', '#b79cf0']
    });
    es.push({
      id: 'workers', name: "Workers' Day", start: D(y, 5, 1), end: E(y, 5, 1), priority: 4,
      greeting: "Happy Workers' Day \uD83D\uDCAA", effect: 'none', ring: ['#f6c945', '#111111']
    });
    var md = nthWeekday(y, 5, 0, 2);
    es.push({
      id: 'mothers', name: "Mother's Day", start: D(y, 5, md - 1), end: E(y, 5, md), priority: 4,
      greeting: "Happy Mother's Day \uD83D\uDC90", effect: 'hearts', colors: ['#f06292', '#ffb3c1', '#ffd6e0'], ring: ['#f06292', '#ffb3c1']
    });
    es.push({
      id: 'republic', name: 'Republic Day', start: D(y, 7, 1), end: E(y, 7, 1), priority: 5,
      greeting: 'Happy Republic Day, Ghana \uD83C\uDDEC\uD83C\uDDED', effect: 'confetti', colors: GH, ring: GH.slice(0, 3)
    });
    es.push({
      id: 'founders', name: "Founders' Day", start: D(y, 8, 4), end: E(y, 8, 4), priority: 5,
      greeting: "Happy Founders' Day, Ghana \uD83C\uDDEC\uD83C\uDDED", effect: 'confetti', colors: GH, ring: GH.slice(0, 3)
    });
    es.push({
      id: 'nkrumah', name: 'Kwame Nkrumah Memorial Day', start: D(y, 9, 21), end: E(y, 9, 21), priority: 5,
      greeting: 'Kwame Nkrumah Memorial Day \uD83C\uDDEC\uD83C\uDDED', effect: 'none', ring: GH.slice(0, 3)
    });
    var ff = nthWeekday(y, 12, 5, 1); // first Friday of December
    es.push({
      id: 'farmers', name: "Farmers' Day", start: D(y, 12, ff), end: E(y, 12, ff), priority: 5,
      greeting: "Happy Farmers' Day, Ghana \uD83C\uDF3E", effect: 'confetti', colors: ['#006B3F', '#FCD116', '#8bc34a'], ring: ['#006B3F', '#FCD116']
    });
    return es;
  }

  function customEvents() {
    return CUSTOM_EVENTS.map(function (c) {
      var f = c.from.split('-'), t = c.to.split('-');
      return {
        id: c.id, name: c.name, start: D(+f[0], +f[1], +f[2]), end: E(+t[0], +t[1], +t[2]),
        priority: c.priority || 7, greeting: c.greeting, effect: c.effect || 'none', hat: c.hat,
        colors: c.colors, ring: c.ring
      };
    });
  }

  function pickEvent() {
    var all = [];
    var y = now.getFullYear();
    [y - 1, y].forEach(function (yr) { all = all.concat(eventsFor(yr)); });
    all = all.concat(customEvents());
    var forced = qs.get('theme');
    if (forced === 'off') return null;
    if (forced) {
      for (var i = 0; i < all.length; i++) if (all[i].id === forced) return all[i];
    }
    var best = null;
    all.forEach(function (e) {
      if (now >= e.start && now <= e.end && (!best || e.priority > best.priority)) best = e;
    });
    return best;
  }

  var ev = pickEvent();
  if (!ev) return;

  var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var greeting = typeof ev.greeting === 'function' ? ev.greeting(now) : ev.greeting;
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
                set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  document.documentElement.setAttribute('data-season', ev.id);

  /* ---------- styles ---------- */
  var css = [
    '.ez-hat{position:absolute;left:-5px;top:-13px;width:36px;height:32px;z-index:3;pointer-events:none;transform:rotate(-14deg);filter:drop-shadow(0 2px 2px rgba(0,0,0,.25))}',
    '.ez-hat svg{display:block;width:100%;height:100%}',
    '.zf-logo .ez-hat{left:-4px;top:-13px;width:34px;height:30px}',
    '.zn-brand,.zf-logo{position:relative}',
    '.ez-ring{position:absolute;inset:-3px;border-radius:50%;pointer-events:none;z-index:2;' +
      '-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 2px));mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 2px))}',
    '#ez-fx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9990}',
    '.ez-toast{position:fixed;left:50%;bottom:18px;transform:translate(-50%,24px);opacity:0;z-index:9991;display:flex;align-items:center;gap:10px;' +
      'max-width:calc(100vw - 24px);padding:9px 10px 9px 16px;border-radius:100px;background:rgba(255,255,255,.82);' +
      '-webkit-backdrop-filter:blur(16px) saturate(170%);backdrop-filter:blur(16px) saturate(170%);border:1px solid rgba(0,0,0,.12);' +
      'box-shadow:0 10px 30px rgba(0,0,0,.14);color:#0a0a0a;font:500 14px/1.3 Inter,-apple-system,sans-serif;transition:opacity .5s,transform .5s cubic-bezier(.16,.84,.32,1)}',
    '.ez-toast.show{opacity:1;transform:translate(-50%,0)}',
    '.ez-toast button{all:unset;cursor:pointer;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;font-size:14px;flex:none;background:rgba(0,0,0,.06)}',
    '.ez-toast button:hover,.ez-toast button:focus-visible{background:rgba(0,0,0,.14)}',
    '@media(prefers-color-scheme:dark){.ez-toast{background:rgba(20,20,20,.82);color:#fff;border-color:rgba(255,255,255,.18)}.ez-toast button{background:rgba(255,255,255,.12)}}',
    '.ez-fxbtn{position:fixed;left:14px;bottom:14px;z-index:9991;width:36px;height:36px;border-radius:50%;border:1px solid rgba(0,0,0,.12);background:rgba(255,255,255,.8);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);color:#2b6cb0;font-size:16px;line-height:1;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.12);transition:opacity .3s,transform .2s}',
    '.ez-fxbtn:hover{transform:scale(1.08)}',
    '@keyframes ezTwinkle{0%,100%{opacity:1}50%{opacity:.35}}',
    '.ez-lights{position:fixed;top:0;left:0;right:0;height:14px;z-index:9989;pointer-events:none;display:flex;justify-content:space-between;padding:0 6px;overflow:hidden}',
    '.ez-lights i{display:block;width:8px;height:11px;border-radius:50% 50% 55% 55%;margin-top:0;animation:ezTwinkle 1.6s infinite}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- logo decoration ---------- */
  var HAT = '<svg viewBox="0 0 64 56" aria-hidden="true">' +
    '<path d="M9 42C9 20 25 5 42 7c9 1 15 7 16 15-7-3-14 2-15 20z" fill="#d32f2f"/>' +
    '<path d="M9 42C9 30 14 20 22 14c-3 9-2 20 2 28z" fill="#b71c1c" opacity=".55"/>' +
    '<circle cx="57" cy="24" r="7.5" fill="#fff"/>' +
    '<rect x="3" y="37" width="46" height="14" rx="7" fill="#fff" stroke="rgba(0,0,0,.14)" stroke-width="1"/></svg>';

  function decorateLogos() {
    var logos = document.querySelectorAll('.zn-brand, .zf-logo');
    Array.prototype.forEach.call(logos, function (el) {
      if (el.querySelector('.ez-hat,.ez-ring')) return;
      var mark = el.querySelector('.zn-logo,.zf-mark');
      if (!mark) return;
      if (ev.hat) {
        var h = document.createElement('span'); h.className = 'ez-hat'; h.innerHTML = HAT; el.appendChild(h);
      } else if (ev.ring) {
        var r = document.createElement('span'); r.className = 'ez-ring';
        var c = ev.ring.length > 1 ? ev.ring : [ev.ring[0], ev.ring[0]];
        var step = 100 / c.length, stops = [];
        c.forEach(function (col, i) { stops.push(col + ' ' + (i * step) + '% ' + ((i + 1) * step) + '%'); });
        r.style.background = 'conic-gradient(' + stops.join(',') + ')';
        // ring is positioned over the logo circle
        var m = mark, pr = el;
        r.style.inset = 'auto'; r.style.left = (m.offsetLeft - 3) + 'px'; r.style.top = (m.offsetTop - 3) + 'px';
        r.style.width = (m.offsetWidth + 6) + 'px'; r.style.height = (m.offsetHeight + 6) + 'px';
        pr.appendChild(r);
      }
    });
  }

  /* Christmas lights along the top edge */
  function addLights() {
    var bar = document.createElement('div'); bar.className = 'ez-lights'; bar.setAttribute('aria-hidden', 'true');
    var cols = ['#e53935', '#43a047', '#fdd835', '#1e88e5'], n = Math.ceil(innerWidth / 38), html = '';
    for (var i = 0; i < n; i++) {
      var c = cols[i % 4];
      html += '<i style="background:' + c + ';box-shadow:0 0 8px ' + c + ';animation-delay:' + ((i % 4) * .4) + 's"></i>';
    }
    bar.innerHTML = html;
    if (!reduceMotion) document.body.appendChild(bar);
  }

  /* ---------- particle effects ---------- */
  var canvas, ctx, W, H, DPR, parts = [], running = false, fxOn = store.get('ez-fx') !== 'off', raf = 0, lastT = 0, confettiLeft = 0;

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function mkSnow(fromTop) {
    return { x: rnd(0, W), y: fromTop ? rnd(-20, -4) : rnd(0, H), r: rnd(1.4, 4.2), vy: rnd(.35, 1.1), sw: rnd(.4, 1.2), ph: rnd(0, 6.28), a: rnd(.6, .95) };
  }
  function mkConfetti() {
    var cols = ev.colors || ['#f6c945', '#e84a5f', '#2a9d8f'];
    return { x: rnd(0, W), y: rnd(-H * .6, -10), w: rnd(6, 11), h: rnd(4, 7), c: cols[(Math.random() * cols.length) | 0],
      vy: rnd(1.2, 3), vx: rnd(-.6, .6), rot: rnd(0, 6.28), vr: rnd(-.12, .12), ph: rnd(0, 6.28) };
  }
  function mkHeart(init) {
    var cols = ev.colors || ['#e63950'];
    return { x: rnd(0, W), y: init ? rnd(0, H) : H + 20, s: rnd(10, 22), vy: rnd(.4, 1), ph: rnd(0, 6.28), c: cols[(Math.random() * cols.length) | 0], a: rnd(.35, .7) };
  }

  function setupParts() {
    parts = [];
    var small = W < 700;
    if (ev.effect === 'snow') {
      var n = Math.round(Math.min(110, Math.max(35, W / (small ? 14 : 16))));
      for (var i = 0; i < n; i++) parts.push(mkSnow(false));
    } else if (ev.effect === 'confetti') {
      var m = small ? 70 : 130;
      for (var j = 0; j < m; j++) parts.push(mkConfetti());
      confettiLeft = m;
    } else if (ev.effect === 'hearts') {
      var h = small ? 12 : 20;
      for (var k = 0; k < h; k++) parts.push(mkHeart(true));
    }
  }

  function heartPath(x, y, s) {
    var t = s / 2;
    ctx.beginPath();
    ctx.moveTo(x, y + t * .9);
    ctx.bezierCurveTo(x - t * 1.6, y - t * .2, x - t * .6, y - t * 1.3, x, y - t * .4);
    ctx.bezierCurveTo(x + t * .6, y - t * 1.3, x + t * 1.6, y - t * .2, x, y + t * .9);
    ctx.closePath();
  }

  function frame(t) {
    if (!running) return;
    var dt = Math.min(2.5, (t - lastT) / 16.67 || 1); lastT = t;
    ctx.clearRect(0, 0, W, H);
    var alive = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (ev.effect === 'snow') {
        p.ph += .012 * dt; p.y += p.vy * dt * (1 + p.r * .12); p.x += Math.sin(p.ph) * p.sw * dt * .6;
        if (p.y > H + 6) { parts[i] = mkSnow(true); p = parts[i]; }
        if (p.x > W + 6) p.x = -6; else if (p.x < -6) p.x = W + 6;
        ctx.globalAlpha = p.a * .55; ctx.fillStyle = '#6f9fd6';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 1.3, 0, 6.283); ctx.fill();
        ctx.globalAlpha = p.a; ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        alive++;
      } else if (ev.effect === 'confetti') {
        if (p.dead) continue;
        p.ph += .05 * dt; p.y += p.vy * dt; p.x += (p.vx + Math.sin(p.ph) * .8) * dt; p.rot += p.vr * dt;
        if (p.y > H + 20) { p.dead = true; continue; }
        alive++;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = .95;
        ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.ph)) + 1); ctx.restore();
      } else if (ev.effect === 'hearts') {
        p.ph += .02 * dt; p.y -= p.vy * dt; p.x += Math.sin(p.ph) * .5 * dt;
        if (p.y < -30) { parts[i] = mkHeart(false); p = parts[i]; }
        ctx.globalAlpha = p.a; ctx.fillStyle = p.c; heartPath(p.x, p.y, p.s); ctx.fill();
        alive++;
      }
    }
    ctx.globalAlpha = 1;
    if (ev.effect === 'confetti' && !alive) { stopFx(); return; } // burst is over
    raf = requestAnimationFrame(frame);
  }

  function startFx() {
    if (running || !fxOn || reduceMotion) return;
    if (!canvas) {
      canvas = document.createElement('canvas'); canvas.id = 'ez-fx'; canvas.setAttribute('aria-hidden', 'true');
      document.body.appendChild(canvas); ctx = canvas.getContext('2d'); resize(); setupParts();
      addEventListener('resize', function () { resize(); });
    } else { canvas.style.display = ''; if (ev.effect === 'confetti') setupParts(); }
    running = true; lastT = performance.now(); raf = requestAnimationFrame(frame);
  }
  function stopFx() {
    running = false; cancelAnimationFrame(raf);
    if (ctx) ctx.clearRect(0, 0, W, H);
    if (canvas) canvas.style.display = 'none';
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { running = false; cancelAnimationFrame(raf); }
    else if (fxOn && canvas && canvas.style.display !== 'none') { running = true; lastT = performance.now(); raf = requestAnimationFrame(frame); }
  });

  /* ---------- greeting toast + effect toggle ---------- */
  function showToast() {
    var key = 'ez-toast-' + ev.id + '-' + now.getFullYear();
    if (store.get(key) === 'closed' && !qs.get('theme')) return;
    var t = document.createElement('div'); t.className = 'ez-toast'; t.setAttribute('role', 'status');
    var span = document.createElement('span'); span.textContent = greeting; t.appendChild(span);
    var x = document.createElement('button'); x.type = 'button'; x.textContent = '\u2715';
    x.setAttribute('aria-label', 'Close'); x.title = 'Close';
    x.onclick = function () { t.classList.remove('show'); store.set(key, 'closed'); setTimeout(function () { t.remove(); }, 600); };
    t.appendChild(x); document.body.appendChild(t);
    setTimeout(function () { t.classList.add('show'); }, 1800);
    setTimeout(function () { t.classList.remove('show'); setTimeout(function () { t.remove(); }, 700); }, 11000);
  }

  function addToggle() { // lets visitors pause continuous effects (snow / hearts)
    if (reduceMotion || (ev.effect !== 'snow' && ev.effect !== 'hearts')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ez-fxbtn';
    var what = ev.effect === 'snow' ? 'snow' : 'hearts';
    function paint() { b.textContent = ev.effect === 'snow' ? '\u2744' : '\u2665'; b.style.opacity = fxOn ? '1' : '.45';
      var l = (fxOn ? 'Turn off ' : 'Turn on ') + what; b.title = l; b.setAttribute('aria-label', l); b.setAttribute('aria-pressed', fxOn ? 'true' : 'false'); }
    paint();
    b.onclick = function () { fxOn = !fxOn; store.set('ez-fx', fxOn ? 'on' : 'off'); paint(); fxOn ? startFx() : stopFx(); };
    document.body.appendChild(b);
  }

  /* ---------- go ---------- */
  function init() {
    decorateLogos();
    if (ev.id === 'christmas') addLights();
    startFx();
    showToast();
    addToggle();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
