(function () {
  'use strict';

  /* ---------- mobilné menu ---------- */
  var mb = document.querySelector('.menu-btn');
  var nav = document.querySelector('.nav');
  if (mb && nav) {
    mb.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      mb.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { nav.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); });
    });
  }

  /* ---------- „live“ dashboard (ilustračný) ---------- */
  var co2 = document.getElementById('co2');
  var fve = document.getElementById('fve');
  if (co2 && fve) {
    setInterval(function () {
      co2.textContent = (600 + Math.round(Math.random() * 80)) + ' ppm';
      fve.textContent = (78 + Math.round(Math.random() * 12)) + ' kW';
    }, 2500);
  }

  /* ---------- AI kalkulačka úspor ---------- */
  var calc = document.getElementById('calc');
  if (calc) {
    var types = {
      retail: { label: 'Retail / OC', tip: 'súbeh kúrenia a chladenia, VZT podľa CO₂ a otváracích hodín, svetlíky a osvetlenie.' },
      office: { label: 'Administratíva', tip: 'zóny podľa obsadenosti, rozvrhy kancelárií, rekuperácia a fancoily.' },
      hotel: { label: 'Hotel', tip: 'izby podľa obsadenosti, príprava TÚV, kotolňa a ekvitermické riadenie.' },
      industry: { label: 'Priemysel', tip: 'kompresory, výkonové špičky, FVE s batériou a riadenie podľa cien elektriny.' }
    };
    // KALIBRÁCIA: rozsah úspor a váha systémov – upravte podľa vlastných projektov
    var MIN = 0.15, MAX = 0.30, BASE = 0.4, PER_SYSTEM = 0.12;

    var state = { type: 'retail', cost: 150000, sys: { kur: true, chl: true, vzt: true, osv: false, fve: false } };
    var fmt = function (n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €'; };
    var $ = function (id) { return document.getElementById(id); };

    function render() {
      calc.querySelectorAll('[data-type]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.type === state.type ? 'true' : 'false'); });
      calc.querySelectorAll('[data-sys]').forEach(function (b) { b.setAttribute('aria-pressed', state.sys[b.dataset.sys] ? 'true' : 'false'); });
      var count = Object.keys(state.sys).filter(function (k) { return state.sys[k]; }).length;
      var m = BASE + PER_SYSTEM * count;
      var low = state.cost * MIN * m, high = state.cost * MAX * m;
      $('costLabel').textContent = fmt(state.cost);
      $('range').textContent = fmt(low) + ' – ' + fmt(high);
      $('meter').style.width = Math.round(30 + 70 * count / 5) + '%';
      $('tip').textContent = types[state.type].tip;
      // skryté polia pre formulár
      $('f-typ').value = types[state.type].label;
      $('f-naklady').value = fmt(state.cost);
      $('f-systemy').value = Object.keys(state.sys).filter(function (k) { return state.sys[k]; }).join(', ');
      $('f-odhad').value = fmt(low) + ' – ' + fmt(high);
    }
    calc.querySelectorAll('[data-type]').forEach(function (b) { b.addEventListener('click', function () { state.type = b.dataset.type; render(); }); });
    calc.querySelectorAll('[data-sys]').forEach(function (b) { b.addEventListener('click', function () { state.sys[b.dataset.sys] = !state.sys[b.dataset.sys]; render(); }); });
    $('cost').addEventListener('input', function (e) { state.cost = Number(e.target.value); render(); });
    render();
  }

  /* ---------- asistent (chat) ---------- */
  var panel = document.querySelector('.chat-panel');
  var log = document.querySelector('.chat-log');
  var PHONE = '+421 907 741 831';
  var answers = [
    { k: ['cena', 'stoj', 'koľko', 'kolko', 'rozpočet', 'rozpocet', 'cenu'], a: 'Orientačne od 12 900 € (Štart), 15 900 € (Optimum) a 25 900 € (Premium) bez DPH. Presnú cenu stanovíme po obhliadke a teste komunikácie. Nechajte mi e-mail alebo telefón a pripravíme orientačný rozpočet zdarma.' },
    { k: ['modbus', 'napoj', 'existuj', 'starý', 'stary', 'siemens', 'honeywell', 'integr'], a: 'Vo väčšine prípadov áno – cez Modbus TCP/RTU, M-Bus, DALI alebo digitálne a analógové signály. Pred záväznou ponukou to vždy overíme testom komunikácie.' },
    { k: ['fve', 'fotovolt', 'batér', 'bater', 'bess', 'solár', 'solar', 'nabíj', 'nabij', 'wallbox', 'špičk', 'spick'], a: 'Áno, riadime FVE, batérie a nabíjačky podľa spotreby budovy, rezervovanej kapacity a cien elektriny. Viac nájdete na stránke FVE a batérie.' },
    { k: ['smart', 'dom', 'byt', 'developer', 'rodinn'], a: 'Robíme aj smart home pre rodinné domy a developerské projekty. Radi vás privítame v showroome na adrese K cintorínu 2 v Závodí (Žilina).' },
    { k: ['licenc', 'mesačn', 'mesacn', 'poplat'], a: 'Riadenie beží bez mesačných licenčných poplatkov. Monitoring, mesačný reporting, online podpora a servis sú za príplatok.' },
    { k: ['konzult', 'stretn', 'termín', 'termin', 'obhliad', 'zavolaj', 'kontakt'], a: 'Výborne! Napíšte mi sem e-mail alebo telefón a do 24 hodín sa ozveme s termínom. Alebo volajte ' + PHONE + '. Konzultácia trvá 60 minút a je zdarma.' }
  ];
  var quick = ['Koľko stojí BMS?', 'Napojíte náš existujúci systém?', 'Riešite aj FVE a batérie?', 'Chcem konzultáciu'];

  function add(text, who) {
    var d = document.createElement('div');
    d.className = 'msg ' + who;
    d.textContent = text;
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    return d;
  }
  function reply(text) {
    var t = document.createElement('div');
    t.className = 'msg bot';
    t.innerHTML = '<span class="typing" aria-label="píše"><i></i><i></i><i></i></span>';
    log.appendChild(t); log.scrollTop = log.scrollHeight;
    setTimeout(function () { t.textContent = text; log.scrollTop = log.scrollHeight; }, 700);
  }
  function answer(q) {
    var s = q.toLowerCase();
    var contact = /[^\s@]+@[^\s@]+\.[^\s@]+/.test(q) || /(\+?\d[\d\s]{7,})/.test(q);
    if (contact) {
      sendForm('chat', { sprava: q, stranka: location.pathname });
      return 'Ďakujem, kontakt mám. Ozveme sa vám do 24 hodín.';
    }
    for (var i = 0; i < answers.length; i++) {
      for (var j = 0; j < answers[i].k.length; j++) { if (s.indexOf(answers[i].k[j]) !== -1) return answers[i].a; }
    }
    return 'Na toto vám najlepšie odpovie náš technik. Nechajte mi e-mail alebo telefón a ozveme sa, prípadne volajte ' + PHONE + '.';
  }
  function ask(q) { add(q, 'me'); reply(answer(q)); }

  if (panel) {
    document.querySelectorAll('[data-chat]').forEach(function (b) {
      b.addEventListener('click', function () {
        var open = panel.classList.toggle('open');
        if (open && !log.children.length) add('Dobrý deň, som asistent AGON. Pomôžem s BMS, EMS, MaR, energiou aj smart home. Čo riešite?', 'bot');
        if (open) panel.querySelector('input').focus();
      });
    });
    var qbox = panel.querySelector('.chat-q');
    quick.forEach(function (q) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = q;
      b.addEventListener('click', function () { ask(q); });
      qbox.appendChild(b);
    });
    panel.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var inp = this.querySelector('input');
      var v = inp.value.trim();
      if (v) { ask(v); inp.value = ''; }
    });
  }

  /* ---------- odoslanie do Netlify Forms bez presmerovania ---------- */
  function sendForm(name, data) {
    data['form-name'] = name;
    var body = Object.keys(data).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(data[k]); }).join('&');
    return fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body }).catch(function () {});
  }

  /* ---------- rok v pätičke ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = Math.max(new Date().getFullYear(), 2027); });
})();

document.querySelectorAll('.yt[data-yt]').forEach(function(b){b.addEventListener('click',function(){var f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+b.dataset.yt+'?autoplay=1&rel=0';f.title='Video Decathlon Pharos';f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;b.innerHTML='';b.appendChild(f);b.style.cursor='default'},{once:true})});

/* Ukážkový Exosphere dashboard – ilustračné dáta */
(function () {
  var svg = document.getElementById('exSvg');
  if (!svg) return;
  var MRK = 700, PRICE = 0.17;
  var now = new Date();
  var c = Math.cos(2 * Math.PI * (now.getMonth() - 5) / 12);
  var pvPeak = 140 + 80 * c, half = 4 + 3 * (c + 1) / 2;
  function pv(h) { var x = (h - 12.5) / half; return Math.abs(x) >= 1 ? 0 : pvPeak * Math.cos(x * Math.PI / 2); }
  function load(h) { var x = (h - 13) / 7; return 380 + (Math.abs(x) >= 1 ? 0 : 270 * Math.cos(x * Math.PI / 2)) + 18 * Math.sin(h * 2.1); }
  function grid(h) { var g = load(h) - pv(h); return g > 640 ? 640 + (g - 640) * 0.3 : g; }
  function hourNow() { var d = new Date(); return d.getHours() + d.getMinutes() / 60; }
  var W = 480, H = 150, top = 760;
  function X(h) { return h / 24 * W; }
  function Y(v) { return H - v / top * H; }
  function path(f, h1) {
    var d = 'M0,' + H, h;
    for (h = 0; h <= h1; h += 0.25) d += ' L' + X(h).toFixed(1) + ',' + Y(f(h)).toFixed(1);
    return d + ' L' + X(Math.min(h1, 24)).toFixed(1) + ',' + H + ' Z';
  }
  function draw(h1) {
    var g = '';
    [200, 400, 600].forEach(function (v) { g += '<line x1="0" x2="' + W + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="#ECEAE7" stroke-width="1"/>'; });
    g += '<path d="' + path(grid, h1) + '" fill="rgba(27,22,16,.10)" stroke="#1B1610" stroke-width="1.6"/>';
    g += '<path d="' + path(pv, h1) + '" fill="rgba(140,255,112,.55)" stroke="#5FD447" stroke-width="1.4"/>';
    g += '<line x1="0" x2="' + W + '" y1="' + Y(MRK) + '" y2="' + Y(MRK) + '" stroke="#E73146" stroke-width="1.4" stroke-dasharray="5 4"/>';
    [6, 12, 18].forEach(function (t) { g += '<text x="' + (X(t) + 3) + '" y="' + (H - 4) + '" font-size="10" fill="#8A847E" font-family="Inter,sans-serif">' + t + ':00</text>'; });
    g += '<line x1="' + X(h1) + '" x2="' + X(h1) + '" y1="0" y2="' + H + '" stroke="#CFCAC3" stroke-width="1"/>';
    svg.innerHTML = g;
  }
  var el = function (id) { return document.getElementById(id); };
  var fmt = function (n) { return Math.round(n).toLocaleString('sk-SK'); };
  function update(jitter) {
    var h = hourNow(), j = function (v) { return jitter ? v * (1 + (Math.random() - 0.5) * 0.03) : v; };
    var gr = j(grid(h)), p = pv(h) > 0 ? j(pv(h)) : 0;
    var bat = 88 - 22 * Math.max(0, Math.sin(Math.PI * (h - 8) / 12));
    var cost = 0, save = 0;
    for (var t = 0; t < h; t += 0.25) { cost += grid(t) * 0.25 * PRICE; save += pv(t) * 0.25 * PRICE; }
    el('exGrid').textContent = fmt(gr);
    el('exPv').textContent = fmt(p);
    el('exBat').textContent = Math.round(bat);
    el('exRes').textContent = fmt(Math.max(0, MRK - gr));
    el('exSave').textContent = fmt(save);
    el('exCost').textContent = fmt(cost);
    el('exDate').textContent = new Date().toLocaleDateString('sk-SK') + ' ' + new Date().toLocaleTimeString('sk-SK', { hour: '2-digit', minute: '2-digit' });
    draw(h);
  }
  update(false);
  if (!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    setInterval(function () { update(true); }, 3000);
  }
})();

/* balíky: predvyplnenie formulára */
document.querySelectorAll('[data-pkg]').forEach(function (b) {
  b.addEventListener('click', function () {
    var m = document.getElementById('fMsg'); if (!m) return;
    var line = 'Mám záujem o ponuku na balík ' + b.dataset.pkg + '.';
    var rest = m.value.replace(/^Mám záujem o ponuku na balík [^.]*\.\s*/, '');
    m.value = line + (rest ? '\n' + rest : '');
  });
});

// menu Články – zavrieť pri kliknutí mimo
(function () {
  var dd = document.querySelector('.nav-dd');
  if (!dd) return;
  document.addEventListener('click', function (e) { if (dd.open && !dd.contains(e.target)) dd.open = false; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') dd.open = false; });
})();

// hlavné menu – zavrieť pri kliknutí mimo alebo Esc
(function () {
  var mb = document.querySelector('.menu-btn'), nav = document.querySelector('.nav');
  if (!mb || !nav) return;
  function close() { nav.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); }
  document.addEventListener('click', function (e) { if (nav.classList.contains('open') && !nav.contains(e.target) && !mb.contains(e.target)) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();

// súhlas s cookies + Microsoft Clarity (načíta sa len po súhlase)
(function () {
  var KEY = 'agon-cookies';
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function loadClarity() {
    if (window.__clarityLoaded) return; window.__clarityLoaded = true;
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', '1027mwcotuw');
    window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
  }
  function banner() {
    if (document.getElementById('ck')) return;
    var d = document.createElement('div'); d.id = 'ck'; d.className = 'ck'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Súhlas s cookies');
    d.innerHTML = '<p><b>Pomôžte nám vylepšiť web.</b> So súhlasom použijeme analytické cookies Microsoft Clarity, aby sme videli, ako sa web používa (kliky, posúvanie). Žiadna reklama. <a href="ochrana-osobnych-udajov.html#cookies">Viac</a></p><div class="ck-b"><button type="button" class="btn btn-o" data-v="no">Odmietnuť</button><button type="button" class="btn btn-g" data-v="yes">Prijať</button></div>';
    document.body.appendChild(d);
    d.addEventListener('click', function (e) {
      var v = e.target.getAttribute && e.target.getAttribute('data-v'); if (!v) return;
      set(v); d.remove(); if (v === 'yes') loadClarity();
      else if (window.__clarityLoaded && window.clarity) window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' });
    });
  }
  var s = get();
  if (s === 'yes') loadClarity(); else if (s !== 'no') banner();
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-cookies]'); if (!a) return;
    e.preventDefault(); banner();
  });
})();
