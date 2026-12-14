/* Auskommen - header menu and the five extra tools.
   Elterngeld: BEEG §§ 2, 2a, 4a. Severance: § 34 EStG. Mini/midi: SGB IV § 20, DRV 2026.
   Contracts: § 309 Nr. 9 BGB. Every figure carries its source; nothing promises an amount. */
(function () {
  'use strict';
  var G = window.GeldCore;
  var I = window.AUSKOMMEN_T2 || {};

  var pn = function (v) { return G ? G.parseNum(v) : Number(v); };
  var pz = function (v) { return G ? G.num0(v) : (Number(v) || 0); };
  var has = function (v) { return G ? G.isNum(v) : (v !== '' && v != null && isFinite(Number(v))); };

  function t(lang, k) {
    var p = I[lang] || I.en;
    if (p && p[k] !== undefined) return p[k];
    return (I.en && I.en[k]) || k;
  }
  function fill(s, v) { return String(s).split('{amount}').join(v); }
  // a field with text that cannot be read gets a message, and no figure is shown
  function fieldNote(lang, raw) {
    var bad = String(raw == null ? '' : raw).trim() !== '' && !has(raw);
    return bad ? '<p class="hint fielderr">' + esc(t(lang, 'errNumber')) + '</p>' : '';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function num(lang, v, dec) {
    if (dec === undefined) dec = 2;
    return (Number(v) || 0).toLocaleString('de-DE',
      { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  function pct(lang, v, dec) {
    return num(lang, v, dec === undefined ? 1 : dec) + '\u00a0%';
  }
  function eur(lang, v) { return num(lang, v) + '\u00a0\u20ac'; }
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function addDaysISO(iso, days) {
    var p = iso.split('-').map(Number);
    var d = new Date(p[0], p[1] - 1, p[2]);
    d.setDate(d.getDate() + days);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function addMonthsISO(iso, months) {
    var p = iso.split('-').map(Number);
    var y = p[0], m = p[1] - 1 + months, day = p[2];
    // 31 January + 1 month is 28 February, not 3 March: clamp to the month's last day
    var lastDay = new Date(y, m + 1, 0).getDate();
    var d = new Date(y, m, Math.min(day, lastDay));
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function daysBetween(a, b) {
    return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000);
  }
  function dateLabel(lang, iso) {
    if (!iso) return '';
    var p = iso.split('-').map(Number);
    var d = new Date(p[0], p[1] - 1, p[2]);
    return d.toLocaleDateString(lang === 'de' ? 'de-DE' : (lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB'),
      { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function salaryOpts(state) {
    var s = state.salary || {};
    return {
      steuerklasse: pz(s.stkl) || 1,
      bundesland: s.land || 'NW',
      kirche: !!s.kirche,
      children: pz(s.kids),
      childrenUnder25: pz(s.kids),
      zusatzbeitrag: pz(s.zusatz) / 100
    };
  }

  /* ---------------- menu ---------------- */

  /* line icons, same stroke weight and corner radius as the bottom bar */
  function svg(inner) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"' +
      ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
  }
  var MI = {
    salary: svg('<path d="M15.4 6.4a5.3 5.3 0 1 0 0 11.2"/><path d="M8.6 10.3h6.2"/><path d="M8.6 13.4h6.2"/>'),
    spend: svg('<path d="M8.6 7h10.8M8.6 12h10.8M8.6 17h10.8"/><circle cx="4.7" cy="7" r="1.15"/><circle cx="4.7" cy="12" r="1.15"/><circle cx="4.7" cy="17" r="1.15"/>'),
    overview: svg('<rect x="3.7" y="3.7" width="7" height="7" rx="2"/><rect x="13.3" y="3.7" width="7" height="7" rx="2"/><rect x="3.7" y="13.3" width="7" height="7" rx="2"/><rect x="13.3" y="13.3" width="7" height="7" rx="2"/>'),
    tools: svg('<rect x="3.6" y="8.6" width="16.8" height="10.8" rx="2.6"/><path d="M8.5 8.6V6.8a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v1.8"/><path d="M3.6 13.6h16.8"/><path d="M11 13.6h2v2.2h-2z"/>'),
    nebenkosten: svg('<path d="M6.2 3.6h7.6L18.8 8.6V20a1.6 1.6 0 0 1-1.6 1.6H6.2A1.6 1.6 0 0 1 4.6 20V5.2a1.6 1.6 0 0 1 1.6-1.6z"/><path d="M13.6 3.9v4.9h4.9"/><path d="M8 12.4h6.6M8 15.8h4.6"/>'),
    pension: svg('<path d="M7 3.8h10M7 20.2h10"/><path d="M8.4 3.8v2.7c0 2.2 3.6 3.8 3.6 5.5s-3.6 3.3-3.6 5.5v2.7"/><path d="M15.6 3.8v2.7c0 2.2-3.6 3.8-3.6 5.5s3.6 3.3 3.6 5.5v2.7"/>'),
    tax: svg('<path d="M6.6 17.4 17.4 6.6"/><circle cx="8.4" cy="8.4" r="2.4"/><circle cx="15.6" cy="15.6" r="2.4"/>'),
    elterngeld: svg('<circle cx="8.2" cy="6.6" r="2.3"/><path d="M4.6 19.4v-4.6a3.6 3.6 0 0 1 7.2 0v4.6"/><circle cx="16.6" cy="10.6" r="1.8"/><path d="M14 19.4v-2.6a2.6 2.6 0 0 1 5.2 0v2.6"/>'),
    wunsch: svg('<path d="M2.6 12h5.6"/><path d="m5.8 9.4 2.6 2.6-2.6 2.6"/><path d="M19.4 7.6a6 6 0 1 0 0 8.8"/><path d="M13.2 10.6h6"/><path d="M13.2 13.4h6"/>'),
    abfindung: svg('<path d="M12.4 3.8H5.9a1.5 1.5 0 0 0-1.5 1.5v13.4a1.5 1.5 0 0 0 1.5 1.5h6.5"/><path d="M12.4 3.8v16.4"/><circle cx="10.3" cy="12" r="0.85"/><path d="M15.2 12h5.4"/><path d="m18.2 9.4 2.4 2.6-2.4 2.6"/>'),
    minijob: svg('<circle cx="12" cy="12" r="7.6"/><path d="M12 4.4a7.6 7.6 0 0 1 0 15.2z" fill="currentColor" stroke="none"/>'),
    vertraege: svg('<rect x="3.7" y="5.4" width="16.6" height="15" rx="3"/><path d="M3.7 10.2h16.6M8.2 3v4.2M15.8 3v4.2"/><path d="m8.8 15.6 2.2 2.2 4-4"/>'),
    law: svg('<path d="M12 3v17"/><path d="M6 20.5h12"/><path d="M4 7h16"/><path d="M7.2 7 4 13.2a3.2 3.2 0 0 0 6.4 0z"/><path d="M16.8 7 13.6 13.2a3.2 3.2 0 0 0 6.4 0z"/>')
  };

  function menuItem(lang, screen, icon, label, tag) {
    return '<button class="toolcard" data-go="' + screen + '">' +
      '<span class="ticon">' + (MI[icon] || '') + '</span>' +
      '<span class="tbody"><span class="tname">' + esc(label) + '</span>' +
      (tag ? '<span class="ttag">' + esc(tag) + '</span>' : '') + '</span>' +
      '<span class="chev">\u203a</span></button>';
  }

  function renderMenu(ctx) {
    var lang = ctx.lang;
    var nav = window.AUSKOMMEN_NAV || {};
    function n(k) { return (nav[lang] && nav[lang][k]) || (nav.en && nav.en[k]) || k; }
    var core = ['salary', 'spend', 'overview'].map(function (s) {
      return menuItem(lang, s, s, n('nav.' + s), '');
    }).join('');
    var tools = [
      ['tools', 'tools'],
      ['nebenkosten', 'nbName'], ['pension', 'rvName'], ['tax', 'taxName'],
      ['elterngeld', 'elName'], ['wunsch', 'wnName'], ['abfindung', 'abName'],
      ['minijob', 'mjName'], ['vertraege', 'ctName']
    ].map(function (row) {
      var label = n('nav.' + row[0]) !== 'nav.' + row[0] ? n('nav.' + row[0]) : t(lang, row[1]);
      if (row[0] === 'nebenkosten' || row[0] === 'pension' || row[0] === 'tax') {
        label = (window.AUSKOMMEN_MODULES ? window.AUSKOMMEN_MODULES.t(lang, row[1]) : t(lang, row[1]));
      }
      return menuItem(lang, row[0], row[0], label, '');
    }).join('');
    var law = menuItem(lang, 'law', 'law', n('nav.law'), '');

    var langs = [['ar', '\u0627\u0644\u0639\u0631\u0628\u064a\u0629'], ['en', 'English'], ['de', 'Deutsch']]
      .map(function (l) {
        return '<button type="button" data-lang="' + l[0] + '" class="' + (lang === l[0] ? 'is-on' : '') + '">' + esc(l[1]) + '</button>';
      }).join('');
    return '<section class="screen is-active">' +
      '<div class="card" style="margin-top:6px">' +
        '<h2 style="margin-bottom:4px">' + esc(t(lang, 'menu')) + '</h2>' +
        '<p class="hint" style="margin-top:0">' + esc(t(lang, 'menuSub')) + '</p>' +
      '</div>' +
      '<div class="card">' +
        '<h3>' + esc(t(lang, 'langTitle')) + '</h3>' +
        '<div class="segmented three" role="group" aria-label="Language">' + langs + '</div>' +
      '</div>' +
      '<h4 class="txgroup">' + esc(t(lang, 'groupNav')) + '</h4>' + core +
      '<h4 class="txgroup">' + esc(t(lang, 'groupTools')) + '</h4>' + tools +
      '<h4 class="txgroup">' + esc(t(lang, 'groupLaw')) + '</h4>' + law +
      '<button class="btn ghost" data-go="__close" style="margin:14px 0 24px">' +
        esc(t(lang, 'close')) + '</button>' +
      '</section>';
  }

  /* ---------------- Elterngeld ---------------- */

  function elterngeld(lang, st) {
    var net = pn(st.net);
    if (!isFinite(net) || net <= 0) return null;
    var rate;
    if (net <= 0) rate = 0;
    else if (net < 1000) rate = Math.min(100, 67 + (1000 - net) / 20);
    else if (net <= 1200) rate = 67;
    else rate = Math.max(65, 67 - 0.1 * ((net - 1200) / 2));
    var raw = net * rate / 100;
    var amount = Math.max(300, Math.min(1800, raw));
    var bonus = st.sib ? Math.max(75, amount * 0.1) : 0;
    var base = amount + bonus;
    var plus = Math.max(150, Math.min(900, amount / 2));
    var plusBonus = st.sib ? Math.max(37.5, bonus / 2) : 0;
    return { rate: rate, raw: raw, amount: amount, bonus: bonus, base: base, plus: plus, plusBonus: plusBonus };
  }

  function renderElterngeld(ctx) {
    var lang = ctx.lang, st = (ctx.state && ctx.state.el) || {};
    var r = elterngeld(lang, st);
    if (!r) {
      // no income entered: no rate, no amount, no formula
      return '<section class="screen is-active">' +
        '<div class="card" style="margin-top:6px">' +
          '<h2 style="margin-bottom:4px">' + esc(t(lang, 'elName')) + '</h2>' +
          '<p class="hint" style="margin-top:0">' + esc(t(lang, 'elSub')) + '</p>' +
          '<label class="field"><span>' + esc(t(lang, 'elNet')) + '</span>' +
            '<input data-num id="elNet" data-t2="el.net" type="text" inputmode="decimal" value="' + esc(st.net || '') + '"></label>' +
          fieldNote(lang, st.net) +
          '<p class="hint">' + esc(t(lang, 'elNeed')) + '</p>' +
        '</div>' +
        '<div class="card"><h3>' + esc(t(lang, 'elLimit')) + '</h3>' +
          '<p class="hint" style="margin-top:0">' + esc(t(lang, 'elLimitTxt')) + '</p>' +
          '<p class="txlegal">' + esc(t(lang, 'elNote')) + '</p>' +
          '<a class="txsrc" href="https://www.gesetze-im-internet.de/beeg/__2.html" target="_blank" rel="noopener">' + esc(t(lang, 'srcBEEG2')) + '</a></div>' +
        '</section>';
    }
    var plus = !!st.plus;
    var shown = plus ? r.plus : r.amount;
    var shownBonus = plus ? r.plusBonus : r.bonus;
    return '<section class="screen is-active">' +
      '<div class="card" style="margin-top:6px">' +
        '<h2 style="margin-bottom:4px">' + esc(t(lang, 'elName')) + '</h2>' +
        '<p class="hint" style="margin-top:0">' + esc(t(lang, 'elSub')) + '</p>' +
        '<label class="field"><span>' + esc(t(lang, 'elNet')) + '</span>' +
          '<input data-num id="elNet" data-t2="el.net" type="text" inputmode="decimal" value="' + esc(st.net || '') + '"></label>' +
        '<label class="chk"><input type="checkbox" data-t2="el.sib"' + (st.sib ? ' checked' : '') + '> ' + esc(t(lang, 'elSib')) + '</label>' +
        '<label class="chk"><input type="checkbox" data-t2="el.plus"' + (plus ? ' checked' : '') + '> ' + esc(t(lang, 'elPlus')) + '</label>' +
      '</div>' +
      '<div class="card">' +
        '<div class="bigamt"><span class="lbl">' + esc(plus ? 'ElterngeldPlus' : t(lang, 'elBase')) + '</span>' +
          '<strong>' + esc(eur(lang, shown + shownBonus)) + '</strong>' +
          '<span class="sub">' + esc(t(lang, 'elAmount')) + '</span></div>' +
        '<div class="txkv"><span>' + esc(t(lang, 'elRate')) + '</span><b>' + esc(pct(lang, r.rate)) + '</b></div>' +
        (shownBonus > 0 ? '<div class="txkv"><span>' + esc(t(lang, 'elBonus')) + '</span><b>' + esc(eur(lang, shownBonus)) + '</b></div>' : '') +
        '<div class="txkv"><span>' + esc(t(lang, 'elMin')) + '</span><b>' +
          esc(plus ? '150 \u2013 900 \u20ac' : '300 \u2013 1.800 \u20ac') + '</b></div>' +
      '</div>' +
      '<div class="card">' +
        '<h3>' + esc(t(lang, 'elCalc')) + '</h3>' +
        '<div class="formula">' + esc(eur(lang, pz(st.net))) + ' \u00d7 ' + esc(pct(lang, r.rate)) +
          ' = ' + esc(eur(lang, r.raw)) +
          (r.raw > 1800 ? ', ' + esc(fill(t(lang, 'elCap'), eur(lang, 1800))) : '') +
          (r.raw < 300 ? ', ' + esc(fill(t(lang, 'elFloor'), eur(lang, 300))) : '') + '</div>' +
        '<p class="hint">' + esc(t(lang, plus ? 'elMinPlus' : 'elMinBase')) + '</p>' +
        '<a class="txsrc" href="https://www.gesetze-im-internet.de/beeg/__2.html" target="_blank" rel="noopener">' + esc(t(lang, 'srcBEEG2')) + '</a> ' +
        '<a class="txsrc" href="https://www.gesetze-im-internet.de/beeg/__4a.html" target="_blank" rel="noopener">' + esc(t(lang, 'srcBEEG4a')) + '</a>' +
      '</div>' +
      '<div class="card">' +
        '<h3>' + esc(t(lang, 'elLimit')) + '</h3>' +
        '<p class="hint" style="margin-top:0">' + esc(t(lang, 'elLimitTxt')) + '</p>' +
        '<p class="txlegal">' + esc(t(lang, 'elNote')) + '</p>' +
      '</div>' +
      '</section>';
  }

  /* ---------------- Wunsch-Netto ---------------- */

  function wunschNetto(state, target) {
    var lo = 0, hi = 30000, mid, best = 0, bestDiff = 1e9;
    for (var i = 0; i < 60; i++) {
      mid = (lo + hi) / 2;
      var r = G.computeSalary(Object.assign({ grossMonthly: mid }, salaryOpts(state)));
      var d = r.monthly.net - target;
      if (Math.abs(d) < bestDiff) { bestDiff = Math.abs(d); best = mid; }
      if (d < 0) lo = mid; else hi = mid;
    }
    return Math.round(best);
  }

  function renderWunsch(ctx) {
    var lang = ctx.lang, state = ctx.state || {};
    var st = state.wn || {};
    var target = pz(st.target);
    if (!(target > 0)) {
      return '<section class="screen is-active">' +
        '<div class="card" style="margin-top:6px">' +
          '<h2 style="margin-bottom:4px">' + esc(t(lang, 'wnName')) + '</h2>' +
          '<p class="hint" style="margin-top:0">' + esc(t(lang, 'wnSub')) + '</p>' +
          '<label class="field"><span>' + esc(t(lang, 'wnTarget')) + '</span>' +
            '<input data-num data-t2="wn.target" type="text" inputmode="decimal" value="' + esc(st.target || '') + '"></label>' +
          fieldNote(lang, st.target) +
          '<p class="hint">' + esc(t(lang, 'wnNeed')) + '</p>' +
        '</div>' +
        '<div class="card"><p class="txlegal">' + esc(t(lang, 'wnNote')) + '</p>' +
          '<a class="txsrc" href="https://www.gesetze-im-internet.de/estg/__32a.html" target="_blank" rel="noopener">\u00a7 32a EStG \u2197</a></div>' +
        '</section>';
    }
    var gross = wunschNetto(state, target);
    var check = gross > 0 ? G.computeSalary(Object.assign({ grossMonthly: gross }, salaryOpts(state))) : null;
    return '<section class="screen is-active">' +
      '<div class="card" style="margin-top:6px">' +
        '<h2 style="margin-bottom:4px">' + esc(t(lang, 'wnName')) + '</h2>' +
        '<p class="hint" style="margin-top:0">' + esc(t(lang, 'wnSub')) + '</p>' +
        '<label class="field"><span>' + esc(t(lang, 'wnTarget')) + '</span>' +
          '<input data-num data-t2="wn.target" type="text" inputmode="decimal" value="' + esc(st.target || '') + '"></label>' +
      '</div>' +
      '<div class="card">' +
        '<div class="bigamt"><span class="lbl">' + esc(t(lang, 'wnGross')) + '</span>' +
          '<strong>' + esc(eur(lang, gross)) + '</strong>' +
          (check ? '<span class="sub">' + esc(t(lang, 'wnTarget')) + ': ' + esc(eur(lang, check.monthly.net)) + '</span>' : '') +
        '</div>' +
        (check ? '<div class="txkv"><span>' + esc(t(lang, 'lblTax')) + '</span><b>' + esc(eur(lang, check.monthly.lohnsteuer)) + '</b></div>' +
          '<div class="txkv"><span>' + esc(t(lang, 'lblSV')) + '</span><b>' + esc(eur(lang, check.monthly.socialTotal)) + '</b></div>' +
          '<div class="txkv"><span>' + esc(t(lang, 'lblNet')) + '</span><b>' + esc(eur(lang, check.monthly.net)) + '</b></div>' : '') +
      '</div>' +
      '<div class="card"><p class="txlegal">' + esc(t(lang, 'wnNote')) + '</p>' +
        '<a class="txsrc" href="https://www.gesetze-im-internet.de/estg/__32a.html" target="_blank" rel="noopener">\u00a7 32a EStG \u2197</a></div>' +
      '</section>';
  }

  /* ---------------- Abfindung ---------------- */

  function abfindung(state, amount, annualGross) {
    var opts = salaryOpts(state);
    var split = Number(opts.steuerklasse) === 3;
    var f = split ? G.tariffSplitting : G.tariff;
    var base = G.lohnsteuerJahr(annualGross, opts);
    var zve = base.zvjb;
    var L0 = base.jahresLohnsteuer;
    var taxNo = f(Math.floor(zve + amount));
    var taxFifth = L0 + 5 * (f(Math.floor(zve + amount / 5)) - L0);
    return {
      zve: zve, L0: L0, taxNo: taxNo, taxFifth: taxFifth,
      saving: taxNo - taxFifth, fifthBase: f(Math.floor(zve + amount / 5))
    };
  }

  function renderAbfindung(ctx) {
    var lang = ctx.lang, state = ctx.state || {};
    var st = state.ab || {};
    var amount = pz(st.amount);
    var annual = pz(st.salary) || pz((state.salary || {}).gross) * 12;
    var r = amount > 0 && annual > 0 ? abfindung(state, amount, annual) : null;
    return '<section class="screen is-active">' +
      '<div class="card" style="margin-top:6px">' +
        '<h2 style="margin-bottom:4px">' + esc(t(lang, 'abName')) + '</h2>' +
        '<p class="hint" style="margin-top:0">' + esc(t(lang, 'abSub')) + '</p>' +
        '<label class="field"><span>' + esc(t(lang, 'abAmount')) + '</span>' +
          '<input data-num data-t2="ab.amount" type="text" inputmode="decimal" value="' + esc(st.amount || '') + '"></label>' +
        '<label class="field"><span>' + esc(t(lang, 'abSalary')) + '</span>' +
          '<input data-num data-t2="ab.salary" type="text" inputmode="decimal" value="' + esc(st.salary || '') + '"></label>' +
      '</div>' +
      (r ? '<div class="card">' +
        '<div class="txkv"><span>' + esc(t(lang, 'abWithout')) + '</span><b>' + esc(eur(lang, r.taxNo)) + '</b></div>' +
        '<div class="txkv"><span>' + esc(t(lang, 'abWith')) + '</span><b>' + esc(eur(lang, r.taxFifth)) + '</b></div>' +
        '<div class="txkv"><span>' + esc(t(lang, 'abSave')) + '</span><b>' + esc(eur(lang, r.saving)) + '</b></div>' +
        '<h3 style="margin-top:14px">' + esc(t(lang, 'abCalc')) + '</h3>' +
        '<div class="formula">' + esc(t(lang, 'abZve')) + ' ' + esc(eur(lang, r.zve)) + '<br>' +
          esc(t(lang, 'abTaxOn')) + ' ' + esc(eur(lang, r.L0)) + '<br>' +
          esc(t(lang, 'abPlusFifth')) + ': ' + esc(eur(lang, amount / 5)) + ' \u2192 ' + esc(eur(lang, r.fifthBase)) + '<br>' +
          esc(t(lang, 'abDiff')) + ' ' + esc(eur(lang, r.fifthBase - r.L0)) + ' \u00d7 5 = ' + esc(eur(lang, r.taxFifth - r.L0)) + '</div>' +
        '<a class="txsrc" href="https://www.gesetze-im-internet.de/estg/__34.html" target="_blank" rel="noopener">\u00a7 34 EStG \u2197</a>' +
      '</div>' : '') +
      '<div class="card"><h3>' + esc(t(lang, 'abLimit')) + '</h3>' +
        '<p class="hint" style="margin-top:0">' + esc(t(lang, 'abLimitTxt')) + '</p></div>' +
      '</section>';
  }

  /* ---------------- Minijob / Midijob ---------------- */

  var MINI = 603, MIDI_LOW = 603.01, MIDI_HIGH = 2000;

  function midijob(gross) {
    var r = G.computeSalary({ grossMonthly: gross, steuerklasse: 1, bundesland: 'NW', kirche: false, children: 0, childrenUnder25: 0, zusatzbeitrag: 0.029 });
    var factor = 1 - (MIDI_HIGH - gross) / (MIDI_HIGH - MIDI_LOW);
    factor = Math.max(0, Math.min(1, factor));
    var svFull = r.monthly.socialTotal;
    var sv = svFull * factor;
    var tax = r.monthly.lohnsteuer + r.monthly.soli;
    return { factor: factor, sv: sv, svFull: svFull, tax: tax, net: gross - sv - tax };
  }

  function renderMinijob(ctx) {
    var lang = ctx.lang, state = ctx.state || {};
    var st = state.mj || {};
    var gross = pz(st.gross);
    var zone, body;
    if (gross <= 0) { zone = ''; body = ''; }
    else if (gross <= MINI) {
      zone = t(lang, 'mjZoneMini');
      var rvOpt = gross * 0.036;
      body = '<div class="txkv"><span>' + esc(t(lang, 'mjTake')) + '</span><b>' + esc(eur(lang, gross)) + '</b></div>' +
        '<p class="hint">' + esc(t(lang, 'mjMiniNote').split('{x}').join(eur(lang, rvOpt))) + '</p>';
    } else if (gross <= MIDI_HIGH) {
      var m = midijob(gross);
      zone = t(lang, 'mjZoneMid');
      body = '<div class="txkv"><span>' + esc(t(lang, 'mjFactor')) + '</span><b>' + esc(pct(lang, m.factor * 100)) + '</b></div>' +
        '<div class="txkv"><span>' + esc(t(lang, 'lblSV')) + '</span><b>' + esc(eur(lang, m.sv)) + '</b></div>' +
        '<div class="txkv"><span>' + esc(t(lang, 'lblTax')) + '</span><b>' + esc(eur(lang, m.tax)) + '</b></div>' +
        '<div class="txkv"><span>' + esc(t(lang, 'mjTake')) + '</span><b>' + esc(eur(lang, m.net)) + '</b></div>';
    } else {
      var n = G.computeSalary({ grossMonthly: gross, steuerklasse: 1, bundesland: 'NW', kirche: false, children: 0, childrenUnder25: 0, zusatzbeitrag: 0.029 });
      zone = t(lang, 'mjZoneNorm');
      body = '<div class="txkv"><span>' + esc(t(lang, 'lblSV')) + '</span><b>' + esc(eur(lang, n.monthly.socialTotal)) + '</b></div>' +
        '<div class="txkv"><span>' + esc(t(lang, 'lblTax')) + '</span><b>' + esc(eur(lang, n.monthly.lohnsteuer)) + '</b></div>' +
        '<div class="txkv"><span>' + esc(t(lang, 'mjTake')) + '</span><b>' + esc(eur(lang, n.monthly.net)) + '</b></div>';
    }
    return '<section class="screen is-active">' +
      '<div class="card" style="margin-top:6px">' +
        '<h2 style="margin-bottom:4px">' + esc(t(lang, 'mjName')) + '</h2>' +
        '<p class="hint" style="margin-top:0">' + esc(t(lang, 'mjSub')) + '</p>' +
        '<label class="field"><span>' + esc(t(lang, 'mjGross')) + '</span>' +
          '<input data-num data-t2="mj.gross" type="text" inputmode="decimal" value="' + esc(st.gross || '') + '"></label>' +
      '</div>' +
      (zone ? '<div class="card"><div class="bigamt"><span class="lbl">' + esc(zone) + '</span>' +
        '<span class="sub" dir="ltr">603 \u20ac \u00b7 603,01\u20132.000 \u20ac \u00b7 2.000+ \u20ac</span></div>' + body + '</div>' : '') +
      '<div class="card"><p class="txlegal">' + esc(t(lang, 'mjNote')) + '</p>' +
        '<a class="txsrc" href="https://www.deutsche-rentenversicherung.de/DRV/DE/Ueber-uns-und-Presse/Presse/Meldungen/2026/260223-minijob-midijob-verdienstgrenzen-steigen" target="_blank" rel="noopener">Deutsche Rentenversicherung 2026 \u2197</a></div>' +
      '</section>';
  }

  /* ---------------- Vertragsfristen ---------------- */

  // Zero means zero: no minimum term is an open-ended contract, no notice period
  // means the term end itself. Nothing is filled in for the user.
  function nextDeadline(c) {
    var months = pz(c.months);
    var noticeDays = Math.round(pz(c.notice) * 7);
    var today = todayISO();
    if (!(months > 0)) return { dl: '', left: null, open: true, expired: false };
    if (!c.auto) {
      var dl0 = addDaysISO(addMonthsISO(c.start, months), -noticeDays);
      var left0 = daysBetween(today, dl0);
      return { dl: dl0, left: left0, open: false, expired: left0 < 0 };
    }
    for (var k = 1; k <= 40; k++) {
      var dl = addDaysISO(addMonthsISO(c.start, months * k), -noticeDays);
      var left = daysBetween(today, dl);
      if (left >= 0) return { dl: dl, left: left, open: false, expired: false };
    }
    return { dl: '', left: null, open: false, expired: true };
  }

  function renderVertraege(ctx) {
    var lang = ctx.lang, state = ctx.state || {};
    var raw = (state && state.raw) || {};
    var list = state.ct || [];
    var today = todayISO();
    var rows = list.map(function (c) {
      var n = nextDeadline(c);
      var line, badge;
      if (n.open) { line = t(lang, 'ctOpen'); badge = '—'; }
      else if (n.expired) { line = t(lang, c.auto ? 'ctEnded' : 'ctExpired'); badge = '—'; }
      else { line = t(lang, 'ctNext') + ': ' + dateLabel(lang, n.dl); badge = n.left + ' ' + t(lang, 'ctDays'); }
      return '<div class="ctrow' + (n.expired ? ' is-out' : '') + '">' +
        '<div class="ctmain"><b>' + esc(c.name || '—') + '</b>' +
        '<span>' + esc(line) + '</span></div>' +
        '<div class="ctbadge">' + esc(badge) + '</div>' +
        '<button class="ctdel" data-ctdel="' + esc(c.id) + '" aria-label="' + esc(t(lang, 'ctDel')) + '">\u00d7</button>' +
        '</div>';
    }).join('');
    return '<section class="screen is-active">' +
      '<div class="card" style="margin-top:6px">' +
        '<h2 style="margin-bottom:4px">' + esc(t(lang, 'ctName')) + '</h2>' +
        '<p class="hint" style="margin-top:0">' + esc(t(lang, 'ctSub')) + '</p>' +
        '<label class="field"><span>' + esc(t(lang, 'ctStart')) + '</span><input id="ctStart" type="date" value="' + today + '"></label>' +
        '<p class="hint ctdateline" id="ctStartHint">' + esc(dateLabel(lang, today)) + '</p>' +
        '<div class="grid2">' +
          '<label class="field"><span>' + esc(t(lang, 'ctMonths')) + '</span>' +
            '<input data-num inputmode="numeric" id="ctMonths" type="text" value="' + esc(raw.ctMonths || '12') + '">' +
            '<p class="hint fielderr" id="ctMonthsErr"' + (raw.ctMonths ? '' : ' hidden') + '>' + (raw.ctMonths ? esc(t(lang, 'errNumber')) : '') + '</p></label>' +
          '<label class="field"><span>' + esc(t(lang, 'ctNotice')) + '</span>' +
            '<input data-num inputmode="numeric" id="ctNotice" type="text" value="' + esc(raw.ctNotice || '4') + '">' +
            '<p class="hint fielderr" id="ctNoticeErr"' + (raw.ctNotice ? '' : ' hidden') + '>' + (raw.ctNotice ? esc(t(lang, 'errNumber')) : '') + '</p></label>' +
        '</div>' +
        '<label class="chk"><input id="ctAuto" type="checkbox" checked> ' + esc(t(lang, 'ctAuto')) + '</label>' +
        '<label class="field"><span>' + esc(t(lang, 'ctNameLbl')) + '</span><input id="ctName" type="text" maxlength="40" placeholder="' + esc(t(lang, 'ctNamePh')) + '"></label>' +
        '<button class="btn" id="ctAdd">' + esc(t(lang, 'ctAdd')) + '</button>' +
      '</div>' +
      '<div class="card">' + (rows || '<p class="hint">' + esc(t(lang, 'ctEmpty')) + '</p>') + '</div>' +
      '<div class="card"><p class="hint" style="margin-top:0">' + esc(t(lang, 'ctLaw')) + '</p>' +
        '<a class="txsrc" href="https://www.gesetze-im-internet.de/bgb/__309.html" target="_blank" rel="noopener">\u00a7 309 BGB \u2197</a></div>' +
      '</section>';
  }

  /* ---------------- card on the overview screen ---------------- */

  function deadlineCard(lang, state) {
    var list = (state.ct || []).map(function (c) {
      var n = nextDeadline(c);
      return { c: c, dl: n.dl, left: n.open || n.expired ? null : n.left };
    }).filter(function (x) { return x.left !== null && x.left <= 90; })
      .sort(function (a, b) { return a.left - b.left; });
    var body = list.length
      ? list.map(function (x) {
          return '<div class="ctrow"><div class="ctmain"><b>' + esc(x.c.name || '—') + '</b>' +
            '<span>' + esc(dateLabel(lang, x.dl)) + '</span></div>' +
            '<div class="ctbadge">' + x.left + ' ' + esc(t(lang, 'ctDays')) + '</div></div>';
        }).join('')
      : '<p class="hint" style="margin:0">' + esc(t(lang, 'ctNone')) + '</p>';
    return '<div class="card dlcard"><h3>' + esc(t(lang, 'ct90')) + '</h3>' + body + '</div>';
  }

  window.AUSKOMMEN_T2UI = {
    renderMenu: renderMenu,
    renderElterngeld: renderElterngeld,
    renderWunsch: renderWunsch,
    renderAbfindung: renderAbfindung,
    renderMinijob: renderMinijob,
    renderVertraege: renderVertraege,
    deadlineCard: deadlineCard,
    icon: function (name) { return MI[name] || ''; },
    elterngeld: elterngeld,
    abfindung: abfindung,
    nextDeadline: nextDeadline,
    dateLabel: dateLabel,
    midijob: midijob
  };
})();
