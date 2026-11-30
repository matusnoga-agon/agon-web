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
    { k: ['cena', 'stoj', 'koľko', 'kolko', 'rozpočet', 'rozpocet', 'cenu'], a: 'Cena závisí od typu budovy, rozsahu a cieľov. Začíname testom komunikácie a návrhom, z ktorého dostanete rozpočet s jasným rozsahom. Nechajte mi e-mail alebo telefón a pripravíme orientačný rozpočet zdarma.' },
    { k: ['modbus', 'napoj', 'existuj', 'starý', 'stary', 'siemens', 'honeywell', 'integr'], a: 'Vo väčšine prípadov áno – cez Modbus TCP/RTU, M-Bus, DALI alebo digitálne a analógové signály. Pred záväznou ponukou to vždy overíme testom komunikácie.' },
    { k: ['fve', 'fotovolt', 'batér', 'bater', 'bess', 'solár', 'solar', 'nabíj', 'nabij', 'wallbox', 'špičk', 'spick'], a: 'Áno, riadime FVE, batérie a nabíjačky podľa spotreby budovy, rezervovanej kapacity a cien elektriny. Viac nájdete na stránke FVE a batérie.' },
    { k: ['smart', 'dom', 'byt', 'developer', 'rodinn'], a: 'Robíme aj smart home pre rodinné domy a developerské projekty. Radi vás privítame v showroome na adrese K cintorínu 2 v Závodí (Žilina).' },
    { k: ['licenc', 'mesačn', 'mesacn', 'poplat'], a: 'Riadenie beží bez mesačných licenčných poplatkov. Servis a monitoring si môžete objednať samostatne.' },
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
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();

document.querySelectorAll('.yt[data-yt]').forEach(function(b){b.addEventListener('click',function(){var f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+b.dataset.yt+'?autoplay=1&rel=0';f.title='Video Decathlon Pharos';f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;b.innerHTML='';b.appendChild(f);b.style.cursor='default'},{once:true})});

/* ---------- vizualizácia toku energie (úvod) ---------- */
(function () {
  var root = document.querySelector('[data-ev]');
  if (!root) return;
  var svg = root.querySelector('.ev-svg');
  var EN = document.documentElement.lang === 'en';
  // dir: out = z budovy do EMS (budova dodáva), in = z EMS do budovy (budova odoberá), '' = bez toku
  var S = [
    { id: 'noon', name: 'Poludnie', night: false, desc: 'Strecha obchodného centra vyrába viac, než centrum spotrebuje. EMS posiela prebytok do administratívy a nabíja batérie vo výrobe.',
      f: { A: 'out', B: 'in', C: 'in', G: '' }, v: { A: '+96 kW', B: '−42 kW', C: '−54 kW', G: '0 kW' },
      s: { A: 'FVE 182 kW · HVAC chladí', B: 'HVAC podľa CO₂ · čerpá prebytok', C: 'BESS sa nabíja' }, soc: [3, 2, 3], loc: 86 },
    { id: 'peak', name: 'Špička', night: false, desc: 'Popoludní hrozí prekročenie rezervovanej kapacity. Batérie vo výrobe a v administratíve pokryjú špičku obchodného centra – zo siete sa neodoberá viac, než treba.',
      f: { A: 'in', B: 'out', C: 'out', G: 'in' }, v: { A: '−118 kW', B: '+38 kW', C: '+64 kW', G: '−16 kW' },
      s: { A: 'HVAC na plný výkon · orezaná špička', B: 'BESS sa vybíja', C: 'BESS sa vybíja' }, soc: [3, 2, 2], loc: 91 },
    { id: 'night', name: 'Noc', night: true, desc: 'V noci je elektrina najlacnejšia. EMS nabije batérie zo siete a budovy prejdú do útlmu – vetranie a kúrenie bežia len tam, kde treba.',
      f: { A: 'in', B: 'in', C: 'in', G: 'out' }, v: { A: '−12 kW', B: '−20 kW', C: '−48 kW', G: '+80 kW' },
      s: { A: 'Útlm · HVAC v nočnom režime', B: 'BESS sa nabíja · lacná tarifa', C: 'BESS sa nabíja · lacná tarifa' }, soc: [1, 4, 4], loc: 12 },
    { id: 'export', name: 'Prebytok', night: false, desc: 'Víkend, batérie sú plné a všetky strechy vyrábajú. EMS predá prebytok do siete za najlepšiu cenu.',
      f: { A: 'out', B: 'out', C: 'out', G: 'in' }, v: { A: '+120 kW', B: '+18 kW', C: '+92 kW', G: '−230 kW' },
      s: { A: 'FVE na maxime · BESS plná', B: 'Víkendový útlm', C: 'FVE na maxime · BESS plná' }, soc: [5, 5, 5], loc: 100 }
  ];
  if (EN) {
    var en = [
      ['Midday', 'The shopping centre roof produces more than the centre consumes. The EMS sends the surplus to the office building and charges the batteries at the plant.', { A: 'PV 182 kW · HVAC cooling', B: 'HVAC by CO₂ · using surplus', C: 'BESS charging' }],
      ['Peak', 'In the afternoon the reserved capacity is at risk. Batteries at the plant and office cover the shopping centre peak – no more is drawn from the grid than needed.', { A: 'HVAC at full power · peak shaved', B: 'BESS discharging', C: 'BESS discharging' }],
      ['Night', 'At night electricity is cheapest. The EMS charges the batteries from the grid and the buildings go into setback – ventilation and heating run only where needed.', { A: 'Setback · HVAC night mode', B: 'BESS charging · cheap tariff', C: 'BESS charging · cheap tariff' }],
      ['Surplus', 'Weekend, batteries are full and all roofs are producing. The EMS sells the surplus to the grid at the best price.', { A: 'PV at maximum · BESS full', B: 'Weekend setback', C: 'PV at maximum · BESS full' }]
    ];
    S.forEach(function (x, i) { x.name = en[i][0]; x.desc = en[i][1]; x.s = en[i][2]; });
  }
  var tabs = root.querySelector('.ev-tabs'), cur = 0, timer;
  S.forEach(function (x, i) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = x.name;
    b.addEventListener('click', function () { show(i); restart(); });
    tabs.appendChild(b);
  });
  var R = 26, LEN = 2 * Math.PI * R;
  function show(i) {
    cur = i; var x = S[i];
    tabs.querySelectorAll('button').forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    ['A', 'B', 'C', 'G'].forEach(function (k) {
      svg.querySelectorAll('.f-' + k).forEach(function (p) { p.classList.remove('in', 'out'); if (x.f[k]) p.classList.add(x.f[k]); });
      svg.querySelectorAll('[data-v="' + k + '"]').forEach(function (t) { t.textContent = x.v[k]; });
      root.querySelectorAll('[data-pv="' + k + '"]').forEach(function (t) { t.textContent = x.v[k]; });
      root.querySelectorAll('[data-ps="' + k + '"]').forEach(function (t) { t.textContent = x.s[k] || ''; });
    });
    svg.classList.toggle('night', x.night);
    svg.querySelectorAll('.bess').forEach(function (b) {
      var n = x.soc[+b.dataset.b];
      b.querySelectorAll('.soc').forEach(function (s) { s.classList.toggle('on', +s.dataset.k < n); });
    });
    root.querySelector('.ev-desc').textContent = x.desc;
    root.querySelector('[data-cap]').textContent = x.name;
    root.querySelector('.ev-kpi .fg').style.strokeDashoffset = LEN * (1 - x.loc / 100);
    root.querySelector('[data-loc]').textContent = x.loc + ' %';
  }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function restart() { clearInterval(timer); if (!reduce) timer = setInterval(function () { show((cur + 1) % S.length); }, 6000); }
  root.querySelector('.ev-kpi .fg').style.strokeDasharray = LEN;
  show(0); restart();
})();
