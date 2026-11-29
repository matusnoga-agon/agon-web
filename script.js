(function () {
  'use strict';
  var EN = document.documentElement.lang === 'en';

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
    var types = EN ? {
      retail: { label: 'Retail / shopping centre', tip: 'simultaneous heating and cooling, ventilation by CO₂ and opening hours, skylights and lighting.' },
      office: { label: 'Office', tip: 'zones by occupancy, office schedules, heat recovery and fan coils.' },
      hotel: { label: 'Hotel', tip: 'rooms by occupancy, domestic hot water, boiler room and weather-compensated control.' },
      industry: { label: 'Industry', tip: 'compressors, peak demand, solar PV with battery and control by electricity prices.' }
    } : {
      retail: { label: 'Retail / OC', tip: 'súbeh kúrenia a chladenia, VZT podľa CO₂ a otváracích hodín, svetlíky a osvetlenie.' },
      office: { label: 'Administratíva', tip: 'zóny podľa obsadenosti, rozvrhy kancelárií, rekuperácia a fancoily.' },
      hotel: { label: 'Hotel', tip: 'izby podľa obsadenosti, príprava TÚV, kotolňa a ekvitermické riadenie.' },
      industry: { label: 'Priemysel', tip: 'kompresory, výkonové špičky, FVE s batériou a riadenie podľa cien elektriny.' }
    };
    // KALIBRÁCIA: rozsah úspor a váha systémov – upravte podľa vlastných projektov
    var MIN = 0.15, MAX = 0.30, BASE = 0.4, PER_SYSTEM = 0.12;

    var state = { type: 'retail', cost: 150000, sys: { kur: true, chl: true, vzt: true, osv: false, fve: false } };
    var fmt = EN ? function (n) { return '€' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); } : function (n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €'; };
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
  var answers = EN ? [
    { k: ['price', 'cost', 'how much', 'budget', 'quote'], a: 'The price depends on the type of building, the scope and your goals. We start with a communication test and a design, from which you get a budget with a clear scope. Leave me your e-mail or phone number and we will prepare an indicative budget free of charge.' },
    { k: ['modbus', 'connect', 'existing', 'old', 'siemens', 'honeywell', 'integrat'], a: 'In most cases, yes – via Modbus TCP/RTU, M-Bus, DALI or digital and analogue signals. We always verify this with a communication test before a binding quote.' },
    { k: ['solar', 'pv', 'photovolt', 'battery', 'batteries', 'bess', 'charg', 'wallbox', 'peak'], a: 'Yes, we control solar PV, batteries and chargers based on building consumption, reserved capacity and electricity prices. You will find more on the Solar PV & batteries page.' },
    { k: ['smart', 'home', 'house', 'apartment', 'flat', 'developer', 'family'], a: 'We also do smart homes for family houses and residential developments. We would be happy to welcome you to our showroom at K cintorínu 2 in Závodie (Žilina, Slovakia).' },
    { k: ['licen', 'monthly', 'subscription', 'fee'], a: 'The controls run without monthly licence fees. Service and monitoring can be ordered separately.' },
    { k: ['consult', 'meet', 'appointment', 'survey', 'visit', 'call', 'contact'], a: 'Great! Send me your e-mail or phone number here and we will get back to you within 24 hours with a date. Or call ' + PHONE + '. The consultation takes 60 minutes and is free.' }
  ] : [
    { k: ['cena', 'stoj', 'koľko', 'kolko', 'rozpočet', 'rozpocet', 'cenu'], a: 'Cena závisí od typu budovy, rozsahu a cieľov. Začíname testom komunikácie a návrhom, z ktorého dostanete rozpočet s jasným rozsahom. Nechajte mi e-mail alebo telefón a pripravíme orientačný rozpočet zdarma.' },
    { k: ['modbus', 'napoj', 'existuj', 'starý', 'stary', 'siemens', 'honeywell', 'integr'], a: 'Vo väčšine prípadov áno – cez Modbus TCP/RTU, M-Bus, DALI alebo digitálne a analógové signály. Pred záväznou ponukou to vždy overíme testom komunikácie.' },
    { k: ['fve', 'fotovolt', 'batér', 'bater', 'bess', 'solár', 'solar', 'nabíj', 'nabij', 'wallbox', 'špičk', 'spick'], a: 'Áno, riadime FVE, batérie a nabíjačky podľa spotreby budovy, rezervovanej kapacity a cien elektriny. Viac nájdete na stránke FVE a batérie.' },
    { k: ['smart', 'dom', 'byt', 'developer', 'rodinn'], a: 'Robíme aj smart home pre rodinné domy a developerské projekty. Radi vás privítame v showroome na adrese K cintorínu 2 v Závodí (Žilina).' },
    { k: ['licenc', 'mesačn', 'mesacn', 'poplat'], a: 'Riadenie beží bez mesačných licenčných poplatkov. Servis a monitoring si môžete objednať samostatne.' },
    { k: ['konzult', 'stretn', 'termín', 'termin', 'obhliad', 'zavolaj', 'kontakt'], a: 'Výborne! Napíšte mi sem e-mail alebo telefón a do 24 hodín sa ozveme s termínom. Alebo volajte ' + PHONE + '. Konzultácia trvá 60 minút a je zdarma.' }
  ];
  var quick = EN ? ['How much does a BMS cost?', 'Can you connect our existing system?', 'Do you also do solar PV and batteries?', 'I want a consultation'] : ['Koľko stojí BMS?', 'Napojíte náš existujúci systém?', 'Riešite aj FVE a batérie?', 'Chcem konzultáciu'];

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
    t.innerHTML = '<span class="typing" aria-label="' + (EN ? 'typing' : 'píše') + '"><i></i><i></i><i></i></span>';
    log.appendChild(t); log.scrollTop = log.scrollHeight;
    setTimeout(function () { t.textContent = text; log.scrollTop = log.scrollHeight; }, 700);
  }
  function answer(q) {
    var s = q.toLowerCase();
    var contact = /[^\s@]+@[^\s@]+\.[^\s@]+/.test(q) || /(\+?\d[\d\s]{7,})/.test(q);
    if (contact) {
      sendForm('chat', { sprava: q, stranka: location.pathname });
      return EN ? 'Thank you, I have your contact. We will get back to you within 24 hours.' : 'Ďakujem, kontakt mám. Ozveme sa vám do 24 hodín.';
    }
    for (var i = 0; i < answers.length; i++) {
      for (var j = 0; j < answers[i].k.length; j++) { if (s.indexOf(answers[i].k[j]) !== -1) return answers[i].a; }
    }
    return EN ? 'Our engineer is the best person to answer this. Leave me your e-mail or phone number and we will get back to you, or call ' + PHONE + '.' : 'Na toto vám najlepšie odpovie náš technik. Nechajte mi e-mail alebo telefón a ozveme sa, prípadne volajte ' + PHONE + '.';
  }
  function ask(q) { add(q, 'me'); reply(answer(q)); }

  if (panel) {
    document.querySelectorAll('[data-chat]').forEach(function (b) {
      b.addEventListener('click', function () {
        var open = panel.classList.toggle('open');
        if (open && !log.children.length) add(EN ? 'Hello, I am the AGON assistant. I can help with BMS, EMS, HVAC controls, energy and smart home. What are you working on?' : 'Dobrý deň, som asistent AGON. Pomôžem s BMS, EMS, MaR, energiou aj smart home. Čo riešite?', 'bot');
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
