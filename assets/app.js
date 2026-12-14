/* Auskommen · five screens, three languages, everything on the device. */
(function () {
  'use strict';

  var BRAND = 'Bianca';              // the app name lives here, in manifest.webmanifest and as the static fallback in index.html
  var core = window.GeldCore;
  var LANG = window.AUSKOMMEN_LANG;
  var STORE = 'auskommen.v1';
  var OLD_STORE = 'flousy.v1';

  var LANDS = [
    { c: 'BW', ar: 'بادن-فورتمبيرغ', en: 'Baden-Württemberg', de: 'Baden-Württemberg' },
    { c: 'BY', ar: 'بافاريا', en: 'Bavaria', de: 'Bayern' },
    { c: 'BE', ar: 'برلين', en: 'Berlin', de: 'Berlin' },
    { c: 'BB', ar: 'براندنبورغ', en: 'Brandenburg', de: 'Brandenburg' },
    { c: 'HB', ar: 'بريمن', en: 'Bremen', de: 'Bremen' },
    { c: 'HH', ar: 'هامبورغ', en: 'Hamburg', de: 'Hamburg' },
    { c: 'HE', ar: 'هيسن', en: 'Hesse', de: 'Hessen' },
    { c: 'MV', ar: 'مكلنبورغ-فوربومرن', en: 'Mecklenburg-Western Pomerania', de: 'Mecklenburg-Vorpommern' },
    { c: 'NI', ar: 'ساكسونيا السفلى', en: 'Lower Saxony', de: 'Niedersachsen' },
    { c: 'NW', ar: 'شمال الراين-فستفاليا', en: 'North Rhine-Westphalia', de: 'Nordrhein-Westfalen' },
    { c: 'RP', ar: 'راينلاند-بالاتينات', en: 'Rhineland-Palatinate', de: 'Rheinland-Pfalz' },
    { c: 'SL', ar: 'سارلاند', en: 'Saarland', de: 'Saarland' },
    { c: 'SN', ar: 'ساكسونيا', en: 'Saxony', de: 'Sachsen' },
    { c: 'ST', ar: 'ساكسونيا-أنهالت', en: 'Saxony-Anhalt', de: 'Sachsen-Anhalt' },
    { c: 'SH', ar: 'شليسفيغ-هولشتاين', en: 'Schleswig-Holstein', de: 'Schleswig-Holstein' },
    { c: 'TH', ar: 'تورينغن', en: 'Thuringia', de: 'Thüringen' }
  ];

  var CATS = ['food', 'transport', 'rent', 'bills', 'insurance', 'other'];

  function svg(inner, cls) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"' +
      (cls ? ' class="' + cls + '"' : '') + ' aria-hidden="true">' + inner + '</svg>';
  }

  var ICON = {
    food: svg('<path d="M4 9h16l-1.4 9.2a1 1 0 0 1-1 .8H6.4a1 1 0 0 1-1-.8L4 9z"/><path d="M8.5 9V7a3.5 3.5 0 0 1 7 0v2"/>'),
    transport: svg('<rect x="4" y="4" width="16" height="12" rx="2.5"/><path d="M4 11h16"/><circle cx="8" cy="19" r="1.6"/><circle cx="16" cy="19" r="1.6"/>'),
    rent: svg('<path d="M4 11.2 12 4l8 7.2"/><path d="M6.2 10.5V20h11.6v-9.5"/><path d="M10 20v-5h4v5"/>'),
    bills: svg('<path d="M13.2 3 6 13.2h4.6L10 21l7.2-10.4h-4.6L13.2 3z"/>'),
    insurance: svg('<path d="M12 3.5 19 6v5.6c0 4.6-2.9 7.6-7 8.9-4.1-1.3-7-4.3-7-8.9V6l7-2.5z"/><path d="m9 12 2 2 4-4"/>'),
    other: svg('<circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/>'),
    navSalary: svg('<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10.5h18"/><path d="M16.5 15h1.5"/>'),
    navSpend: svg('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9.5 8.5h5M9.5 12.5h5"/>'),
    navMonth: svg('<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
    navYear: svg('<path d="M4 20v-8M10 20V5M16 20v-6"/><path d="M3 20h18"/>'),
    navLaw: svg('<path d="M4 6a3 3 0 0 1 3-3h13v15H7a3 3 0 0 0-3 3z"/><path d="M4 6v15"/>'),
    navTools: svg('<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><path d="M17 13.5v7M13.5 17h7"/>'),
    scales: svg('<path d="M12 3v17"/><path d="M6 20.5h12"/><path d="M4 7h16"/><path d="M7.2 7 4 13.2a3.2 3.2 0 0 0 6.4 0z"/><path d="M16.8 7 13.6 13.2a3.2 3.2 0 0 0 6.4 0z"/>')
  };

  /* ---------------- state ---------------- */

  function defaults() {
    return {
      lang: 'ar',
      tab: 'salary',
      salary: { gross: 3500, stkl: 1, land: 'NW', kirche: false, kids: 0, zusatz: 2.9 },
      extra: 0,
      bills: [],
      entries: [],
      overview: 'month',
      nb: { periodEnd: '', received: '', advance: '', total: '', area: '', units: '', heatShare: '', co2: '', lines: {}, keys: {}, checked: false },
      rv: { pension: '', gross: '', gaps: 0, early: 0 },
      el: { net: '', sib: false, plus: false },
      wn: { target: '' },
      ab: { amount: '', salary: '' },
      mj: { gross: '' },
      ct: [],
      // exactly what the user typed when it could not be read as a number:
      // kept, shown again with its error, never turned into a different number
      raw: { gross: '', zusatz: '', ctMonths: '', ctNotice: '' },
      // the last text typed in a numeric field, so a reload shows it in the
      // app's number format instead of a bare 1234,5
      txt: {}
    };
  }

  function merge(o) {
    var d = defaults();
    d.salary = Object.assign(d.salary, o.salary || {});
    d.extra = Number(o.extra) || 0;
    d.bills = Array.isArray(o.bills) ? o.bills : [];
    d.entries = Array.isArray(o.entries) ? o.entries : [];
    d.lang = LANG[o.lang] ? o.lang : d.lang;
    d.tab = o.tab || d.tab;
    d.overview = o.overview === 'year' ? 'year' : 'month';
    d.nb = Object.assign(d.nb, o.nb || {});
    d.rv = Object.assign(d.rv, o.rv || {});
    d.el = Object.assign(d.el, o.el || {});
    d.wn = Object.assign(d.wn, o.wn || {});
    d.ab = Object.assign(d.ab, o.ab || {});
    d.mj = Object.assign(d.mj, o.mj || {});
    d.raw = Object.assign(d.raw, o.raw || {});
    d.txt = Object.assign(d.txt, o.txt || {});
    d.ct = Array.isArray(o.ct) ? o.ct : [];
    // older rows could be saved with "-" as the name; give them a real label, drop nothing
    d.ct.forEach(function (c, i) {
      if (!c || typeof c !== 'object') return;
      var n = String(c.name == null ? '' : c.name).trim();
      if (n === '' || n === '-') {
        var lbl = (LANG[d.lang] && LANG[d.lang]['ct.defaultName']) || 'Vertrag';
        c.name = lbl + ' ' + (i + 1);
      }
    });
    return d;
  }

  var S = (function load() {
    try {
      var v2 = localStorage.getItem(STORE);
      if (v2) return merge(JSON.parse(v2));
      var v1 = localStorage.getItem(OLD_STORE);
      if (v1) {
        var o = JSON.parse(v1);
        var d = defaults();
        d.salary = Object.assign(d.salary, o.salary || {});
        d.extra = Number(o.extra) || 0;
        d.entries = Array.isArray(o.entries) ? o.entries : [];
        d.lang = LANG[o.lang] ? o.lang : d.lang;
        d.tab = ['salary', 'spend', 'month'].indexOf(o.tab) >= 0 ? o.tab : 'salary';
        var fixed = o.fixed || {};
        Object.keys(fixed).forEach(function (k) {
          var v = Number(fixed[k]) || 0;
          if (v > 0) {
            d.bills.push({ id: 'b' + k, name: '', cat: k, amount: v, day: 1, paid: {} });
          }
        });
        return d;
      }
    } catch (e) { /* private mode */ }
    return defaults();
  })();

  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { /* ignore */ }
  }

  /* ---------------- text + numbers ---------------- */

  function t(key, vars) {
    var pack = LANG[S.lang] || LANG.en;
    var s = pack[key] !== undefined ? pack[key] : (LANG.en[key] !== undefined ? LANG.en[key] : key);
    if (vars) {
      Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
    }
    return s;
  }

  var NUM_LOCALE = { ar: 'de-DE', en: 'de-DE', de: 'de-DE' };   // one convention in every language: 2.333,25
  var DATE_LOCALE = { ar: 'ar-EG-u-nu-latn', en: 'en-GB', de: 'de-DE' };

  function num(v, dec) {
    if (dec === undefined) dec = 2;
    return (Number(v) || 0).toLocaleString(NUM_LOCALE[S.lang], { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  function pct(v, dec) { return num(v, dec === undefined ? 1 : dec) + '\u00a0%'; }
  // What an input field shows: no thousands dots while editing, German decimal comma.
  function ival(v) {
    if (v === '' || v === null || v === undefined) return '';
    var n = core.parseNum(v);
    if (!isFinite(n)) return '';
    return String(Math.round(n * 10000) / 10000).replace('.', ',');
  }
  // A number the way the rest of the app shows it: thousands dots, a comma before
  // the decimals. The decimals are the ones that were typed, so 3500 reads 3.500
  // and 1.234,50 keeps its two places.
  function fmtTyped(text) {
    var s = String(text == null ? '' : text).trim();
    if (!s) return '';
    var n = core.parseNum(s);
    if (!isFinite(n)) return s;
    var dec = 0;
    var m = s.match(/,([0-9]+)$/);
    if (m) dec = m[1].length;
    else {
      m = s.match(/\.([0-9]+)$/);
      if (m && !/^[0-9]{1,3}\.[0-9]{3}$/.test(s.replace(/[^0-9.]/g, ''))) dec = m[1].length;
    }
    if (dec > 4) dec = 4;
    return n.toLocaleString(NUM_LOCALE[S.lang], { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  // What a numeric field shows when it is not being edited: the unreadable text
  // exactly as it was typed, otherwise the last typed text in that format.
  function fval(key, v) {
    if (S.raw && S.raw[key]) return S.raw[key];
    return fmtTyped((S.txt && S.txt[key]) || ival(v));
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function catName(c) { return t('cat.' + c); }
  function landName(code) {
    var l = LANDS.filter(function (x) { return x.c === code; })[0] || LANDS[9];
    return l[S.lang] || l.en;
  }

  function todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function monthKey() { return todayKey().slice(0, 7); }
  function daysInMonth() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); }
  function dayOfMonth() { return new Date().getDate(); }

  function monthLabel(key) {
    var p = key.split('-');
    var d = new Date(Number(p[0]), Number(p[1]) - 1, 1);
    return d.toLocaleDateString(DATE_LOCALE[S.lang], { month: 'long', year: 'numeric' });
  }
  function dayLabel(key) {
    var p = key.split('-');
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    return d.toLocaleDateString(DATE_LOCALE[S.lang], { day: 'numeric', month: 'short' });
  }
  var MONTH_ABBR = {
    ar: ['ينا', 'فبر', 'مار', 'أبر', 'ماي', 'يون', 'يول', 'أغس', 'سبت', 'أكت', 'نوف', 'ديس'],
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    de: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez']
  };
  function monthShort(m) {
    return (MONTH_ABBR[S.lang] || MONTH_ABBR.en)[m];
  }

  /* ---------------- maths ---------------- */

  function result() {
    return core.computeSalary({
      grossMonthly: Number(S.salary.gross) || 0,
      steuerklasse: Number(S.salary.stkl) || 1,
      bundesland: S.salary.land,
      kirche: !!S.salary.kirche,
      children: Number(S.salary.kids) || 0,
      childrenUnder25: Number(S.salary.kids) || 0,
      zusatzbeitrag: (Number(S.salary.zusatz) || 0) / 100
    });
  }

  function entriesOfMonth(key) {
    return S.entries.filter(function (e) { return e.date.slice(0, 7) === key; });
  }

  function billsTotal() {
    return S.bills.reduce(function (s, b) { return s + (Number(b.amount) || 0); }, 0);
  }

  function byCat(entries) {
    var out = {};
    CATS.forEach(function (c) { out[c] = 0; });
    entries.forEach(function (e) { out[e.cat] = (out[e.cat] || 0) + (Number(e.amount) || 0); });
    S.bills.forEach(function (b) { out[b.cat] = (out[b.cat] || 0) + (Number(b.amount) || 0); });
    return out;
  }

  function money() {
    var r = result();
    var salaryNet = r.monthly.net;
    var extra = Number(S.extra) || 0;
    var income = salaryNet + extra;
    var bills = billsTotal();
    var entries = entriesOfMonth(monthKey());
    var variable = entries.reduce(function (s, e) { return s + (Number(e.amount) || 0); }, 0);
    var spent = bills + variable;
    var todaySpent = entries.filter(function (e) { return e.date === todayKey(); })
      .reduce(function (s, e) { return s + (Number(e.amount) || 0); }, 0);
    return {
      r: r, salaryNet: salaryNet, extra: extra, income: income,
      bills: bills, variable: variable, spent: spent, saved: income - spent,
      dayBudget: Math.max(0, income - bills) / daysInMonth(),
      todaySpent: todaySpent
    };
  }

  function yearData() {
    var y = new Date().getFullYear();
    var r = result();
    var income = r.monthly.net + (Number(S.extra) || 0);
    var bills = billsTotal();
    var months = [];
    for (var m = 0; m < 12; m++) {
      var key = y + '-' + String(m + 1).padStart(2, '0');
      var es = entriesOfMonth(key);
      var spent = bills + es.reduce(function (s, e) { return s + (Number(e.amount) || 0); }, 0);
      var has = es.length > 0 || key === monthKey();
      months.push({ m: m, key: key, has: has, spent: spent, income: income, saved: income - spent, count: es.length });
    }
    var live = months.filter(function (x) { return x.has; });
    var totalSpent = live.reduce(function (s, x) { return s + x.spent; }, 0);
    var totalIncome = live.reduce(function (s, x) { return s + x.income; }, 0);
    var best = live.slice().sort(function (a, b) { return b.saved - a.saved; })[0];
    var worst = live.slice().sort(function (a, b) { return a.saved - b.saved; })[0];
    return {
      year: y, months: months, live: live,
      spent: totalSpent, income: totalIncome, saved: totalIncome - totalSpent,
      rate: totalIncome > 0 ? (totalIncome - totalSpent) / totalIncome * 100 : 0,
      best: best, worst: worst
    };
  }

  var MOD = window.AUSKOMMEN_MODULES;

  /* ---------------- overview: month and year behind one switch ---------------- */

  function overviewSwitch() {
    var mk = S.overview !== 'year';
    return '<div class="segmented two" id="ovSwitch" style="margin:6px 0 12px">' +
      '<button type="button" data-ov="month" class="' + (mk ? 'is-on' : '') + '">' + esc(t('nav.month')) + '</button>' +
      '<button type="button" data-ov="year" class="' + (!mk ? 'is-on' : '') + '">' + esc(t('nav.year')) + '</button>' +
    '</div>';
  }

  function renderOverview() {
    if (S.overview === 'year') renderYear(overviewSwitch());
    else renderMonth(overviewSwitch());
    var scr = document.querySelector('#app .screen');
    if (scr && T2) {
      var card = T2.deadlineCard(S.lang, S);
      var last = scr.lastElementChild;
      if (last && last.classList && last.classList.contains('disclaimer')) last.insertAdjacentHTML('beforebegin', card);
      else scr.insertAdjacentHTML('beforeend', card);
    }
  }

  /* ---------------- shell ---------------- */

  var app = document.getElementById('app');
  var tabbar = document.getElementById('tabbar');
  var appName = document.getElementById('appName');
  var appTag = document.getElementById('appTag');
  var markSlot = document.getElementById('brandMark');

  var TABS = [
    ['salary', ICON.navSalary],
    ['spend', ICON.navSpend],
    ['overview', ICON.navMonth]
  ];
  var T2 = window.AUSKOMMEN_T2UI;

  // The menu is a screen of its own, so it has to give back the one it covered.
  // The previous screen lives in this closure, never in S, so save() cannot write it.
  var prevTab = null;
  function openMenu() {
    if (S.tab !== 'menu') { prevTab = S.tab; S.tab = 'menu'; }
  }
  function closeMenu() {
    S.tab = (prevTab && prevTab !== 'menu') ? prevTab : 'salary';
    prevTab = null;
  }

  var menuBtn = document.getElementById('menuBtn');
  if (menuBtn) menuBtn.addEventListener('click', function () {
    if (S.tab === 'menu') closeMenu(); else openMenu();
    render();
  });

  document.addEventListener('change', function (ev) {
    var k = ev.target && ev.target.getAttribute && ev.target.getAttribute('data-t2');
    if (!k) return;
    var parts = k.split('.'), obj = S;
    for (var i = 0; i < parts.length - 1; i++) { obj[parts[i]] = obj[parts[i]] || {}; obj = obj[parts[i]]; }
    var numEl = ev.target.dataset && ('num' in ev.target.dataset);
    obj[parts[parts.length - 1]] = ev.target.type === 'checkbox' ? ev.target.checked
      : (numEl ? fmtTyped(ev.target.value) : ev.target.value);
    save(); render();
  });

  // Numeric fields: what is typed stays exactly as typed while the field has
  // focus, and shows the app's number format once it is left. Text that cannot
  // be read as a number is never touched here; it stays as typed with its error.
  document.addEventListener('input', function (ev) {
    var el = ev.target;
    if (!el || !el.dataset || !('num' in el.dataset) || !el.id) return;
    S.txt[el.id] = el.value;
  }, true);
  document.addEventListener('blur', function (ev) {
    var el = ev.target;
    if (!el || !el.dataset || !('num' in el.dataset) || !el.id) return;
    if (S.raw && S.raw[el.id]) return;
    var f = fmtTyped(el.value);
    if (f !== el.value) el.value = f;
    if (f) S.txt[el.id] = f;
    save();
  }, true);

  document.addEventListener('click', function (ev) {
    var del = ev.target.closest && ev.target.closest('[data-ctdel]');
    if (!del) return;
    var id = del.getAttribute('data-ctdel');
    S.ct = (S.ct || []).filter(function (c) { return c.id !== id; });
    save(); render();
  });

  function render() {
    var rtl = S.lang === 'ar';
    document.documentElement.lang = S.lang;
    document.documentElement.dir = rtl ? 'rtl' : 'ltr';
    appName.textContent = BRAND;
    appTag.textContent = t('app.tag');
    document.title = BRAND + ' · ' + t('app.tag');
    if (markSlot) markSlot.innerHTML = ICON.scales;
    Array.prototype.forEach.call(document.querySelectorAll('[data-lang]'), function (b) {
      b.classList.toggle('is-on', b.dataset.lang === S.lang);
    });
    var active = TABS.some(function (tb) { return tb[0] === S.tab; }) ? S.tab : '';
    tabbar.innerHTML = TABS.map(function (tab) {
      var on = active === tab[0];
      return '<button role="tab" class="tab' + (on ? ' is-on' : '') + '" data-screen="' + tab[0] + '" aria-selected="' + on + '">' +
        tab[1] + '<span>' + esc(t('nav.' + tab[0])) + '</span></button>';
    }).join('');
    if (S.tab === 'salary') renderSalary();
    else if (S.tab === 'spend') renderSpend();
    else if (S.tab === 'overview') renderOverview();
    else if (S.tab === 'tools') app.innerHTML = MOD.renderTools({ lang: S.lang, state: S });
    else if (S.tab === 'nebenkosten') { app.innerHTML = MOD.renderNebenkosten({ lang: S.lang, state: S.nb }); bindModules(); }
    else if (S.tab === 'pension') { app.innerHTML = MOD.renderPension({ lang: S.lang, state: S.rv }); bindModules(); }
    else if (S.tab === 'tax') { app.innerHTML = window.AUSKOMMEN_TAXUI.render({ lang: S.lang, state: S }); }
    else if (S.tab === 'menu') { app.innerHTML = T2.renderMenu({ lang: S.lang, state: S }); }
    else if (S.tab === 'elterngeld') { app.innerHTML = T2.renderElterngeld({ lang: S.lang, state: S }); }
    else if (S.tab === 'wunsch') { app.innerHTML = T2.renderWunsch({ lang: S.lang, state: S }); }
    else if (S.tab === 'abfindung') { app.innerHTML = T2.renderAbfindung({ lang: S.lang, state: S }); }
    else if (S.tab === 'minijob') { app.innerHTML = T2.renderMinijob({ lang: S.lang, state: S }); }
    else if (S.tab === 'vertraege') { app.innerHTML = T2.renderVertraege({ lang: S.lang, state: S }); bindContracts(); }
    else renderLaw();
    save();
  }

  /* ---------------- 1. salary ---------------- */

  function bracketStrip(r) {
    var zones = core.zones();
    var now = r.detail.zone;
    var bars = zones.map(function (z) {
      var cls = z.n === now ? ' now' : (z.n < now ? ' done' : '');
      return '<span class="zone' + cls + '"></span>';
    }).join('');
    var legend = zones.map(function (z) { return '<span>' + z.rate + '%</span>'; }).join('');
    return '<div class="strip">' + bars + '</div><div class="strip-legend">' + legend + '</div>';
  }

  function renderSalary() {
    var r = result();
    var sk = Number(S.salary.stkl) || 1;

    var stklButtons = [1, 2, 3, 4, 5, 6].map(function (n) {
      return '<button type="button" data-stkl="' + n + '" class="' + (n === sk ? 'is-on' : '') + '">' +
        ['I', 'II', 'III', 'IV', 'V', 'VI'][n - 1] + '</button>';
    }).join('');

    var landOptions = LANDS.map(function (l) {
      return '<option value="' + l.c + '"' + (l.c === S.salary.land ? ' selected' : '') + '>' + esc(landName(l.c)) + '</option>';
    }).join('');

    app.innerHTML =
      '<section class="screen is-active">' +
        '<div class="hero">' +
          '<p class="hero-label">' + esc(t('salary.net')) + '</p>' +
          '<p class="hero-value"><span id="netHero">' + num(r.monthly.net) + '</span> <span class="cur">€</span></p>' +
          '<p class="hero-sub" id="netSub">' + esc(t('salary.netSub', { gross: num(r.monthly.gross), annual: num(r.annual.net) })) + '</p>' +
          '<div class="hero-split">' +
            '<div><span id="dedHero">' + num(r.monthly.deductions) + ' €</span><small>' + esc(t('salary.deducted')) + '</small></div>' +
            '<div><span id="pctHero">' + pct(r.detail.effectiveTotalRate * 100) + '</span><small>' + esc(t('salary.pctOfGross')) + '</small></div>' +
          '</div>' +
        '</div>' +

        '<div class="card">' +
          '<label class="field"><span class="field-label">' + esc(t('salary.gross')) + '</span>' +
            '<div class="money-input"><input data-num id="gross" type="text" inputmode="decimal" value="' + esc(fval('gross', S.salary.gross)) + '"><span class="suffix">€</span></div>' +
            '<p class="hint fielderr" id="grossErr"' + (S.raw.gross ? '' : ' hidden') + '>' + (S.raw.gross ? esc(t('err.number')) : '') + '</p>' +
          '</label>' +
          '<div class="field"><span class="field-label">' + esc(t('salary.taxclass')) + '</span>' +
            '<div class="segmented" id="stklGroup">' + stklButtons + '</div>' +
            '<p class="hint">' + esc(t('stkl.' + sk)) + '</p>' +
          '</div>' +
          '<label class="field"><span class="field-label">' + esc(t('salary.state')) + '</span><select id="land">' + landOptions + '</select></label>' +
          '<div class="field row"><div><span class="field-label">' + esc(t('salary.church')) + '</span><p class="hint">' + esc(t('salary.churchHint')) + '</p></div>' +
            '<label class="switch"><input type="checkbox" id="kirche"' + (S.salary.kirche ? ' checked' : '') + '><span></span></label></div>' +
          '<div class="field row"><div><span class="field-label">' + esc(t('salary.kids')) + '</span><p class="hint">' + esc(t('salary.kidsHint')) + '</p></div>' +
            '<div class="stepper"><button type="button" id="kidsMinus" aria-label="−">−</button><span id="kidsValue">' + (Number(S.salary.kids) || 0) + '</span><button type="button" id="kidsPlus" aria-label="+">+</button></div></div>' +
          '<label class="field"><span class="field-label">' + esc(t('salary.zusatz')) + '</span>' +
            '<div class="money-input small"><input data-num id="zusatz" type="text" inputmode="decimal" value="' + esc(fval('zusatz', S.salary.zusatz)) + '"><span class="suffix">%</span></div>' +
            '<p class="hint fielderr" id="zusatzErr"' + (S.raw.zusatz ? '' : ' hidden') + '>' + (S.raw.zusatz ? esc(t('err.number')) : '') + '</p>' +
            '<p class="hint">' + esc(t('salary.zusatzHint')) + '</p></label>' +
        '</div>' +

        '<div class="card">' +
          '<h2>' + esc(t('salary.bracket')) + '</h2>' +
          bracketStrip(r) +
          '<p class="strip-note" id="stripNote"></p>' +
        '</div>' +

        '<div class="card"><h2>' + esc(t('salary.breakdown')) + '</h2><ul class="breakdown" id="breakdown"></ul>' +
          '<div class="total-row"><span>' + esc(t('salary.net2')) + '</span><strong><span id="netTotal">' + num(r.monthly.net) + '</span> €</strong></div></div>' +

        '<div class="card muted" id="warnCard" hidden><p id="warnText"></p></div>' +

        '<div class="card"><h2>' + esc(t('salary.trail')) + '</h2><ul class="trail" id="trail"></ul></div>' +

        '<div class="card"><h2>' + esc(t('salary.why')) + '</h2><p class="hint" style="margin-top:0">' + esc(t('salary.whyBody')) + '</p>' +
          '<button class="link-row" data-go="law">' + esc(t('salary.lawLink')) + '<span class="chev">›</span></button></div>' +

        '<p class="disclaimer">' + esc(t('law.disc')) + '</p>' +
      '</section>';

    paintSalary();
    bindSalary();
    if (badInput()) blankSalary();
  }

  function breakdownRows() {
    var r = result();
    var m = r.monthly;
    var rows = [
      { k: 'lst', v: m.lohnsteuer },
      { k: 'soli', v: m.soli },
      { k: 'kist', v: m.kirchensteuer },
      { k: 'kv', v: m.kv },
      { k: 'pv', v: m.pv },
      { k: 'rv', v: m.rv },
      { k: 'av', v: m.av }
    ];
    if (r.detail.kirchensteuerSatz === 0) rows = rows.filter(function (x) { return x.k !== 'kist'; });
    return rows;
  }

  function paintSalary() {
    var r = result();
    var gross = r.monthly.gross || 1;
    var rate = {
      kist: pct(r.detail.kirchensteuerSatz * 100, 0),
      kv: pct(r.detail.rates.kv * 100, 2),
      pv: pct(r.detail.rates.pv * 100, 2),
      rv: pct(r.detail.rates.rv * 100, 2),
      av: pct(r.detail.rates.av * 100, 2)
    };

    var ul = document.getElementById('breakdown');
    if (ul) {
      ul.innerHTML = breakdownRows().map(function (row) {
        var sub = t('tax.' + row.k + 'Sub', { rate: rate[row.k] || '' });
        var w = Math.min(100, Math.max(0, (row.v / gross) * 100));
        return '<li><span class="name">' + esc(t('tax.' + row.k)) + '</span>' +
          '<span class="amt' + (row.v < 0.005 ? ' zero' : '') + '">' + num(row.v) + ' €</span>' +
          '<span class="sub">' + esc(sub) + '</span>' +
          '<span class="bar"><i style="width:' + w.toFixed(2) + '%"></i></span></li>';
      }).join('');
    }

    var note = document.getElementById('stripNote');
    if (note) {
      note.innerHTML = esc(t('salary.bracketNote', {
        zve: num(r.detail.zvjb, 0),
        zone: r.detail.zone,
        marginal: pct(r.detail.marginalRate * 100, 1)
      })).replace(String(r.detail.zone), '<b>' + r.detail.zone + '</b>')
         .replace(pct(r.detail.marginalRate * 100, 1), '<b>' + pct(r.detail.marginalRate * 100, 1) + '</b>');
    }

    var trail = document.getElementById('trail');
    if (trail) {
      var a = r.detail.allowances;
      var rows = [
        [t('salary.trailGross'), num(r.annual.gross) + ' €'],
        [t('salary.trailVP'), '− ' + num(r.detail.vorsorgepauschale) + ' €'],
        [t('salary.trailAN'), '− ' + num(a.an) + ' €'],
        [t('salary.trailSA'), '− ' + num(a.sa) + ' €']
      ];
      if (a.entlastung > 0) rows.push([t('salary.trailEnt'), '− ' + num(a.entlastung) + ' €']);
      rows.push([t('salary.trailZvE'), num(r.detail.zvjb, 0) + ' €']);
      rows.push([t('salary.trailTax'), num(r.annual.lohnsteuer) + ' €']);
      trail.innerHTML = rows.map(function (row) {
        return '<li><span>' + esc(row[0]) + '</span><span>' + row[1] + '</span></li>';
      }).join('');
    }

    var warnCard = document.getElementById('warnCard');
    var warnText = document.getElementById('warnText');
    if (warnCard && warnText) {
      var msgs = [];
      if (r.flags.minijob && r.monthly.gross > 0) msgs.push(t('warn.minijob'));
      if (r.flags.uebergangsbereich) msgs.push(t('warn.uebergang'));
      if (r.flags.bbgKvReached || r.flags.bbgRvReached) msgs.push(t('warn.bbg'));
      warnCard.hidden = msgs.length === 0;
      warnText.textContent = msgs.join(' ');
    }
  }

  // While a field holds text that cannot be read, nothing on this screen may
  // show a figure derived from it. The field keeps what was typed.
  function badInput() { return !!(S.raw && (S.raw.gross || S.raw.zusatz)); }

  function blankSalary() {
    var set = function (id, v) { var el = document.getElementById(id); if (el) el.textContent = v; };
    set('netHero', '\u2014');
    set('netSub', '');
    set('dedHero', '\u2014');
    set('pctHero', '\u2014');
    set('netTotal', '\u2014');
    var ul = document.getElementById('breakdown');
    if (ul) Array.prototype.forEach.call(ul.querySelectorAll('.amt'), function (a) { a.textContent = '\u2014'; });
    var trail = document.getElementById('trail');
    if (trail) Array.prototype.forEach.call(trail.querySelectorAll('li > span:last-child'), function (x) { x.textContent = '\u2014'; });
    var note = document.getElementById('stripNote');
    if (note) note.textContent = '';
    var warnCard = document.getElementById('warnCard');
    if (warnCard) warnCard.hidden = true;
  }

  function updateNumbers() {
    if (badInput()) { blankSalary(); return; }
    var r = result();
    var set = function (id, v) { var el = document.getElementById(id); if (el) el.textContent = v; };
    set('netHero', num(r.monthly.net));
    set('netSub', t('salary.netSub', { gross: num(r.monthly.gross), annual: num(r.annual.net) }));
    set('dedHero', num(r.monthly.deductions) + ' €');
    set('pctHero', pct(r.detail.effectiveTotalRate * 100));
    set('netTotal', num(r.monthly.net));
    paintSalary();
  }

  function fieldErr(id, msg) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = msg || '';
    el.hidden = !msg;
  }

  function bindSalary() {
    var gross = document.getElementById('gross');
    if (gross) gross.addEventListener('input', function () {
      var raw = String(gross.value || '').trim();
      var v = core.parseNum(raw);
      if (raw === '') { S.salary.gross = 0; S.raw.gross = ''; fieldErr('grossErr', ''); }
      else if (!isFinite(v)) { S.raw.gross = raw; fieldErr('grossErr', t('err.number')); }
      else { S.salary.gross = Math.max(0, v); S.raw.gross = ''; fieldErr('grossErr', ''); }
      updateNumbers(); save();
    });
    var zusatz = document.getElementById('zusatz');
    if (zusatz) zusatz.addEventListener('input', function () {
      var raw = String(zusatz.value || '').trim();
      var v = core.parseNum(raw);
      if (raw === '') { S.salary.zusatz = 0; S.raw.zusatz = ''; fieldErr('zusatzErr', ''); }
      else if (!isFinite(v)) { S.raw.zusatz = raw; fieldErr('zusatzErr', t('err.number')); }
      else if (v < 0 || v > 10) { S.raw.zusatz = raw; fieldErr('zusatzErr', t('err.percent')); }
      else { S.salary.zusatz = v; S.raw.zusatz = ''; fieldErr('zusatzErr', ''); }
      updateNumbers(); save();
    });
    var group = document.getElementById('stklGroup');
    if (group) group.addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-stkl]');
      if (!b) return;
      S.salary.stkl = Number(b.dataset.stkl); render();
    });
    var land = document.getElementById('land');
    if (land) land.addEventListener('change', function () { S.salary.land = land.value; render(); });
    var kirche = document.getElementById('kirche');
    if (kirche) kirche.addEventListener('change', function () { S.salary.kirche = kirche.checked; render(); });
    var minus = document.getElementById('kidsMinus');
    var plus = document.getElementById('kidsPlus');
    if (minus) minus.addEventListener('click', function () { S.salary.kids = Math.max(0, (Number(S.salary.kids) || 0) - 1); render(); });
    if (plus) plus.addEventListener('click', function () { S.salary.kids = Math.min(8, (Number(S.salary.kids) || 0) + 1); render(); });
  }

  /* ---------------- 2. spending ---------------- */

  var draft = { cat: 'food', billOpen: false };

  function renderSpend() {
    var m = money();
    var left = m.dayBudget - m.todaySpent;
    var todays = entriesOfMonth(monthKey()).filter(function (e) { return e.date === todayKey(); });
    var paid = S.bills.filter(function (b) { return b.paid && b.paid[monthKey()]; }).length;

    var chips = CATS.map(function (c) {
      return '<button type="button" data-cat="' + c + '" class="' + (draft.cat === c ? 'is-on' : '') + '">' +
        ICON[c] + esc(catName(c)) + '</button>';
    }).join('');

    app.innerHTML =
      '<section class="screen is-active">' +
        '<div class="hero">' +
          '<p class="hero-label">' + esc(t('spend.spent')) + '</p>' +
          '<p class="hero-value">' + num(m.spent) + ' <span class="cur">€</span></p>' +
          '<p class="hero-sub">' + esc(t('spend.allowance', { day: num(m.dayBudget), left: num(left) })) + '</p>' +
        '</div>' +

        '<div class="card">' +
          '<h2>' + esc(t('spend.add')) + '</h2>' +
          '<div class="chips" id="catChips">' + chips + '</div>' +
          '<label class="field"><span class="field-label">' + esc(t('spend.amount')) + '</span>' +
            '<div class="money-input"><input data-num id="amount" type="text" inputmode="decimal" placeholder="0"><span class="suffix">€</span></div></label>' +
          '<label class="field"><span class="field-label">' + esc(t('spend.what')) + '</span>' +
            '<input id="note" type="text" maxlength="60" placeholder="' + esc(t('spend.placeholder')) + '"></label>' +
          '<button class="primary" id="addEntry" style="margin-bottom:0">' + esc(t('spend.button')) + '</button>' +
          '<p class="hint" id="feedback" aria-live="polite"></p>' +
        '</div>' +

        '<div class="card"><h2>' + esc(t('spend.today')) + '</h2>' + entryList(todays, true) + '</div>' +

        '<div class="card">' +
          '<h2>' + esc(t('spend.bills')) + '</h2>' +
          '<p class="hint" style="margin-top:0">' + esc(t('spend.billsHint')) + '</p>' +
          '<p class="hint" style="margin-bottom:12px"><b>' + esc(t('spend.billsProgress', { paid: paid, total: S.bills.length })) + '</b></p>' +
          billList() +
          (draft.billOpen ? billForm() : '<button class="link-row" id="openBill">' + esc(t('spend.addBill')) + '<span class="chev">＋</span></button>') +
        '</div>' +

        '<div class="card"><h2>' + esc(t('spend.month')) + '</h2>' + entryList(entriesOfMonth(monthKey()), false) + '</div>' +

        '<p class="disclaimer">' + esc(t('spend.privacy')) + '</p>' +
      '</section>';

    bindSpend();
  }

  function billList() {
    if (!S.bills.length) return '<p class="empty">' + esc(t('spend.billEmpty')) + '</p>';
    var mk = monthKey();
    var today = dayOfMonth();
    return S.bills.map(function (b) {
      var isPaid = !!(b.paid && b.paid[mk]);
      var due = Number(b.day) || 1;
      var metaCls = 'bmeta';
      var meta = t('spend.billDue', { day: due });
      if (!isPaid) {
        if (due < today) { meta = t('spend.billOverdue', { day: due }); metaCls += ' soon'; }
        else if (due - today <= 5) { meta = t('spend.billDueSoon', { day: due }); metaCls += ' soon'; }
      }
      return '<div class="bill">' +
        '<div><div class="bname">' + esc(b.name || catName(b.cat)) + '</div><div class="' + metaCls + '">' + esc(meta) + ' · ' + esc(catName(b.cat)) + '</div></div>' +
        '<div class="bamt">' + num(b.amount) + ' €</div>' +
        '<button class="paid' + (isPaid ? ' on' : '') + '" data-bill="' + b.id + '" aria-label="' + esc(t('spend.billPaid')) + '">✓</button>' +
        '<button class="del" data-delbill="' + b.id + '" aria-label="' + esc(t('spend.billDelete')) + '">×</button>' +
        '</div>';
    }).join('');
  }

  function billForm() {
    var catOptions = CATS.map(function (c) {
      return '<option value="' + c + '"' + (draft.cat === c ? ' selected' : '') + '>' + esc(catName(c)) + '</option>';
    }).join('');
    return '<div style="margin-top:8px">' +
      '<label class="field"><span class="field-label">' + esc(t('spend.billName')) + '</span>' +
        '<input id="billName" type="text" maxlength="40" placeholder="' + esc(t('spend.billNamePh')) + '"></label>' +
      '<label class="field"><span class="field-label">' + esc(t('spend.billAmount')) + '</span>' +
        '<div class="money-input small"><input data-num id="billAmount" type="text" inputmode="decimal" placeholder="0"><span class="suffix">€</span></div></label>' +
      '<label class="field"><span class="field-label">' + esc(t('spend.billDay')) + '</span>' +
        '<input data-num id="billDay" type="text" inputmode="numeric" value="1"></label>' +
      '<label class="field"><span class="field-label">' + esc(t('cat.other')) + '</span><select id="billCat">' + catOptions + '</select></label>' +
      '<button class="primary" id="saveBill" style="margin-bottom:6px">' + esc(t('spend.billSave')) + '</button>' +
      '<button class="link-row" id="cancelBill">×</button>' +
    '</div>';
  }

  function entryList(items, compact) {
    if (!items.length) return '<p class="empty">' + esc(t('spend.empty')) + '</p>';
    var sorted = items.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var html = '';
    var lastDay = null;
    sorted.forEach(function (e) {
      if (!compact && e.date !== lastDay) {
        html += '<div class="dayhead">' + esc(dayLabel(e.date)) + '</div>';
        lastDay = e.date;
      }
      html += '<li><span class="dot">' + ICON[e.cat] + '</span>' +
        '<span class="txt"><span class="what">' + esc(e.note || catName(e.cat)) + '</span><span class="when">' + esc(catName(e.cat)) + '</span></span>' +
        '<span class="val">' + num(e.amount) + ' €</span>' +
        '<button class="del" data-del="' + e.id + '" aria-label="×">×</button></li>';
    });
    return '<ul class="entries">' + html + '</ul>';
  }

  function bindSpend() {
    var chips = document.getElementById('catChips');
    if (chips) chips.addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-cat]');
      if (!b) return;
      draft.cat = b.dataset.cat;
      Array.prototype.forEach.call(chips.children, function (c) { c.classList.toggle('is-on', c === b); });
    });

    var add = document.getElementById('addEntry');
    if (add) add.addEventListener('click', function () {
      var amountEl = document.getElementById('amount');
      var noteEl = document.getElementById('note');
      var amount = core.parseNum(amountEl.value);
      var fb = document.getElementById('feedback');
      if (!isFinite(amount) || amount <= 0) { fb.textContent = t('spend.needAmount'); return; }
      S.entries.push({
        id: 'e' + Date.now() + Math.random().toString(16).slice(2, 6),
        date: todayKey(), amount: Math.round(amount * 100) / 100,
        cat: draft.cat, note: (noteEl.value || '').trim().slice(0, 60)
      });
      save(); render();
      var fb2 = document.getElementById('feedback');
      if (fb2) fb2.textContent = t('spend.saved', { amount: num(amount), cat: catName(draft.cat) });
    });

    var openBill = document.getElementById('openBill');
    if (openBill) openBill.addEventListener('click', function () { draft.billOpen = true; render(); });
    var cancelBill = document.getElementById('cancelBill');
    if (cancelBill) cancelBill.addEventListener('click', function () { draft.billOpen = false; render(); });
    var saveBill = document.getElementById('saveBill');
    if (saveBill) saveBill.addEventListener('click', function () {
      var name = (document.getElementById('billName').value || '').trim().slice(0, 40);
      var amount = core.parseNum(document.getElementById('billAmount').value);
      var day = Math.min(31, Math.max(1, Math.round(core.num0(document.getElementById('billDay').value)) || 1));
      var cat = document.getElementById('billCat').value;
      if (!isFinite(amount) || amount <= 0) return;
      S.bills.push({ id: 'b' + Date.now() + Math.random().toString(16).slice(2, 6), name: name, amount: Math.round(amount * 100) / 100, day: day, cat: cat, paid: {} });
      draft.billOpen = false; save(); render();
    });
    var delButtons = app.querySelectorAll('[data-delbill]');
    Array.prototype.forEach.call(delButtons, function (btn) {
      btn.addEventListener('click', function () {
        S.bills = S.bills.filter(function (b) { return b.id !== btn.dataset.delbill; });
        save(); render();
      });
    });
    var paidButtons = app.querySelectorAll('[data-bill]');
    Array.prototype.forEach.call(paidButtons, function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.dataset.bill;
        S.bills.forEach(function (b) {
          if (b.id !== id) return;
          b.paid = b.paid || {};
          var mk = monthKey();
          if (b.paid[mk]) delete b.paid[mk]; else b.paid[mk] = true;
        });
        save(); render();
      });
    });
  }

  /* ---------------- 3. month ---------------- */

  var BENCH = { food: 436, transport: 361, housing: 1137, rest: 1098, total: 3032 };

  function renderMonth(prefix) {
    if (!S.entries.length && !S.bills.length) {
      app.innerHTML = '<section class="screen is-active">' + (prefix || '') +
        '<div class="card" style="margin-top:6px">' +
          '<h2>' + esc(t('month.emptyTitle')) + '</h2>' +
          '<p class="hint" style="margin-top:0">' + esc(t('month.emptyBody')) + '</p>' +
          '<button class="btn" data-go="spend">' + esc(t('month.goSpend')) + '</button>' +
        '</div>' +
        '<p class="disclaimer">' + esc(t('month.disclaimer')) + '</p>' +
        '</section>';
      return;
    }
    var m = money();
    var pctSaved = m.income > 0 ? (m.saved / m.income) * 100 : 0;
    var cats = byCat(entriesOfMonth(monthKey()));
    var maxCat = Math.max.apply(null, CATS.map(function (c) { return cats[c]; }).concat([1]));

    var bars = CATS.filter(function (c) { return cats[c] > 0; })
      .sort(function (a, b) { return cats[b] - cats[a]; })
      .map(function (c) {
        return '<li><div class="row"><span>' + esc(catName(c)) + '</span><b>' + num(cats[c]) + ' €</b></div>' +
          '<div class="track"><i style="width:' + ((cats[c] / maxCat) * 100).toFixed(1) + '%"></i></div></li>';
      }).join('') || '<p class="empty">' + esc(t('spend.empty')) + '</p>';

    var you = {
      food: cats.food,
      transport: cats.transport,
      housing: cats.rent + cats.bills,
      rest: cats.insurance + cats.other
    };
    var benchRows = [
      ['food', BENCH.food], ['transport', BENCH.transport], ['housing', BENCH.housing], ['rest', BENCH.rest]
    ].map(function (row) {
      var key = row[0], avg = row[1], mine = you[key];
      var diff = mine - avg;
      var note, cls = '';
      if (Math.abs(diff) < 25) { note = t('month.benchSame'); }
      else if (diff > 0) { note = t('month.benchUp', { amount: num(Math.abs(diff), 0) }); cls = 'up'; }
      else { note = t('month.benchDown', { amount: num(Math.abs(diff), 0) }); cls = 'down'; }
      return '<div class="bench"><span class="bname">' + esc(t(key === 'housing' ? 'unit.housing' : key === 'rest' ? 'unit.rest' : 'cat.' + key)) + '</span>' +
        '<span class="bval" dir="ltr">' + num(mine, 0) + ' / ' + num(avg, 0) + ' €</span>' +
        '<span class="bnote ' + cls + '">' + esc(note) + '</span></div>';
    }).join('');

    var hint;
    if (m.income <= 0) hint = t('month.noIncome');
    else if (m.saved < 0) hint = t('month.over', { amount: num(Math.abs(m.saved)) });
    else if (pctSaved >= 10) hint = t('month.good', { pct: pct(pctSaved) });
    else hint = t('month.tight');

    app.innerHTML =
      '<section class="screen is-active">' + (prefix || '') +
        '<div class="hero">' +
          '<p class="hero-label">' + esc(t('month.saved')) + '</p>' +
          '<p class="hero-value">' + num(m.saved) + ' <span class="cur">€</span></p>' +
          '<p class="hero-sub">' + esc(m.income > 0
            ? t('month.savedSub', { earned: num(m.income), pct: pct(pctSaved) })
            : t('month.savedSubNoRate', { earned: num(m.income) })) + '</p>' +
        '</div>' +
        '<div class="card">' +
          '<div class="stat-row">' +
            '<div class="stat"><small>' + esc(t('month.earned')) + '</small><strong>' + num(m.income) + ' €</strong></div>' +
            '<div class="stat"><small>' + esc(t('month.spent')) + '</small><strong>' + num(m.spent) + ' €</strong></div>' +
            '<div class="stat"><small>' + esc(t('month.savedShort')) + '</small><strong>' + num(m.saved) + ' €</strong></div>' +
          '</div>' +
          '<div class="progress"><span style="width:' + Math.max(0, Math.min(100, pctSaved)).toFixed(1) + '%"></span></div>' +
          '<p class="hint">' + esc(hint) + '</p>' +
        '</div>' +
        '<div class="card"><h2>' + esc(t('month.where')) + '</h2><ul class="bars">' + bars + '</ul></div>' +
        '<div class="card"><h2>' + esc(t('month.bench')) + '</h2>' +
          '<p class="hint" style="margin-top:0;margin-bottom:6px">' + esc(t('month.benchNote', { total: num(BENCH.total, 0) })) + '</p>' +
          '<p class="hint" style="margin:0 0 4px;font-size:11px;letter-spacing:.04em;text-transform:uppercase">' +
            esc(t('month.benchYou')) + ' / ' + esc(t('month.benchAvg')) + '</p>' +
          benchRows +
          '<p class="hint" style="margin-top:10px">EVS 2023 · Destatis</p>' +
        '</div>' +
        '<div class="card">' +
          '<label class="field"><span class="field-label">' + esc(t('month.extra')) + '</span>' +
            '<div class="money-input small"><input data-num id="extra" type="text" inputmode="decimal" value="' + esc(fval('extra', S.extra)) + '"><span class="suffix">€</span></div>' +
            '<p class="hint">' + esc(t('month.extraHint')) + '</p></label>' +
          '<p class="hint" style="margin-top:0">' + esc(t('month.incomeLine', { salary: num(m.salaryNet), extra: num(m.extra) })) + '</p>' +
        '</div>' +
        '<p class="disclaimer">' + esc(t('month.disclaimer')) + '</p>' +
      '</section>';

    var extra = document.getElementById('extra');
    if (extra) {
      extra.addEventListener('input', function () { S.extra = Math.max(0, core.num0(extra.value)); save(); });
      extra.addEventListener('change', function () { render(); });
    }
  }

  /* ---------------- 4. year ---------------- */

  function renderYear(prefix) {
    if (!S.entries.length && !S.bills.length) {
      app.innerHTML = '<section class="screen is-active">' + (prefix || '') +
        '<div class="card" style="margin-top:6px">' +
          '<h2>' + esc(t('year.emptyTitle')) + '</h2>' +
          '<p class="hint" style="margin-top:0">' + esc(t('year.emptyBody')) + '</p>' +
          '<button class="btn" data-go="spend">' + esc(t('month.goSpend')) + '</button>' +
        '</div>' +
        '<p class="disclaimer">' + esc(t('law.disc')) + '</p>' +
        '</section>';
      return;
    }
    var y = yearData();
    var maxSpent = Math.max.apply(null, y.months.map(function (m) { return m.spent; }).concat([1]));

    var cols = y.months.map(function (m) {
      var h = Math.round((m.spent / maxSpent) * 100);
      var cls = m.key === monthKey() ? 'current' : (m.has ? 'on' : '');
      return '<div class="col ' + cls + '"><i style="height:' + (m.has ? Math.max(4, h) : 2) + '%"></i></div>';
    }).join('');
    var labels = y.months.map(function (m) { return '<span>' + esc(monthShort(m.m)) + '</span>'; }).join('');

    var table = y.live.length ? y.live.map(function (m) {
      return '<tr><td>' + esc(monthLabel(m.key)) + '</td>' +
        '<td class="num">' + num(m.spent, 0) + ' €</td>' +
        '<td class="num">' + num(m.saved, 0) + ' €</td></tr>';
    }).join('') : '<tr><td colspan="3"><p class="empty">' + esc(t('year.empty')) + '</p></td></tr>';

    app.innerHTML =
      '<section class="screen is-active">' + (prefix || '') +
        '<div class="hero">' +
          '<p class="hero-label">' + esc(t('year.saved', { year: y.year })) + '</p>' +
          '<p class="hero-value">' + num(y.saved) + ' <span class="cur">€</span></p>' +
          '<p class="hero-sub">' + esc(t('year.months') + ': ' + y.live.length +
            (y.income > 0 ? ' · ' + t('year.rate') + ' ' + pct(y.rate) : '')) + '</p>' +
        '</div>' +
        '<div class="card">' +
          '<div class="stat-row">' +
            '<div class="stat"><small>' + esc(t('year.earned')) + '</small><strong>' + num(y.income, 0) + ' €</strong></div>' +
            '<div class="stat"><small>' + esc(t('year.spent')) + '</small><strong>' + num(y.spent, 0) + ' €</strong></div>' +
            '<div class="stat"><small>' + esc(t('year.rate')) + '</small><strong>' + pct(y.rate) + '</strong></div>' +
          '</div>' +
          '<div class="yearbars">' + cols + '</div>' +
          '<div class="yearlabels">' + labels + '</div>' +
          '<p class="hint" style="margin-top:10px">' + esc(t('year.note')) + '</p>' +
        '</div>' +
        (y.best && y.worst && y.best.key !== y.worst.key ? '<div class="card"><div class="stat-row">' +
          '<div class="stat"><small>' + esc(t('year.best')) + '</small><strong>' + esc(monthLabel(y.best.key)) + '</strong></div>' +
          '<div class="stat"><small>' + esc(t('year.worst')) + '</small><strong>' + esc(monthLabel(y.worst.key)) + '</strong></div>' +
          '<div class="stat"><small>' + esc(t('year.tableSaved')) + '</small><strong>' + num(y.saved, 0) + ' €</strong></div>' +
          '</div></div>' : '') +
        '<div class="card"><table class="table"><thead><tr>' +
          '<th>' + esc(t('year.tableMonth')) + '</th><th class="num">' + esc(t('year.tableSpent')) + '</th><th class="num">' + esc(t('year.tableSaved')) + '</th>' +
        '</tr></thead><tbody>' + table + '</tbody></table></div>' +
        '<p class="disclaimer">' + esc(t('law.disc')) + '</p>' +
      '</section>';
  }

  /* ---------------- 5. law + sources ---------------- */

  var SOURCES = [
    ['Einkommensteuertarif 2026', '§ 32a EStG', 'https://www.gesetze-im-internet.de/estg/__32a.html'],
    ['Lohnsteuer, Vorsorgepauschale', '§ 39b EStG', 'https://www.gesetze-im-internet.de/estg/__39b.html'],
    ['Kinderfreibetrag', '§ 32 Abs. 6 EStG', 'https://www.gesetze-im-internet.de/estg/__32.html'],
    ['Vorsorgepauschale 2026 (BMF)', 'BMF-Schreiben 14.08.2025', 'https://lsth.bundesfinanzministerium.de/lsth/2026/B-Anhaenge/Anhang-30a/inhalt.html'],
    ['Sozialversicherungsrechengrößen 2026', 'SVBezGrV 2026', 'https://www.bmas.de/DE/Service/Gesetze-und-Gesetzesvorhaben/sozialversicherungs-rechengroessenverordnung-2026.html'],
    ['Beitragssätze Krankenversicherung 2026', 'BMG', 'https://www.bundesgesundheitsministerium.de/beitraege/seite'],
    ['Durchschnittlicher Zusatzbeitrag 2026', 'BAnz AT 10.11.2025 B7', 'https://www.bundesanzeiger.de/pub/publication/oUJYVk8GYRXybnb9Y4h/content/oUJYVk8GYRXybnb9Y4h/BAnz%20AT%2010.11.2025%20B7.pdf'],
    ['Pflegeversicherung', '§ 55 SGB XI', 'https://www.gesetze-im-internet.de/sgb_11/__55.html'],
    ['Renten- und Arbeitslosenversicherung', 'DRV', 'https://www.deutsche-rentenversicherung.de/DRV/DE/Experten/Arbeitgeber-und-Steuerberater/summa-summarum/Lexikon/B/beitragssatz'],
    ['Solidaritätszuschlag', 'SolzG 1995 §§ 3–4', 'https://www.gesetze-im-internet.de/solzg_1995/'],
    ['Kirchensteuer 8 % / 9 %', 'Deutsche Bischofskonferenz', 'https://www.dbk.de/themen/kirche-und-geld/kirchensteuer'],
    ['Minijob-Grenze 2026', 'BAnz AT 20.11.2025 B1', 'https://www.bundesanzeiger.de/pub/publication/VaPRG6wPGXte9CM3jI4/content/VaPRG6wPGXte9CM3jI4/BAnz%20AT%2020.11.2025%20B1.pdf'],
    ['Konsumausgaben privater Haushalte 2023', 'Destatis EVS', 'https://www.destatis.de/DE/Themen/Gesellschaft-Umwelt/Einkommen-Konsum-Lebensbedingungen/Konsumausgaben-Lebenshaltungskosten/Tabellen/privater-konsum-d-EVS.html'],
    ['Prüfung gegen den amtlichen Rechner', 'BMF Lohnsteuerrechner 2026', 'https://www.bmf-steuerrechner.de/bl/bl2026/eingabeformbl2026.html']
  ];

  function renderLaw() {
    var r = result();
    var zones = core.zones();
    var zoneRows = zones.map(function (z) {
      var range = z.to ? (num(z.from, 0) + ' – ' + num(z.to, 0) + ' €') : ('> ' + num(z.from, 0) + ' €');
      return '<div class="zone-row' + (z.n === r.detail.zone ? ' now' : '') + '">' +
        '<span>' + z.n + '</span><span class="rng" dir="ltr">' + esc(range) + '</span>' +
        '<span class="rate" dir="ltr">' + z.rate + ' %</span></div>';
    }).join('');

    var sv = [
      [t('tax.kv'), '14,6 % + 2,9 %', '7,3 % + 1,45 %', '69.750 €'],
      [t('tax.pv'), '3,6 % (+0,6 %)', '1,8 % (+0,6 %)', '69.750 €'],
      [t('tax.rv'), '18,6 %', '9,3 %', '101.400 €'],
      [t('tax.av'), '2,6 %', '1,3 %', '101.400 €']
    ].map(function (row) {
      return '<tr><td>' + row[0] + '</td><td class="num">' + row[1] + '</td><td class="num">' + row[2] + '</td><td class="num">' + row[3] + '</td></tr>';
    }).join('');

    var sources = SOURCES.map(function (s) {
      return '<li><span class="k">' + esc(s[0]) + ' <span style="font-weight:400;color:var(--mute)">· ' + esc(s[1]) + '</span></span>' +
        '<a href="' + s[2] + '" target="_blank" rel="noopener">' + esc(s[2].replace(/^https?:\/\//, '').slice(0, 62)) + '</a></li>';
    }).join('');

    app.innerHTML =
      '<section class="screen is-active">' +
        '<div class="card" style="margin-top:6px">' +
          '<h2 style="margin-bottom:6px">' + esc(t('law.title')) + '</h2>' +
          '<p class="hint" style="margin-top:0">' + esc(t('law.intro')) + '</p>' +
        '</div>' +

        '<div class="card">' +
          '<details class="acc" open><summary>' + esc(t('law.brackets')) + '</summary><div class="body">' +
            '<p>' + esc(t('law.bracketsNote')) + '</p>' +
            zoneRows +
          '</div></details>' +

          '<details class="acc"><summary>' + esc(t('law.sv')) + '</summary><div class="body">' +
            '<table class="table"><thead><tr><th></th><th class="num">' + esc(t('law.colTotal')) + '</th><th class="num">' + esc(t('law.colEmployee')) + '</th><th class="num">' + esc(t('law.colCeiling')) + '</th></tr></thead><tbody>' + sv + '</tbody></table>' +
          '</div></details>' +

          '<details class="acc"><summary>' + esc(t('law.children')) + '</summary><div class="body">' +
            '<p>' + esc(t('law.childrenBody')) + '</p></div></details>' +

          '<details class="acc"><summary>' + esc(t('law.claim')) + '</summary><div class="body">' +
            '<p>' + esc(t('law.claimBody')) + '</p></div></details>' +

          '<details class="acc"><summary>' + esc(t('law.sources')) + '</summary><div class="body">' +
            '<ul class="src-list">' + sources + '</ul></div></details>' +
        '</div>' +

        '<div class="card"><h2>' + esc(t('law.wipe')) + '</h2>' +
          '<p class="hint" style="margin-top:0">' + esc(t('law.wipeHint')) + '</p>' +
          '<button class="link-row" id="wipe" style="color:var(--clay)">' + esc(t('law.wipe')) + '<span class="chev">›</span></button>' +
          '<p class="hint" id="wipeMsg" aria-live="polite"></p></div>' +

        '<p class="disclaimer">' + esc(t('law.disc')) + '</p>' +
      '</section>';

    var wipe = document.getElementById('wipe');
    if (wipe) wipe.addEventListener('click', function () {
      if (!window.confirm(t('law.wipeConfirm'))) return;
      try { localStorage.removeItem(STORE); localStorage.removeItem(OLD_STORE); } catch (e) { /* ignore */ }
      S = defaults();
      S.lang = document.documentElement.lang || 'ar';
      render();
    });
  }

  /* ---------------- module inputs ---------------- */

  function bindContracts() {
    var add = document.getElementById('ctAdd');
    if (!add) return;
    var startEl = document.getElementById('ctStart');
    var hint = document.getElementById('ctStartHint');
    if (startEl && hint) startEl.addEventListener('change', function () {
      hint.textContent = T2.dateLabel(S.lang, startEl.value || todayKey());
    });
    var monthsEl = document.getElementById('ctMonths');
    var noticeEl = document.getElementById('ctNotice');
    function checkTerm(el, errId, key) {
      if (!el) return true;
      var raw = String(el.value || '').trim();
      var ok = raw === '' || isFinite(core.parseNum(raw));
      S.raw[key] = ok ? '' : raw;
      fieldErr(errId, ok ? '' : t('err.number'));
      return ok;
    }
    if (monthsEl) monthsEl.addEventListener('input', function () { checkTerm(monthsEl, 'ctMonthsErr', 'ctMonths'); save(); });
    if (noticeEl) noticeEl.addEventListener('input', function () { checkTerm(noticeEl, 'ctNoticeErr', 'ctNotice'); save(); });

    add.addEventListener('click', function () {
      if (!checkTerm(monthsEl, 'ctMonthsErr', 'ctMonths') || !checkTerm(noticeEl, 'ctNoticeErr', 'ctNotice')) { save(); return; }
      var name = (document.getElementById('ctName').value || '').trim().slice(0, 40);
      var start = document.getElementById('ctStart').value || todayKey();
      var mRaw = String((monthsEl && monthsEl.value) || '').trim();
      var nRaw = String((noticeEl && noticeEl.value) || '').trim();
      var months = mRaw === '' ? 0 : Math.max(0, Math.round(core.parseNum(mRaw)));
      var notice = nRaw === '' ? 0 : Math.max(0, Math.round(core.parseNum(nRaw)));
      var auto = document.getElementById('ctAuto').checked;
      S.ct = S.ct || [];
      if (!name) name = t('ct.defaultName') + ' ' + (S.ct.length + 1);
      S.ct.push({ id: 'c' + Date.now(), name: name, start: start, months: months, notice: notice, auto: auto });
      S.raw.ctMonths = ''; S.raw.ctNotice = '';
      save(); render();
    });
  }

  function bindModules() {
    var check = document.getElementById('nbCheck');
    if (check) check.addEventListener('click', function () {
      S.nb.checked = true; save(); render();
    });
    var copy = document.getElementById('nbCopy');
    if (copy) copy.addEventListener('click', function () {
      var el = document.getElementById('nbLetter');
      var text = el ? el.textContent : '';
      var done = function () {
        var msg = document.getElementById('nbCopyMsg');
        if (msg) msg.textContent = MOD.t(S.lang, 'nbCopied');
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(done);
      } else {
        var ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (e) { /* ignore */ }
        document.body.removeChild(ta); done();
      }
    });
    var calc = document.getElementById('rvCalc');
    if (calc) calc.addEventListener('click', function () { save(); render(); });
  }

  function moduleInput(ev) {
    var el = ev.target;
    var nb = el.getAttribute && el.getAttribute('data-nb');
    if (nb) { S.nb.lines[nb] = el.value; save(); return true; }
    var nbk = el.getAttribute && el.getAttribute('data-nbkey');
    if (nbk) { S.nb.keys[nbk] = el.value; save(); return true; }
    var map = {
      nbPeriod: 'periodEnd', nbReceived: 'received', nbAdvance: 'advance', nbTotal: 'total',
      nbArea: 'area', nbUnits: 'units', nbHeatShare: 'heatShare', nbCo2: 'co2'
    };
    if (map[el.id]) { S.nb[map[el.id]] = el.value; S.nb.checked = false; save(); return true; }
    var rvmap = { rvPension: 'pension', rvGross: 'gross', rvGaps: 'gaps', rvEarly: 'early' };
    if (rvmap[el.id]) { S.rv[rvmap[el.id]] = el.value; save(); return true; }
    return false;
  }

  /* ---------------- wiring ---------------- */

  tabbar.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-screen]');
    if (!b) return;
    S.tab = b.dataset.screen;
    render();
  });

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-lang]');
    if (!b) return;
    S.lang = b.dataset.lang;
    save();
    render();
  });

  app.addEventListener('input', function (ev) {
    moduleInput(ev);
  });
  app.addEventListener('change', function (ev) {
    if (moduleInput(ev)) { if (ev.target.id === 'rvGaps' || ev.target.id === 'rvEarly') render(); }
  });

  app.addEventListener('click', function (ev) {
    var ov = ev.target.closest('[data-ov]');
    if (ov) { S.overview = ov.dataset.ov; render(); return; }
    var go = ev.target.closest('[data-go]');
    if (go) {
      if (go.dataset.go === '__close') closeMenu();
      else { S.tab = go.dataset.go; prevTab = null; }
      render(); return;
    }
    var del = ev.target.closest('[data-del]');
    if (del) {
      S.entries = S.entries.filter(function (e) { return e.id !== del.dataset.del; });
      save(); render();
    }
  });

  render();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    // When a new version takes over, load the page once more so the new code
    // runs now instead of on the next visit. Never on a first visit (no worker
    // was in charge yet), never twice, and not while a field has the caret.
    var hadController = !!navigator.serviceWorker.controller;
    var reloading = false;
    function reloadOnce() {
      if (reloading) return;
      reloading = true;
      location.reload();
    }
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController || reloading) return;
      var el = document.activeElement;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT')) {
        el.addEventListener('blur', reloadOnce, { once: true });
        return;
      }
      reloadOnce();
    });
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }
})();
