/*
 * GeldCore — German gross-to-net and expense maths for 2026.
 * Every figure carries its legal source. Nothing here is tax advice.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.GeldCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var PARAMS = {
    year: 2026,

    // § 32a Abs. 1 EStG, version valid from Veranlagungszeitraum 2026
    // (gesetze-im-internet.de/estg/__32a.html, read 2026-12-13)
    tariff: {
      gfb: 12348,      // Grundfreibetrag, zone 1 ends here
      z2end: 17799,    // zone 2 ends here
      z3end: 69878,    // zone 3 ends here
      z4end: 277825,   // zone 4 ends here
      a2: 914.51, b2: 1400,
      a3: 173.10, b3: 2397, c3: 1034.87,
      r4: 0.42, c4: 11135.63,
      r5: 0.45, c5: 19470.38
    },

    // § 39b Abs. 2 Satz 5 Nr. 3 EStG (Vorsorgepauschale), BMF-Schreiben 14.08.2025
    anPauschbetrag: 1230,     // § 9a Satz 1 Nr. 1 Buchst. a EStG
    saPauschbetrag: 36,       // § 10c Satz 1 EStG, 36 in every class of the Lohnsteuerabzug
    entlastungAlleinerziehend: 4260, // § 24b Abs. 2 EStG
    entlastungWeiteresKind: 240,
    avDeckelKVPV: 1900,       // § 39b Abs. 2 S. 5 Nr. 3 Buchst. e EStG

    // Sozialversicherung 2026 (Sozialversicherungsrechengrößen-Verordnung 2026)
    bbgKvPvYear: 69750,       // monthly 5.812,50
    bbgRvAvYear: 101400,      // monthly 8.450
    jaegYear: 77400,
    kvGeneral: 0.146,         // § 241 SGB V
    kvReduced: 0.14,          // § 243 SGB V (used inside the Vorsorgepauschale)
    zusatzDefault: 0.029,     // BMG Bekanntmachung 07.11.2025, BAnz AT 10.11.2025 B7
    pvGeneral: 0.036,         // § 55 Abs. 1 SGB XI via Verordnung, since 01.01.2025
    pvChildless: 0.006,       // § 55 Abs. 3 SGB XI
    pvChildDiscount: 0.0025,  // § 55 Abs. 3 Satz 4 SGB XI, 2nd to 5th child under 25
    pvSaxonyEmployee: 0.023,  // § 58 Abs. 3 SGB XI
    rv: 0.186,                // § 158 SGB VI, unchanged since 2018
    av: 0.026,                // § 341 Abs. 2 SGB III, since 01.01.2024

    // Solidaritätszuschlag
    soliRate: 0.055,          // § 4 Satz 1 SolzG 1995
    soliMilderung: 0.119,     // § 4 Satz 2 SolzG 1995
    soliFreigrenze: 20350,    // § 3 Abs. 3 SolzG 1995 for 2026
    soliFreigrenzeSplitting: 40700,

    // Kirchensteuer, rates set by Land law
    kirchensteuer: { BY: 0.08, BW: 0.08, default: 0.09 },

    // Geringfügigkeit / Übergangsbereich
    minijobGrenze: 603,       // § 8 Abs. 1a SGB IV, Bekanntmachung 07.11.2025
    midijobObergrenze: 2000,

    kinderfreibetrag: 4878,   // § 32 Abs. 6 EStG per child per parent (3.414 + 1.464)
    kindergeld: 259           // per child per month, since 01.01.2026
  };

  var BUNDESLAENDER = [
    { code: 'BW', ar: 'بادن-فورتمبيرغ' },
    { code: 'BY', ar: 'بافاريا' },
    { code: 'BE', ar: 'برلين' },
    { code: 'BB', ar: 'براندنبورغ' },
    { code: 'HB', ar: 'بريمن' },
    { code: 'HH', ar: 'هامبورغ' },
    { code: 'HE', ar: 'هيسن' },
    { code: 'MV', ar: 'مكلنبورغ-فوربومرن' },
    { code: 'NI', ar: 'ساكسونيا السفلى' },
    { code: 'NW', ar: 'شمال الراين-فستفاليا' },
    { code: 'RP', ar: 'راينلاند-بالاتينات' },
    { code: 'SL', ar: 'سارلاند' },
    { code: 'SN', ar: 'ساكسونيا' },
    { code: 'ST', ar: 'ساكسونيا-أنهالت' },
    { code: 'SH', ar: 'شليسفيغ-هولشتاين' },
    { code: 'TH', ar: 'تورينغن' }
  ];

  function floorEuro(x) {
    return Math.floor(x + 1e-9);
  }

  // One way in for every number the user types. German keyboards put the comma
  // on the decimal key, and a thousands dot is the German convention, so both
  // separators have to be read the German way: 2,9 -> 2.9 and 1.234,50 -> 1234.5.
  // Anything that is not a number comes back as NaN so callers can tell an empty
  // field apart from a typed zero.
  function parseNum(v) {
    if (typeof v === 'number') return isFinite(v) ? v : NaN;
    var s = String(v == null ? '' : v).trim();
    if (!s) return NaN;
    s = s.replace(/[\s\u00a0\u202f]/g, '').replace(/[€%]/g, '');
    if (!s || !/[0-9]/.test(s)) return NaN;
    var neg = s.charAt(0) === '-';
    s = s.replace(/-/g, '');
    if (s.indexOf(',') !== -1) {
      // comma is the decimal mark: every dot before it is a thousands mark
      s = s.replace(/\./g, '').replace(',', '.');
    } else {
      var dots = (s.match(/\./g) || []).length;
      if (dots > 1 || (dots === 1 && /^[0-9]{1,3}\.[0-9]{3}$/.test(s))) {
        // 1.234 and 1.234.567 are thousands marks, 2.9 and 8.75 are decimals
        s = s.replace(/\./g, '');
      }
    }
    if (!/^[0-9]+(\.[0-9]+)?$/.test(s)) return NaN;
    var n = Number(s);
    if (!isFinite(n)) return NaN;
    return neg ? -n : n;
  }

  // Same, but an unreadable or empty field counts as zero for the maths.
  function num0(v) {
    var n = parseNum(v);
    return isFinite(n) ? n : 0;
  }

  function isNum(v) {
    return isFinite(parseNum(v));
  }

  // § 32a Abs. 1 EStG: tax on the (already floored) taxable income
  function tariff(zvE) {
    var x = floorEuro(zvE);
    if (x <= 0) return 0;
    var t = PARAMS.tariff;
    var tax;
    if (x <= t.gfb) {
      return 0;
    } else if (x <= t.z2end) {
      var y = (x - t.gfb) / 10000;
      tax = (t.a2 * y + t.b2) * y;
    } else if (x <= t.z3end) {
      var z = (x - t.z2end) / 10000;
      tax = (t.a3 * z + t.b3) * z + t.c3;
    } else if (x <= t.z4end) {
      tax = t.r4 * x - t.c4;
    } else {
      tax = t.r5 * x - t.c5;
    }
    return floorEuro(tax);
  }

  // Marginal rate at a given taxable income: the rate on the last euro.
  function marginalRate(zvE) {
    var x = floorEuro(zvE);
    var t = PARAMS.tariff;
    if (x <= t.gfb) return 0;
    if (x <= t.z2end) { var y = (x - t.gfb) / 10000; return (2 * t.a2 * y + t.b2) / 10000; }
    if (x <= t.z3end) { var z = (x - t.z2end) / 10000; return (2 * t.a3 * z + t.b3) / 10000; }
    if (x <= t.z4end) return t.r4;
    return t.r5;
  }

  // Which of the five tariff zones a taxable income falls in (1..5).
  function zoneOf(zvE) {
    var x = floorEuro(zvE);
    var t = PARAMS.tariff;
    if (x <= t.gfb) return 1;
    if (x <= t.z2end) return 2;
    if (x <= t.z3end) return 3;
    if (x <= t.z4end) return 4;
    return 5;
  }

  // The five zones with their income range and marginal-rate band, for display.
  function zones() {
    var t = PARAMS.tariff;
    return [
      { n: 1, from: 0, to: t.gfb, rate: '0' },
      { n: 2, from: t.gfb + 1, to: t.z2end, rate: '14–24' },
      { n: 3, from: t.z2end + 1, to: t.z3end, rate: '24–42' },
      { n: 4, from: t.z3end + 1, to: t.z4end, rate: '42' },
      { n: 5, from: t.z4end + 1, to: null, rate: '45' }
    ];
  }

  // § 32a Abs. 5 EStG (Splitting)
  function tariffSplitting(zvE) {
    var half = floorEuro(floorEuro(zvE) / 2);
    return 2 * tariff(half);
  }

  function pvEmployeeRate(opts) {
    var children = Math.max(0, opts.children || 0);
    var under25 = opts.childrenUnder25 === undefined ? children : opts.childrenUnder25;
    var rate = opts.bundesland === 'SN' ? PARAMS.pvSaxonyEmployee : PARAMS.pvGeneral / 2;
    if (children === 0) rate += PARAMS.pvChildless;
    var discounted = Math.min(Math.max(0, under25 - 1), 4); // 2nd to 5th child
    rate -= PARAMS.pvChildDiscount * discounted;
    return rate;
  }

  // § 39b Abs. 2 Satz 5 Nr. 3 EStG
  function vorsorgepauschale(jahresArbeitslohn, opts) {
    var base = Math.max(0, jahresArbeitslohn);
    var zusatz = opts.zusatzbeitrag === undefined ? PARAMS.zusatzDefault : opts.zusatzbeitrag;
    var rvBase = Math.min(base, PARAMS.bbgRvAvYear);
    var kvBase = Math.min(base, PARAMS.bbgKvPvYear);
    var rv = PARAMS.rv / 2 * rvBase;
    var kv = (PARAMS.kvReduced / 2 + zusatz / 2) * kvBase;
    var pv = pvEmployeeRate(opts) * kvBase;
    var av = PARAMS.av / 2 * rvBase;
    var avCapped = Math.max(0, Math.min(av, PARAMS.avDeckelKVPV - (kv + pv)));
    var sum = rv + kv + pv + avCapped;
    return {
      total: Math.ceil(sum - 1e-9),
      rv: rv, kv: kv, pv: pv, av: avCapped
    };
  }

  function steuerklasseSplitting(sk) { return sk === 3; }

  // Lohnsteuer per § 39b Abs. 2 Sätze 5-7 EStG
  function lohnsteuerJahr(jahresBrutto, opts) {
    var sk = opts.steuerklasse || 1;
    var jahresArbeitslohn = Math.max(0, jahresBrutto - (opts.freibetragJahr || 0));
    var vp = vorsorgepauschale(jahresArbeitslohn, opts);
    var zvjb = jahresArbeitslohn;
    if (sk >= 1 && sk <= 5) zvjb -= PARAMS.anPauschbetrag;
    if (sk >= 1 && sk <= 5) zvjb -= PARAMS.saPauschbetrag;
    zvjb -= vp.total;
    if (sk === 2) {
      zvjb -= PARAMS.entlastungAlleinerziehend;
      zvjb -= PARAMS.entlastungWeiteresKind * Math.max(0, (opts.children || 0) - 1);
    }
    zvjb = Math.max(0, zvjb);

    var lst;
    if (sk === 3) {
      lst = tariffSplitting(zvjb);
    } else if (sk === 5 || sk === 6) {
      var hi = tariff(floorEuro(zvjb * 1.25));
      var lo = tariff(floorEuro(zvjb * 0.75));
      lst = 2 * (hi - lo);
      var min = 0.14 * zvjb;
      if (zvjb > 14071) {
        var max = floorEuro(0.14 * 14071) + floorEuro(0.42 * (zvjb - 14071));
        lst = Math.min(lst, max);
      }
      lst = Math.max(lst, min);
    } else {
      lst = tariff(zvjb);
    }
    lst = floorEuro(lst);
    return {
      jahresLohnsteuer: lst,
      zvjb: floorEuro(zvjb),
      vorsorgepauschale: vp,
      allowances: {
        an: (sk >= 1 && sk <= 5) ? PARAMS.anPauschbetrag : 0,
        sa: (sk >= 1 && sk <= 5) ? PARAMS.saPauschbetrag : 0,
        entlastung: sk === 2 ? PARAMS.entlastungAlleinerziehend + PARAMS.entlastungWeiteresKind * Math.max(0, (opts.children || 0) - 1) : 0
      }
    };
  }

  function floorCents(x) { return Math.floor(x * 100 + 1e-6) / 100; }

  // § 3, § 4 SolzG 1995. The base is the "Maßstabsteuer": the tax that would
  // arise with the child allowances deducted (§ 3 Abs. 2 SolzG 1995).
  function soliJahr(massstabsteuer, opts) {
    var splitting = (opts.steuerklasse === 3);
    var freigrenze = splitting ? PARAMS.soliFreigrenzeSplitting : PARAMS.soliFreigrenze;
    if (massstabsteuer <= freigrenze) return 0;
    var full = PARAMS.soliRate * massstabsteuer;
    var milderung = PARAMS.soliMilderung * (massstabsteuer - freigrenze);
    return floorCents(Math.min(full, milderung));
  }

  function kirchensteuerSatz(opts) {
    if (!opts.kirche) return 0;
    var byLand = PARAMS.kirchensteuer[opts.bundesland];
    return byLand === undefined ? PARAMS.kirchensteuer.default : byLand;
  }

  // Sozialversicherung: employee shares on the statutory bases
  function sozialversicherung(jahresBrutto, opts) {
    var g = Math.max(0, jahresBrutto);
    var zusatz = opts.zusatzbeitrag === undefined ? PARAMS.zusatzDefault : opts.zusatzbeitrag;
    var kvBase = Math.min(g, PARAMS.bbgKvPvYear);
    var rvBase = Math.min(g, PARAMS.bbgRvAvYear);
    var kvRate = PARAMS.kvGeneral / 2 + zusatz / 2;
    var pvRate = pvEmployeeRate(opts);
    var kv = kvRate * kvBase;
    var pv = pvRate * kvBase;
    var rv = PARAMS.rv / 2 * rvBase;
    var av = PARAMS.av / 2 * rvBase;
    return {
      kv: kv, pv: pv, rv: rv, av: av,
      total: kv + pv + rv + av,
      rates: { kv: kvRate, pv: pvRate, rv: PARAMS.rv / 2, av: PARAMS.av / 2 },
      bases: { kv: kvBase, rv: rvBase }
    };
  }

  function computeSalary(input) {
    var monthly = input.grossMonthly || 0;
    var months = input.months === undefined ? 12 : input.months;
    var annual = input.grossAnnual !== undefined ? input.grossAnnual : monthly * months;
    var opts = {
      steuerklasse: input.steuerklasse || 1,
      bundesland: input.bundesland || 'NW',
      kirche: !!input.kirche,
      children: input.children || 0,
      childrenUnder25: input.childrenUnder25 === undefined ? (input.children || 0) : input.childrenUnder25,
      zusatzbeitrag: input.zusatzbeitrag === undefined ? PARAMS.zusatzDefault : input.zusatzbeitrag,
      freibetragJahr: input.freibetragJahr || 0
    };
    var sv = sozialversicherung(annual, opts);
    var lst = lohnsteuerJahr(annual, opts);
    var kistSatz = kirchensteuerSatz(opts);
    // § 51 Abs. 1 EStG / § 3 Abs. 2 SolzG 1995: both the church tax and the
    // solidarity surcharge use the Maßstabsteuer, i.e. the tax with the child
    // allowances deducted, not the plain Lohnsteuer.
    var massstab = lst.jahresLohnsteuer;
    if ((opts.children || 0) > 0) {
      var zvbK = Math.max(0, lst.zvjb - PARAMS.kinderfreibetrag * opts.children);
      massstab = opts.steuerklasse === 3 ? tariffSplitting(zvbK) : tariff(zvbK);
    }
    var kist = floorCents(kistSatz * massstab);
    var soli = soliJahr(massstab, opts);
    var deductions = lst.jahresLohnsteuer + soli + kist + sv.total;
    var netAnnual = annual - deductions;
    return {
      year: PARAMS.year,
      annualGross: annual,
      monthlyGross: annual / months,
      annual: {
        gross: annual,
        lohnsteuer: lst.jahresLohnsteuer,
        soli: soli,
        kirchensteuer: kist,
        kv: sv.kv, pv: sv.pv, rv: sv.rv, av: sv.av,
        socialTotal: sv.total,
        deductions: deductions,
        net: netAnnual
      },
      monthly: {
        gross: annual / months,
        lohnsteuer: lst.jahresLohnsteuer / months,
        soli: soli / months,
        kirchensteuer: kist / months,
        kv: sv.kv / months, pv: sv.pv / months, rv: sv.rv / months, av: sv.av / months,
        socialTotal: sv.total / months,
        deductions: deductions / months,
        net: netAnnual / months
      },
      detail: {
        zvjb: lst.zvjb,
        allowances: lst.allowances,
        zone: zoneOf(lst.zvjb),
        marginalRate: marginalRate(lst.zvjb),
        vorsorgepauschale: lst.vorsorgepauschale.total,
        vorsorgeParts: lst.vorsorgepauschale,
        rates: sv.rates,
        kirchensteuerSatz: kistSatz,
        effectiveTaxRate: annual > 0 ? (lst.jahresLohnsteuer + soli + kist) / annual : 0,
        effectiveTotalRate: annual > 0 ? deductions / annual : 0
      },
      flags: {
        minijob: annual / 12 <= PARAMS.minijobGrenze,
        uebergangsbereich: (annual / 12 > PARAMS.minijobGrenze && annual / 12 <= PARAMS.midijobObergrenze),
        overJaeg: annual > PARAMS.jaegYear,
        bbgKvReached: annual > PARAMS.bbgKvPvYear,
        bbgRvReached: annual > PARAMS.bbgRvAvYear
      }
    };
  }

  return {
    PARAMS: PARAMS,
    BUNDESLAENDER: BUNDESLAENDER,
    tariff: tariff,
    tariffSplitting: tariffSplitting,
    marginalRate: marginalRate,
    zoneOf: zoneOf,
    parseNum: parseNum,
    num0: num0,
    isNum: isNum,
    zones: zones,
    vorsorgepauschale: vorsorgepauschale,
    pvEmployeeRate: pvEmployeeRate,
    lohnsteuerJahr: lohnsteuerJahr,
    soliJahr: soliJahr,
    sozialversicherung: sozialversicherung,
    computeSalary: computeSalary
  };
});
