/* Auskommen - tax levers screen (Steuerhebel 2026).
   Reads AUSKOMMEN_TAX (catalogue, German) and AUSKOMMEN_TAXI18N (labels + ar/en rows).
   Wording rules: no refund amount, no personalised claim; the paragraph decides. */
(function () {
  'use strict';

  var DATA = window.AUSKOMMEN_TAX || [];
  var I18N = window.AUSKOMMEN_TAXI18N || { en: { ui: {} } };

  function ui(lang, k) {
    var p = I18N[lang] || I18N.en;
    if (p && p.ui && p.ui[k] !== undefined) return p.ui[k];
    return (I18N.en.ui && I18N.en.ui[k]) || k;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function num(lang, v) {
    return (Number(v) || 0).toLocaleString('de-DE',
      { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function row(lang, i) {
    var d = DATA[i];
    if (!d) return { n: '', a: '', w: '', who: '', ev: '', src: '' };
    var p = I18N[lang] || I18N.en;
    var r = (p.t || [])[i] || [];
    return { n: r[0] || d.de, a: r[1] || '', w: r[2] || '', src: d.url };
  }
  function groupName(lang, g) {
    var k = { A: 'gA', B: 'gB', C: 'gC', D: 'gD', E: 'gE' }[g];
    return k ? ui(lang, k) : g;
  }

  /* ---------- deadline maths ---------- */

  function nextOccurrence(month, day) {
    var now = new Date();
    var y = now.getFullYear();
    var d = new Date(y, month - 1, day);
    if (d < new Date(now.getFullYear(), now.getMonth(), now.getDate())) d = new Date(y + 1, month - 1, day);
    return d;
  }
  function daysUntil(d) {
    var now = new Date();
    var a = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((d - a) / 86400000);
  }

  /* ---------- matching recorded spending ---------- */

  function textOf(x) {
    return [(x.note || ''), (x.name || ''), (x.cat || ''), (x.title || '')].join(' ').toLowerCase();
  }
  function matchLever(lang, state) {
    var year = String(new Date().getFullYear());
    var items = [];
    (state.entries || []).forEach(function (e) {
      if (String(e.date || '').slice(0, 4) !== year) return;
      items.push({ text: textOf(e), amount: Number(e.amount) || 0, label: e.note || e.cat || '', date: e.date });
    });
    (state.bills || []).forEach(function (b) {
      items.push({ text: textOf(b), amount: Number(b.amount) || 0, label: b.name || b.cat || '', date: '' });
    });
    var hits = [];
    DATA.forEach(function (d, i) {
      if (!d.match || !d.match.length) return;
      var sum = 0, labels = [];
      items.forEach(function (it) {
        if (!it.text) return;
        for (var k = 0; k < d.match.length; k++) {
          if (it.text.indexOf(d.match[k]) !== -1) {
            sum += it.amount;
            if (labels.length < 3 && labels.indexOf(it.label) === -1) labels.push(it.label);
            break;
          }
        }
      });
      if (sum > 0) hits.push({ i: i, sum: sum, labels: labels });
    });
    hits.sort(function (a, b) { return b.sum - a.sum; });
    return hits;
  }

  /* ---------- one lever ---------- */

  function detail(lang, i) {
    var r = row(lang, i), d = DATA[i];
    var out = '<div class="txdetail">';
    out += '<div class="txkv"><span>' + esc(ui(lang, 'fAmount')) + '</span><b>' + esc(r.a) + '</b></div>';
    if (r.w) out += '<div class="txkv"><span>' + esc(ui(lang, 'fTrap')) + '</span><b>' + esc(r.w) + '</b></div>';
    if (d.flag === 'unverified') {
      out += '<p class="txflag"><b>' + esc(ui(lang, 'flagT')) + ':</b> ' + esc(ui(lang, 'flagB')) + '</p>';
    }
    if (r.src) {
      out += '<a class="txsrc" href="' + esc(r.src) + '" target="_blank" rel="noopener">' +
        esc(ui(lang, 'fOpen')) + ' \u2197</a>';
    }
    return out + '</div>';
  }

  function leverRow(lang, i, extra) {
    var r = row(lang, i);
    return '<details class="txrow">' +
      '<summary><span class="txnum">' + DATA[i].n + '</span>' +
      '<span class="txname">' + esc(r.n) + '</span>' +
      (extra ? '<span class="txbadge">' + extra + '</span>' : '') +
      '<span class="txchev">\u203a</span></summary>' +
      detail(lang, i) +
      '</details>';
  }

  /* ---------- screen ---------- */

  function render(ctx) {
    var lang = ctx.lang || 'en';
    var state = ctx.state || {};
    var hits = matchLever(lang, state);

    var html = '<section class="screen is-active">';

    /* header + mechanic */
    html += '<div class="card" style="margin-top:6px">' +
      '<h2 style="margin-bottom:4px">' + esc(ui(lang, 'title')) + '</h2>' +
      '<p class="hint" style="margin-top:0">' + esc(ui(lang, 'sub')) + '</p>' +
      '</div>';

    html += '<div class="card txmech">' +
      '<h3>' + esc(ui(lang, 'mechT')) + '</h3>' +
      '<p>' + esc(ui(lang, 'mech1')) + '</p>' +
      '<p>' + esc(ui(lang, 'mech2')) + '</p>' +
      '<p class="txlegal">' + esc(ui(lang, 'mech3')) + '</p>' +
      '</div>';

    /* from recorded spending */
    html += '<div class="card">' +
      '<h3>' + esc(ui(lang, 'fromSpend')) + '</h3>' +
      '<p class="hint" style="margin-top:0">' + esc(ui(lang, 'fromSpendSub')) + '</p>';
    if (!hits.length) {
      html += '<p class="hint">' + esc(ui(lang, 'noSpend')) + '</p>';
    } else {
      hits.forEach(function (h) {
        var r = row(lang, h.i);
        html += leverRow(lang, h.i, esc(ui(lang, 'rec')) + ' ' + num(lang, h.sum) + ' \u20ac');
      });
    }
    html += '</div>';

    /* deadlines */
    var dec31 = nextOccurrence(12, 31);
    var left = daysUntil(dec31);
    html += '<div class="card">' +
      '<h3>' + esc(ui(lang, 'deadlineT')) + '</h3>' +
      '<p class="hint" style="margin-top:0">' + esc(ui(lang, 'deadlineSub')) + '</p>';
    [['d1', 12, 15], ['d2', 11, 30], ['d3', 12, 31]].forEach(function (d) {
      var when = nextOccurrence(d[1], d[2]);
      var n = daysUntil(when);
      var badge = when.getFullYear() > new Date().getFullYear()
        ? String(when.getFullYear())
        : (n + '\u00a0' + ui(lang, n === 1 ? 'day1' : 'days'));
      html += '<div class="txdate">' +
        '<span class="txdays">' + esc(badge) + '</span>' +
        '<span class="txt">' + esc(ui(lang, d[0])) + '</span></div>';
    });
    var order = [20, 21, 22, 3, 12, 2, 4, 5, 6, 7, 32, 33, 34, 38];
    var shown = order.filter(function (i) { return DATA[i] && DATA[i].yearEnd; });
    if (left >= 0) {
      shown.forEach(function (i) { html += leverRow(lang, i, left + ' ' + ui(lang, 'days')); });
    }
    html += '</div>';

    /* everything, grouped */
    html += '<div class="card">' +
      '<h3>' + esc(ui(lang, 'allT')) + '</h3>';
    ['A', 'B', 'C', 'D', 'E'].forEach(function (g) {
      var idx = [];
      DATA.forEach(function (d, i) { if (d.group === g) idx.push(i); });
      if (!idx.length) return;
      html += '<h4 class="txgroup">' + esc(groupName(lang, g)) + '</h4>';
      idx.forEach(function (i) { html += leverRow(lang, i, ''); });
    });
    html += '</div>';

    html += '<p class="disclaimer">' + esc(ui(lang, 'legal')) + '</p>';
    html += '</section>';
    return html;
  }

  window.AUSKOMMEN_TAXUI = { render: render, matchLever: matchLever };
})();
