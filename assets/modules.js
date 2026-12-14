/* Auskommen — two extra modules: operating-cost statement check and pension gap.
   Both are deterministic rule checks with the statute shown next to each finding.
   They are not legal or tax advice, and the wording says so. */
(function () {
  'use strict';

  var G = window.GeldCore;
  var pn = function (v) { return G ? G.parseNum(v) : Number(v); };
  var pz = function (v) { return G ? G.num0(v) : (Number(v) || 0); };
  var has = function (v) { return G ? G.isNum(v) : (v !== '' && v != null && isFinite(Number(v))); };

  var M = {
    ar: {
      back: 'رجوع',
      tools: 'الأدوات',
      toolsSub: 'تلات أدوات: كشف المصاريف، فرق المعاش، وبنود الضريبة لعام 2026.',
      taxName: 'روافع الضريبة 2026',
      taxTag: 'روافع الضريبة · Steuerhebel',
      nbName: 'فحص كشف المصاريف',
      nbTag: 'كشف المصاريف · Nebenkostenabrechnung',
      nbWhat: 'تحط بنود الكشف بإيدك، والتطبيق يقولك البند مسموح ولا لأ، والقسمة صح ولا غلط، وميعاد الاعتراض لسه مفتوح ولا لأ. من غير ما ترفع الورقة لأي حد.',
      rvName: 'فرق المعاش',
      rvTag: 'فرق المعاش · Rentenlücke',
      rvWhat: 'تدخل أرقام ورقة المعاش وتشوف السنة الناقصة بتكلفك كام، ولو عايز تشتريها بتدفع كام.',
      nbPeriod: 'نهاية فترة الحساب',
      nbReceived: 'الكشف وصلك إمتى',
      nbAdvance: 'إجمالي اللي دفعته مقدم',
      nbTotal: 'إجمالي اللي اتطالب بيه',
      nbArea: 'مساحة الشقة (م²)',
      nbUnits: 'عدد الوحدات في العمارة',
      nbLines: 'بنود الكشف',
      nbLinesHint: 'اكتب المبلغ اللي في الكشف جنب كل بند. سيب الباقي فاضي.',
      nbKey: 'القسمة',
      nbHeatShare: 'نسبة التدفئة بالقسمة على الاستهلاك (%)',
      nbHeatShareHint: 'لو الكشف بيقول النسبة، اكتبها. سيبها فاضية لو مش مكتوبة.',
      nbCo2: 'انبعاثات المبنى (كجم CO₂/م²/سنة)',
      nbCo2Hint: 'لو مكتوبة في الكشف. سيبها فاضية لو مش موجودة.',
      nbCheck: 'افحص الكشف',
      nbFindings: 'النتيجة',
      nbNoFindings: 'مفيش حاجة واضحة مخالفة في اللي دخلته. ده مش معناه إن الكشف سليم 100%، بس مفيش مخالفة ظاهرة للقواعد اللي التطبيق بيعرفها.',
      nbDeadlineOk: 'ميعاد الاعتراض لسه مفتوح: فاضل {days} يوم (آخر يوم {date}).',
      nbDeadlineSoon: 'فاضل {days} يوم بس على آخر ميعاد للاعتراض ({date}).',
      nbDeadlinePassed: 'ميعاد الاعتراض عدّى ({date}).',
      nbLate: 'الكشف وصل بعد 12 شهر من نهاية الفترة، وده معناه إن المالك مش حقّه يطالب بمبلغ إضافي (§ 556 Abs. 3 BGB).',
      nbLetter: 'نموذج الاعتراض بالألماني',
      nbLetterHint: 'نموذج جاهز. املا الأقواس باسمك وعنوانك، وابعته بالبريد المسجل. ده مش استشارة قانونية.',
      nbCopy: 'انسخ النص',
      nbCopied: 'اتنسخ.',
      nbGoUnion: 'الحالة محتاجة حد متخصص؟ جمعية المستأجرين أو محامي. مش التطبيق اللي بيقرر.',
      nbTotalMismatch: 'مجموع البنود {sum} € مش مطابق للإجمالي اللي اتطالب بيه {total} €. فرق {diff} €.',
      nbBalance: 'الفرق بين اللي دفعته واللي اتطالب بيه: {amount} € {side}.',
      nbCredit: 'لصالحك',
      nbDebt: 'عليك',
      nbNotAllowed: '{item}: البند ده مش من مصاريف التشغيل المسموح تحميلها على المستأجر (§ 1 Abs. 2 BetrKV).',
      nbHeatCut: 'التدفئة مش مقسومة على الاستهلاك. ليك حق تخصم 15% من نصيبك في التدفئة والمياه الساخنة (§ 12 HeizkostenV).',
      nbHeatRange: 'نسبة الاستهلاك في التدفئة {share}%، والقانون بيقول من 50% لـ70% (§ 7 HeizkostenV).',
      nbCo2Missing: 'فيه تكلفة تدفئة من غير ما الكشف يوضح توزيع تكلفة CO₂. اطلب التوزيع (§ 5 CO2KostAufG).',
      nbCo2Share: 'انبعاثات {kg} كجم/م²/سنة معناها نصيبك {tenant}% ونصيب المالك {landlord}% من تكلفة CO₂ (ملحق CO2KostAufG).',
      nbRule: 'النص',
      nbVerify: 'الأرقام دي محسوبة من نص القانون، ومش بديل عن مراجعة جمعية المستأجرين.',
      rvPensionNow: 'معاشك المتوقع في الشهر (من ورقة المعاش)',
      rvGross: 'مرتبك الإجمالي في الشهر',
      rvGapYears: 'سنين ناقصة (من غير اشتراك)',
      rvEarlyMonths: 'عايز تخرج بدري كام شهر',
      rvCalc: 'احسب',
      rvPoints: 'نقط معاشك دلوقتي',
      rvPointsHint: 'النقطة = {rentenwert} € في الشهر. معاشك ÷ النقطة = عدد النقط.',
      rvYearValue: 'سنة شغل كاملة بمرتبك',
      rvYearValueHint: 'بتضيف {points} نقطة، يعني {euro} € في الشهر.',
      rvBuyCost: 'لو حبيت تشتري السنة دي بمساهمة اختيارية',
      rvBuyCostHint: 'بتتكلف {cost} € مرة واحدة، أو {min}–{max} € في الشهر. مسموح بس لو مش مؤمّن إجباريًا (§ 7 SGB VI).',
      rvEarly: 'الخروج بدري {months} شهر',
      rvEarlyHint: 'بيقلل المعاش {pct} (0,3% لكل شهر، بحد أقصى 14,4%).',
      rvGapCost: 'السنين الناقصة بتكلفك',
      rvGapCostHint: '{years} سنة × {euro} € = {total} € في الشهر، يعني {year} € في السنة.',
      rvArith: 'الحساب بالتفصيل',
      rvNoInput: 'اكتب معاشك المتوقع الأول.',
      rvSrc: 'المصادر: قيمة المعاش الحالية · aktueller Rentenwert 42,52 € (من 1.7.2026)، متوسط الدخل 2026 51.944 €، سعر النقطة 9.661,58 €، الحد الأدنى والأقصى للمساهمة الاختيارية 112,16 و1.571,70 € في الشهر — كلها من Deutsche Rentenversicherung.',
      disc: 'ده فحص للقواعد مش حكم قانوني، ومش استشارة. القرار النهائي للمحامي أو جمعية المستأجرين.',
      discNb: 'فحص للقواعد، وليس حكمًا قضائيًا. ما يجوز تحميله عليك في حالتك يقرره محامٍ أو جمعية المستأجرين.',
      discTax: 'المنطق التشريعي: هذه البنود قائمة. يمكنك المطالبة إذا تحققت شروطها. ومصلحة الضرائب تفحص كل حالة على حدة.'
    },
    en: {
      back: 'Back',
      tools: 'Tools',
      toolsSub: 'Three tools: the service-charge statement, the pension gap, and the 2026 tax items.',
      taxName: 'Tax levers 2026',
      taxTag: 'Steuerhebel',
      nbName: 'Service-charge check',
      nbTag: 'Nebenkostenabrechnung',
      nbWhat: 'Type in the lines of your statement. The app says whether an item may be charged, whether the split is allowed, and whether you can still object. Nothing is uploaded.',
      rvName: 'Pension gap',
      rvTag: 'Rentenlücke',
      rvWhat: 'Enter the figures from your pension statement and see what a missing year costs, and what buying it back would take.',
      nbPeriod: 'End of the billing period',
      nbReceived: 'When the statement reached you',
      nbAdvance: 'Total advance payments',
      nbTotal: 'Total charged',
      nbArea: 'Flat size (m²)',
      nbUnits: 'Units in the building',
      nbLines: 'The lines',
      nbLinesHint: 'Enter the amount shown for each item. Leave the rest empty.',
      nbKey: 'Allocation',
      nbHeatShare: 'Heating split by consumption (%)',
      nbHeatShareHint: 'Only if the statement states it. Leave empty if it does not.',
      nbCo2: 'Building emissions (kg CO₂/m²/year)',
      nbCo2Hint: 'Only if the statement shows it.',
      nbCheck: 'Check the statement',
      nbFindings: 'What I found',
      nbNoFindings: 'Nothing clearly wrong in what you entered. That does not make the statement correct, only that no rule this app knows was broken.',
      nbDeadlineOk: 'You can still object: {days} days left, until {date}.',
      nbDeadlineSoon: 'Only {days} days left to object ({date}).',
      nbDeadlinePassed: 'The objection window closed on {date}.',
      nbLate: 'The statement arrived more than 12 months after the period ended, so no extra payment can be claimed from you (§ 556 Abs. 3 BGB).',
      nbLetter: 'Objection letter, in German',
      nbLetterHint: 'A template. Fill in the brackets and send it by recorded mail. This is not legal advice.',
      nbCopy: 'Copy the text',
      nbCopied: 'Copied.',
      nbGoUnion: 'Does this need a person? The tenants association or a lawyer. The app does not decide that.',
      nbTotalMismatch: 'The lines add up to {sum} €, the statement charges {total} €. That is {diff} € apart.',
      nbBalance: 'You paid {amount} € {side} than charged.',
      nbCredit: 'less',
      nbDebt: 'more',
      nbNotAllowed: '{item}: this is not a service charge that can be passed to a tenant (§ 1 Abs. 2 BetrKV).',
      nbHeatCut: 'Heating is not split by consumption, so you may cut your share of heating and hot water by 15 % (§ 12 HeizkostenV).',
      nbHeatRange: 'The consumption share is {share} %, the law requires 50 to 70 % (§ 7 HeizkostenV).',
      nbCo2Missing: 'There is a heating cost but no CO₂ split. Ask for the split (§ 5 CO2KostAufG).',
      nbCo2Share: '{kg} kg/m²/year means you carry {tenant} % and the landlord {landlord} % of the CO₂ cost (Anlage CO2KostAufG).',
      nbRule: 'The rule',
      nbVerify: 'These are arithmetic checks against the statute, not a substitute for the tenants association.',
      rvPensionNow: 'Your projected monthly pension (from the statement)',
      rvGross: 'Your gross salary per month',
      rvGapYears: 'Years without contributions',
      rvEarlyMonths: 'Months you want to retire early',
      rvCalc: 'Calculate',
      rvPoints: 'Your pension points today',
      rvPointsHint: 'One point is {rentenwert} € a month. Pension ÷ point value = points.',
      rvYearValue: 'One full year at your salary',
      rvYearValueHint: 'Adds {points} points, which is {euro} € a month.',
      rvBuyCost: 'If you bought that year voluntarily',
      rvBuyCostHint: 'Costs {cost} € once, or {min} to {max} € a month. Only allowed if you are not compulsorily insured (§ 7 SGB VI).',
      rvEarly: 'Retiring {months} months early',
      rvEarlyHint: 'Cuts the pension by {pct} (0,3 % per month, at most 14,4 %).',
      rvGapCost: 'Your missing years cost',
      rvGapCostHint: '{years} years × {euro} € = {total} € a month, which is {year} € a year.',
      rvArith: 'The arithmetic, openly',
      rvNoInput: 'Enter your projected pension first.',
      rvSrc: 'Sources: pension point value 42,52 € (from 1 July 2026), average income 2026 of 51.944 €, one point costs 9.661,58 €, voluntary contributions 112,16 to 1.571,70 € a month, all from the Deutsche Rentenversicherung.',
      disc: 'A rule check, not a legal ruling, and not advice. The final call belongs to a lawyer or the tenants association.',
      discNb: 'A rule check, not a legal ruling. Whether an item may be charged in your case is for a lawyer or the tenants association to decide.',
      discTax: 'The legislator provides for these items. You can claim them if the conditions are met. The tax office decides each case on its own facts.'
    },
    de: {
      back: 'Zurück',
      tools: 'Werkzeuge',
      toolsSub: 'Drei Werkzeuge: Nebenkostenabrechnung, Rentenlücke und die Steuerposten für 2026.',
      taxName: 'Steuerhebel 2026',
      taxTag: '40 Posten mit Quelle',
      nbName: 'Nebenkosten prüfen',
      nbTag: 'Nebenkostenabrechnung',
      nbWhat: 'Sie tippen die Zeilen Ihrer Abrechnung ein. Die App sagt, ob eine Position umlagefähig ist, ob der Schlüssel zulässig ist und ob die Widerspruchsfrist noch läuft. Nichts wird hochgeladen.',
      rvName: 'Rentenlücke',
      rvTag: 'Rentenlücke',
      rvWhat: 'Zahlen aus der Renteninformation eingeben und sehen, was ein fehlendes Jahr kostet und was ein Ausgleich kosten würde.',
      nbPeriod: 'Ende des Abrechnungszeitraums',
      nbReceived: 'Zugang der Abrechnung',
      nbAdvance: 'Geleistete Vorauszahlungen',
      nbTotal: 'Insgesamt berechnet',
      nbArea: 'Wohnfläche (m²)',
      nbUnits: 'Wohneinheiten im Gebäude',
      nbLines: 'Die Positionen',
      nbLinesHint: 'Betrag aus der Abrechnung eintragen. Rest leer lassen.',
      nbKey: 'Verteilschlüssel',
      nbHeatShare: 'Heizung nach Verbrauch (%)',
      nbHeatShareHint: 'Nur wenn die Abrechnung es ausweist. Sonst leer lassen.',
      nbCo2: 'Emissionen des Gebäudes (kg CO₂/m²/Jahr)',
      nbCo2Hint: 'Nur wenn ausgewiesen.',
      nbCheck: 'Abrechnung prüfen',
      nbFindings: 'Was ich gefunden habe',
      nbNoFindings: 'In Ihren Eingaben ist nichts klar falsch. Das heißt nicht, dass die Abrechnung stimmt, nur dass keine Regel verletzt ist, die diese App kennt.',
      nbDeadlineOk: 'Widerspruch noch möglich: {days} Tage, bis {date}.',
      nbDeadlineSoon: 'Nur noch {days} Tage Zeit für den Widerspruch ({date}).',
      nbDeadlinePassed: 'Die Widerspruchsfrist endete am {date}.',
      nbLate: 'Die Abrechnung kam mehr als 12 Monate nach Ende des Zeitraums. Eine Nachforderung ist damit ausgeschlossen (§ 556 Abs. 3 BGB).',
      nbLetter: 'Widerspruchsschreiben, auf Deutsch',
      nbLetterHint: 'Eine Vorlage. Klammern ausfüllen, per Einschreiben senden. Das ist keine Rechtsberatung.',
      nbCopy: 'Text kopieren',
      nbCopied: 'Kopiert.',
      nbGoUnion: 'Braucht das einen Menschen? Mieterverein oder Anwalt. Das entscheidet die App nicht.',
      nbTotalMismatch: 'Die Positionen ergeben {sum} €, berechnet sind {total} €. Differenz {diff} €.',
      nbBalance: 'Sie haben {amount} € {side} gezahlt als berechnet.',
      nbCredit: 'weniger',
      nbDebt: 'mehr',
      nbNotAllowed: '{item}: Diese Position ist keine umlagefähige Betriebskostenart (§ 1 Abs. 2 BetrKV).',
      nbHeatCut: 'Die Heizung wird nicht verbrauchsabhängig abgerechnet. Sie dürfen Ihren Anteil an Heizung und Warmwasser um 15 % kürzen (§ 12 HeizkostenV).',
      nbHeatRange: 'Der Verbrauchsanteil liegt bei {share} %, das Gesetz verlangt 50 bis 70 % (§ 7 HeizkostenV).',
      nbCo2Missing: 'Es gibt Heizkosten, aber keine CO₂-Aufteilung. Fordern Sie die Aufteilung an (§ 5 CO2KostAufG).',
      nbCo2Share: '{kg} kg/m²/Jahr bedeutet: Sie tragen {tenant} %, der Vermieter {landlord} % der CO₂-Kosten (Anlage CO2KostAufG).',
      nbRule: 'Die Regel',
      nbVerify: 'Das sind Rechenprüfungen gegen den Gesetzestext, kein Ersatz für den Mieterverein.',
      rvPensionNow: 'Voraussichtliche Monatsrente (aus der Renteninformation)',
      rvGross: 'Bruttogehalt im Monat',
      rvGapYears: 'Jahre ohne Beiträge',
      rvEarlyMonths: 'Monate früher in Rente',
      rvCalc: 'Berechnen',
      rvPoints: 'Ihre Entgeltpunkte heute',
      rvPointsHint: 'Ein Punkt ist {rentenwert} € im Monat. Rente ÷ Punktwert = Punkte.',
      rvYearValue: 'Ein volles Jahr mit Ihrem Gehalt',
      rvYearValueHint: 'Bringt {points} Punkte, also {euro} € im Monat.',
      rvBuyCost: 'Wenn Sie dieses Jahr freiwillig zahlen',
      rvBuyCostHint: 'Kostet {cost} € einmalig oder {min} bis {max} € monatlich. Nur zulässig, wenn Sie nicht pflichtversichert sind (§ 7 SGB VI).',
      rvEarly: '{months} Monate früher',
      rvEarlyHint: 'Kürzt die Rente um {pct} (0,3 % je Monat, höchstens 14,4 %).',
      rvGapCost: 'Ihre fehlenden Jahre kosten',
      rvGapCostHint: '{years} Jahre × {euro} € = {total} € im Monat, also {year} € im Jahr.',
      rvArith: 'Die Rechnung, offen',
      rvNoInput: 'Bitte zuerst die voraussichtliche Rente eintragen.',
      rvSrc: 'Quellen: aktueller Rentenwert 42,52 € (ab 1.7.2026), Durchschnittsentgelt 2026 51.944 €, ein Punkt kostet 9.661,58 €, freiwillige Beiträge 112,16 bis 1.571,70 € monatlich, alles Deutsche Rentenversicherung.',
      disc: 'Eine Regelprüfung, kein Rechtsurteil und keine Beratung. Die Entscheidung liegt beim Anwalt oder Mieterverein.',
      discNb: 'Eine Regelprüfung, kein Rechtsurteil. Ob ein Posten in Ihrem Fall nicht berechnet werden darf, entscheidet der Mieterverein oder ein Anwalt.',
      discTax: 'Der Gesetzgeber sieht vor, dass diese Posten gelten. Sie können geltend machen, wenn die Voraussetzungen erfüllt sind. Das Finanzamt prüft im Einzelfall.'
    }
  };

  var NB_ITEMS = [
    { id: 'grundsteuer', key: 'area', ar: 'الضريبة العقارية', en: 'Property tax', de: 'Grundsteuer' },
    { id: 'wasser', key: 'area', ar: 'المياه', en: 'Water', de: 'Wasser' },
    { id: 'abwasser', key: 'area', ar: 'الصرف', en: 'Sewage', de: 'Abwasser' },
    { id: 'heizung', key: 'consumption', ar: 'التدفئة', en: 'Heating', de: 'Heizung' },
    { id: 'warmwasser', key: 'consumption', ar: 'المياه الساخنة', en: 'Hot water', de: 'Warmwasser' },
    { id: 'aufzug', key: 'units', ar: 'الأسانسير', en: 'Lift', de: 'Aufzug' },
    { id: 'muell', key: 'units', ar: 'الزبالة', en: 'Waste', de: 'Müll' },
    { id: 'reinigung', key: 'area', ar: 'تنظيف المبنى', en: 'Cleaning', de: 'Reinigung' },
    { id: 'garten', key: 'area', ar: 'الحديقة', en: 'Garden', de: 'Garten' },
    { id: 'beleuchtung', key: 'area', ar: 'نور السلم', en: 'Lighting', de: 'Beleuchtung' },
    { id: 'schornstein', key: 'area', ar: 'تنظيف المدخنة', en: 'Chimney', de: 'Schornstein' },
    { id: 'versicherung', key: 'area', ar: 'تأمين المبنى', en: 'Insurance', de: 'Versicherung' },
    { id: 'hauswart', key: 'units', ar: 'الفرّاش', en: 'Caretaker', de: 'Hauswart' },
    { id: 'verwaltung', key: 'area', ar: 'مصاريف إدارة', en: 'Administration', de: 'Verwaltung' },
    { id: 'sonstiges', key: 'area', ar: 'بنود تانية', en: 'Other items', de: 'Sonstige' }
  ];

  var KEYS = ['area', 'units', 'persons', 'consumption'];
  var KEY_LABEL = {
    area: { ar: 'مساحة', en: 'Area', de: 'Fläche' },
    units: { ar: 'وحدات', en: 'Units', de: 'Einheiten' },
    persons: { ar: 'أفراد', en: 'People', de: 'Personen' },
    consumption: { ar: 'استهلاك', en: 'Consumption', de: 'Verbrauch' }
  };

  // Anlage CO2KostAufG, ten steps
  var CO2_TABLE = [
    [12, 100], [17, 90], [22, 80], [27, 70], [32, 60],
    [37, 50], [42, 40], [47, 30], [52, 20], [Infinity, 5]
  ];

  var RENTENWERT = 42.52;
  var DURCHSCHNITT = 51944;
  var PUNKT_KOSTEN = 9661.58;
  var FREIWILLIG_MIN = 112.16;
  var FREIWILLIG_MAX = 1571.70;
  var BBG_RV = 101400;
  var ABSCHLAG_PRO_MONAT = 0.003;
  var ABSCHLAG_MAX = 0.144;

  function t(lang, key, vars) {
    var pack = M[lang] || M.en;
    var s = pack[key] !== undefined ? pack[key] : (M.en[key] !== undefined ? M.en[key] : key);
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }

  function nf(lang, v, dec) {
    if (dec === undefined) dec = 2;
    return (Number(v) || 0).toLocaleString('de-DE',
      { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function isoOf(d) {
    // local date, never the UTC one: east of Greenwich toISOString() moves the day back
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function today() { return isoOf(new Date()); }

  function addMonths(iso, months) {
    var p = iso.split('-').map(Number);
    var y = p[0], m = (p[1] || 1) - 1 + months, day = p[2] || 1;
    // 31 January + 1 month is 28 February, not 3 March
    var lastDay = new Date(y, m + 1, 0).getDate();
    return isoOf(new Date(y, m, Math.min(day, lastDay)));
  }

  function daysBetween(a, b) {
    return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000);
  }

  function fmtDate(lang, iso) {
    if (!iso) return '';
    var p = iso.split('-').map(Number);
    var d = new Date(p[0], (p[1] || 1) - 1, p[2] || 1);
    return d.toLocaleDateString(lang === 'de' ? 'de-DE' : (lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB'),
      { day: 'numeric', month: 'long', year: 'numeric' });
  }

  /* ---------------- operating cost check ---------------- */

  function co2Split(kg) {
    for (var i = 0; i < CO2_TABLE.length; i++) {
      if (kg < CO2_TABLE[i][0]) return { tenant: CO2_TABLE[i][1], landlord: 100 - CO2_TABLE[i][1] };
    }
    return { tenant: 5, landlord: 95 };
  }

  function nbFindings(lang, st) {
    var out = [];
    var sum = 0;
    NB_ITEMS.forEach(function (item) {
      var v = pz(st.lines && st.lines[item.id]);
      sum += v;
      if (item.id === 'verwaltung' && v > 0) {
        out.push({
          level: 'bad',
          text: t(lang, 'nbNotAllowed', { item: item[lang] }),
          rule: '§ 1 Abs. 2 BetrKV',
          url: 'https://www.gesetze-im-internet.de/betrkv/__1.html'
        });
      }
    });

    var heating = pz(st.lines && st.lines.heizung) + pz(st.lines && st.lines.warmwasser);
    if (heating > 0) {
      var share = has(st.heatShare) ? pn(st.heatShare) : null;
      if (share === null) {
        out.push({
          level: 'bad',
          text: t(lang, 'nbHeatCut'),
          rule: '§ 12 HeizkostenV',
          url: 'https://www.gesetze-im-internet.de/heizkostenv/__12.html'
        });
      } else if (share < 50 || share > 70) {
        out.push({
          level: 'bad',
          text: t(lang, 'nbHeatRange', { share: nf(lang, share, 0) }),
          rule: '§ 7 HeizkostenV',
          url: 'https://www.gesetze-im-internet.de/heizkostenv/__7.html'
        });
      }
      if (!has(st.co2)) {
        out.push({
          level: 'warn',
          text: t(lang, 'nbCo2Missing'),
          rule: '§ 5 CO2KostAufG',
          url: 'https://www.gesetze-im-internet.de/co2kostaufg/__5.html'
        });
      } else {
        var s2 = co2Split(pn(st.co2));
        out.push({
          level: 'info',
          text: t(lang, 'nbCo2Share', { kg: nf(lang, st.co2, 0), tenant: s2.tenant, landlord: s2.landlord }),
          rule: 'Anlage CO2KostAufG',
          url: 'https://www.gesetze-im-internet.de/co2kostaufg/anlage.html'
        });
      }
    }

    var total = pz(st.total);
    if (total > 0 && Math.abs(sum - total) > 1) {
      out.push({
        level: 'warn',
        text: t(lang, 'nbTotalMismatch', {
          sum: nf(lang, sum), total: nf(lang, total), diff: nf(lang, Math.abs(sum - total))
        }),
        rule: '§ 556 Abs. 3 BGB',
        url: 'https://www.gesetze-im-internet.de/bgb/__556.html'
      });
    }

    var advance = pz(st.advance);
    if (advance > 0 && total > 0) {
      var bal = advance - total;
      out.push({
        level: 'info',
        text: t(lang, 'nbBalance', {
          amount: nf(lang, Math.abs(bal)),
          side: bal >= 0 ? t(lang, 'nbDebt') : t(lang, 'nbCredit')
        }),
        rule: '§ 556 Abs. 3 BGB',
        url: 'https://www.gesetze-im-internet.de/bgb/__556.html'
      });
    }

    var deadline = st.received ? addMonths(st.received, 12) : null;
    if (st.periodEnd && st.received) {
      var late = daysBetween(st.periodEnd, st.received);
      if (late > 365) {
        out.push({
          level: 'bad',
          text: t(lang, 'nbLate'),
          rule: '§ 556 Abs. 3 BGB',
          url: 'https://www.gesetze-im-internet.de/bgb/__556.html'
        });
      }
    }
    return { list: out, sum: sum, deadline: deadline };
  }

  function objectionLetter(lang, st, found) {
    var period = st.periodEnd ? fmtDate('de', st.periodEnd) : '[Abrechnungszeitraum]';
    var issues = found.list.filter(function (f) { return f.level !== 'info'; })
      .map(function (f, i) { return (i + 1) + '. ' + f.text + ' (' + f.rule + ')'; })
      .join('\n');
    return [
      '[Ihr Name]',
      '[Ihre Adresse]',
      '',
      '[Name des Vermieters / der Verwaltung]',
      '[Adresse]',
      '',
      'Betreff: Widerspruch gegen die Betriebskostenabrechnung für den Abrechnungszeitraum bis ' + period,
      '',
      'Sehr geehrte Damen und Herren,',
      '',
      'gegen die mir zugegangene Betriebskostenabrechnung lege ich hiermit fristgerecht Widerspruch ein und bitte um Prüfung und Korrektur der folgenden Punkte:',
      '',
      issues || '1. Bitte senden Sie mir eine nachvollziehbare Aufstellung aller Positionen mit Verteilschlüsseln.',
      '',
      'Ich behalte mir vor, weitere Einwendungen nach Prüfung der Unterlagen zu erheben. Bitte bestätigen Sie den Eingang und korrigieren Sie die Abrechnung innerhalb von vier Wochen.',
      '',
      'Mit freundlichen Grüßen',
      '',
      '[Unterschrift]',
      '',
      'Hinweis: Dieses Schreiben ist eine Vorlage und ersetzt keine Rechtsberatung. Für eine rechtliche Prüfung wenden Sie sich an den Mieterverein oder einen Anwalt.'
    ].join('\n');
  }

  function renderNebenkosten(ctx) {
    var lang = ctx.lang, st = ctx.state, t2 = function (k, v) { return t(lang, k, v); };
    var found = nbFindings(lang, st);
    var showResult = !!st.checked;

    var rows = NB_ITEMS.map(function (item) {
      var val = st.lines && st.lines[item.id] !== undefined ? st.lines[item.id] : '';
      var chosen = (st.keys && st.keys[item.id]) || item.key;
      var keySel = '<select class="nb-key" data-nbkey="' + item.id + '">' + KEYS.map(function (k) {
        var sel = chosen === k ? ' selected' : '';
        return '<option value="' + k + '"' + sel + '>' + esc(KEY_LABEL[k][lang] || KEY_LABEL[k].en) + '</option>';
      }).join('') + '</select>';
      return '<div class="nb-row">' +
        '<div class="nb-name">' + esc(item[lang] || item.en) + '</div>' +
        '<input data-num class="nb-amt" type="text" inputmode="decimal" data-nb="' + item.id + '" value="' + val + '" placeholder="0">' +
        keySel +
        '</div>';
    }).join('');

    var findingsHtml = '';
    if (showResult) {
      var deadlineHtml = '';
      if (found.deadline) {
        var left = daysBetween(today(), found.deadline);
        if (left < 0) deadlineHtml = '<p class="hint">' + esc(t2('nbDeadlinePassed', { date: fmtDate(lang, found.deadline) })) + '</p>';
        else if (left <= 30) deadlineHtml = '<p class="hint" style="color:var(--clay);font-weight:600">' + esc(t2('nbDeadlineSoon', { days: left, date: fmtDate(lang, found.deadline) })) + '</p>';
        else deadlineHtml = '<p class="hint">' + esc(t2('nbDeadlineOk', { days: left, date: fmtDate(lang, found.deadline) })) + '</p>';
      }
      var items = found.list.map(function (f) {
        var cls = f.level === 'bad' ? 'finding bad' : (f.level === 'warn' ? 'finding warn' : 'finding info');
        return '<li class="' + cls + '"><p>' + esc(f.text) + '</p>' +
          '<p class="rule">' + esc(t2('nbRule')) + ': ' + esc(f.rule) +
          ' · <a href="' + f.url + '" target="_blank" rel="noopener">gesetze-im-internet.de</a></p></li>';
      }).join('');
      findingsHtml =
        '<div class="card"><h2>' + esc(t2('nbFindings')) + '</h2>' +
          (found.list.length ? '<ul class="findings">' + items + '</ul>' : '<p class="hint">' + esc(t2('nbNoFindings')) + '</p>') +
          deadlineHtml +
          '<p class="hint" style="margin-top:12px">' + esc(t2('nbVerify')) + '</p>' +
        '</div>' +
        '<div class="card"><h2>' + esc(t2('nbLetter')) + '</h2>' +
          '<p class="hint" style="margin-top:0">' + esc(t2('nbLetterHint')) + '</p>' +
          '<pre class="letter" id="nbLetter">' + esc(objectionLetter(lang, st, found)) + '</pre>' +
          '<button class="primary" id="nbCopy" style="margin-bottom:0">' + esc(t2('nbCopy')) + '</button>' +
          '<p class="hint" id="nbCopyMsg" aria-live="polite"></p>' +
        '</div>' +
        '<div class="card tint"><p>' + esc(t2('nbGoUnion')) + '</p></div>';
    }

    return '<section class="screen is-active">' +
      '<button class="link-row backrow" data-go="tools">‹ ' + esc(t2('back')) + '</button>' +
      '<div class="card" style="margin-top:0">' +
        '<h2 style="margin-bottom:4px">' + esc(t2('nbName')) + '</h2>' +
        '<p class="hint" style="margin-top:0">' + esc(t2('nbWhat')) + '</p>' +
      '</div>' +
      '<div class="card">' +
        '<div class="grid2">' +
          '<label class="field"><span class="field-label">' + esc(t2('nbPeriod')) + '</span>' +
            '<input id="nbPeriod" type="date" value="' + (st.periodEnd || '') + '"></label>' +
          '<label class="field"><span class="field-label">' + esc(t2('nbReceived')) + '</span>' +
            '<input id="nbReceived" type="date" value="' + (st.received || '') + '"></label>' +
          '<label class="field"><span class="field-label">' + esc(t2('nbAdvance')) + '</span>' +
            '<div class="money-input small"><input data-num id="nbAdvance" type="text" inputmode="decimal" value="' + (st.advance || '') + '"><span class="suffix">€</span></div></label>' +
          '<label class="field"><span class="field-label">' + esc(t2('nbTotal')) + '</span>' +
            '<div class="money-input small"><input data-num id="nbTotal" type="text" inputmode="decimal" value="' + (st.total || '') + '"><span class="suffix">€</span></div></label>' +
          '<label class="field"><span class="field-label">' + esc(t2('nbArea')) + '</span>' +
            '<input data-num id="nbArea" type="text" inputmode="decimal" value="' + (st.area || '') + '"></label>' +
          '<label class="field"><span class="field-label">' + esc(t2('nbUnits')) + '</span>' +
            '<input data-num id="nbUnits" type="text" inputmode="numeric" value="' + (st.units || '') + '"></label>' +
        '</div>' +
      '</div>' +
      '<div class="card">' +
        '<h2>' + esc(t2('nbLines')) + '</h2>' +
        '<p class="hint" style="margin-top:0;margin-bottom:10px">' + esc(t2('nbLinesHint')) + '</p>' +
        rows +
        '<div class="grid2" style="margin-top:12px">' +
          '<label class="field"><span class="field-label">' + esc(t2('nbHeatShare')) + '</span>' +
            '<input data-num id="nbHeatShare" type="text" inputmode="decimal" value="' + (st.heatShare === undefined ? '' : st.heatShare) + '">' +
            '<p class="hint">' + esc(t2('nbHeatShareHint')) + '</p></label>' +
          '<label class="field"><span class="field-label">' + esc(t2('nbCo2')) + '</span>' +
            '<input data-num id="nbCo2" type="text" inputmode="decimal" value="' + (st.co2 === undefined ? '' : st.co2) + '">' +
            '<p class="hint">' + esc(t2('nbCo2Hint')) + '</p></label>' +
        '</div>' +
        '<button class="primary" id="nbCheck" style="margin-bottom:0">' + esc(t2('nbCheck')) + '</button>' +
      '</div>' +
      findingsHtml +
      '<p class="disclaimer">' + esc(t2('disc')) + '</p>' +
    '</section>';
  }

  /* ---------------- pension gap ---------------- */

  function renderPension(ctx) {
    var lang = ctx.lang, st = ctx.state, t2 = function (k, v) { return t(lang, k, v); };
    var pension = pz(st.pension);
    var gross = pz(st.gross);
    var gaps = pz(st.gaps);
    var early = pz(st.early);

    var points = pension > 0 ? pension / RENTENWERT : 0;
    var yearEP = gross > 0 ? Math.min(gross * 12, BBG_RV) / DURCHSCHNITT : 0;
    var yearEuro = yearEP * RENTENWERT;
    var buyCost = yearEP * PUNKT_KOSTEN;
    var earlyCut = Math.min(ABSCHLAG_MAX, early * ABSCHLAG_PRO_MONAT);
    var gapEuro = gaps * yearEuro;
    var gapYear = gapEuro * 12;

    var out = pension > 0
      ? '<div class="card"><h2>' + esc(t2('rvArith')) + '</h2><ul class="trail">' +
          '<li><span>' + esc(t2('rvPoints')) + '</span><span dir="ltr">' + nf(lang, points, 2) + ' EP</span></li>' +
          '<li><span>' + esc(t2('rvYearValue')) + '</span><span dir="ltr">+' + nf(lang, yearEP, 3) + ' EP</span></li>' +
          '<li><span>' + esc(t2('rvBuyCost')) + '</span><span dir="ltr">' + nf(lang, buyCost) + ' €</span></li>' +
          '<li><span>' + esc(t2('rvEarly', { months: early })) + '</span><span dir="ltr">−' + nf(lang, earlyCut * 100, 1) + ' %</span></li>' +
        '</ul>' +
        '<p class="hint">' + esc(t2('rvPointsHint', { rentenwert: nf(lang, RENTENWERT) })) + '</p>' +
        '<p class="hint">' + esc(t2('rvYearValueHint', { points: nf(lang, yearEP, 3), euro: nf(lang, yearEuro) })) + '</p>' +
        '<p class="hint">' + esc(t2('rvBuyCostHint', { cost: nf(lang, buyCost, 0), min: nf(lang, FREIWILLIG_MIN), max: nf(lang, FREIWILLIG_MAX) })) + '</p>' +
        '<p class="hint">' + esc(t2('rvEarlyHint', { pct: nf(lang, earlyCut * 100, 1) })) + '</p>' +
        (gaps > 0 ? '<p class="hint"><b>' + esc(t2('rvGapCost')) + ':</b> ' +
          esc(t2('rvGapCostHint', { years: gaps, euro: nf(lang, yearEuro), total: nf(lang, gapEuro), year: nf(lang, gapYear, 0) })) + '</p>' : '') +
        '<p class="hint" style="margin-top:10px;font-size:11px">' + esc(t2('rvSrc')) + '</p>' +
      '</div>'
      : '<div class="card"><p class="hint">' + esc(t2('rvNoInput')) + '</p></div>';

    return '<section class="screen is-active">' +
      '<button class="link-row backrow" data-go="tools">‹ ' + esc(t2('back')) + '</button>' +
      '<div class="card" style="margin-top:0">' +
        '<h2 style="margin-bottom:4px">' + esc(t2('rvName')) + '</h2>' +
        '<p class="hint" style="margin-top:0">' + esc(t2('rvWhat')) + '</p>' +
      '</div>' +
      '<div class="card">' +
        '<label class="field"><span class="field-label">' + esc(t2('rvPensionNow')) + '</span>' +
          '<div class="money-input"><input data-num id="rvPension" type="text" inputmode="decimal" value="' + (st.pension || '') + '"><span class="suffix">€</span></div></label>' +
        '<label class="field"><span class="field-label">' + esc(t2('rvGross')) + '</span>' +
          '<div class="money-input small"><input data-num id="rvGross" type="text" inputmode="decimal" value="' + (st.gross || '') + '"><span class="suffix">€</span></div></label>' +
        '<div class="grid2">' +
          '<label class="field"><span class="field-label">' + esc(t2('rvGapYears')) + '</span>' +
            '<input data-num id="rvGaps" type="text" inputmode="numeric" value="' + (st.gaps || 0) + '"></label>' +
          '<label class="field"><span class="field-label">' + esc(t2('rvEarlyMonths')) + '</span>' +
            '<input data-num id="rvEarly" type="text" inputmode="numeric" value="' + (st.early || 0) + '"></label>' +
        '</div>' +
        '<button class="primary" id="rvCalc" style="margin-bottom:0">' + esc(t2('rvCalc')) + '</button>' +
      '</div>' +
      out +
      '<p class="disclaimer">' + esc(t2('disc')) + '</p>' +
    '</section>';
  }

  /* ---------------- tools hub ---------------- */

  // the same drawn icons the menu uses, from the one icon set in tools2.js
  function hubIcon(name) {
    var ui = window.AUSKOMMEN_T2UI;
    return ui && ui.icon ? ui.icon(name) : '';
  }

  function renderTools(ctx) {
    var lang = ctx.lang, t2 = function (k, v) { return t(lang, k, v); };
    return '<section class="screen is-active">' +
      '<div class="card" style="margin-top:6px">' +
        '<h2 style="margin-bottom:4px">' + esc(t2('tools')) + '</h2>' +
        '<p class="hint" style="margin-top:0">' + esc(t2('toolsSub')) + '</p>' +
      '</div>' +
      '<button class="toolcard" data-go="nebenkosten">' +
        '<span class="ticon">' + hubIcon('nebenkosten') + '</span>' +
        '<span class="tbody"><span class="tname">' + esc(t2('nbName')) + '</span>' +
        '<span class="ttag">' + esc(t2('nbTag')) + '</span></span>' +
        '<span class="chev">›</span>' +
      '</button>' +
      '<button class="toolcard" data-go="pension">' +
        '<span class="ticon">' + hubIcon('pension') + '</span>' +
        '<span class="tbody"><span class="tname">' + esc(t2('rvName')) + '</span>' +
        '<span class="ttag">' + esc(t2('rvTag')) + '</span></span>' +
        '<span class="chev">›</span>' +
      '</button>' +
      '<button class="toolcard" data-go="tax">' +
        '<span class="ticon">' + hubIcon('tax') + '</span>' +
        '<span class="tbody"><span class="tname">' + esc(t2('taxName')) + '</span>' +
        '<span class="ttag">' + esc(t2('taxTag')) + '</span></span>' +
        '<span class="chev">\u203a</span>' +
      '</button>' +
      '<p class="disclaimer">' + esc(t2('discNb')) + '</p>' +
      '<p class="disclaimer" style="margin-top:-10px">' + esc(t2('discTax')) + '</p>' +
    '</section>';
  }

  window.AUSKOMMEN_MODULES = {
    t: t,
    renderNebenkosten: renderNebenkosten,
    renderPension: renderPension,
    renderTools: renderTools,
    nbFindings: nbFindings,
    objectionLetter: objectionLetter,
    NB_ITEMS: NB_ITEMS,
    constants: { RENTENWERT: RENTENWERT, DURCHSCHNITT: DURCHSCHNITT, PUNKT_KOSTEN: PUNKT_KOSTEN }
  };
})();
