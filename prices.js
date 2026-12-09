/* Last Spark display prices per shipping country. Pre-order prices only: no payment is taken here.
   Shared by index.html and order.html. Never put a street address in this file.

   TO ADD A SHIPPING COUNTRY: add ONE entry to COUNTRIES below (key, iso, currency, prices).
   Country names come from Intl.DisplayNames in the site language, so no translation is needed.
   It then appears in the region selector, is highlighted on the "We ship to" map, and is accepted
   by the shipping-country validation, with no other code change.
   Optional: add its time zone(s) to TZ so visitors there are detected automatically.
   VAT is included where required. 2-pack and 3-pack ship free; ship = shipping for a single unit. */
(function () {
  'use strict';
  /* Reference only, NOT used for display or validation. Countries the supplier lists (ISO 3166-1 alpha-2).
     All of them are now entries in COUNTRIES below.
  var SUPPLIER_COUNTRIES = ['US','FR','GB','BE','NL','DE','PL','IT','ES','PT','CA','IL','SE','AT','CZ','SK','FI','EE','LV','LT','GR','HU','DK','RO','SI','HR','BG','CH','IE','LU','NO','JP','KR','AU','NZ','MX'];
  */

  // Price sets. ship = shipping for a single unit; 2-pack and 3-pack ship free.
  var PRICE_SETS = {
    us:  { code: 'USD', sym: '$',      unit: 39.9, ship: 6.9, p2: 69.9, p3: 94.9 },
    uk:  { code: 'GBP', sym: '\u00a3', unit: 34.9, ship: 4.9, p2: 59.9, p3: 79.9, preOnly: true },
    de:  { code: 'EUR', sym: '\u20ac', unit: 39.9, ship: 4.9, p2: 69.9, p3: 94.9, preOnly: true },
    il:  { code: 'ILS', sym: '\u20aa', unit: 149,  ship: 25,  p2: 259,  p3: 349 },
    row: { code: 'USD', sym: '$',      unit: 39.9, ship: 9.9, p2: 69.9, p3: 94.9 }
  };
  // The 4 verified countries are listed first (top = true), in this order. est = true: "Estimated delivery: 10-20 days";
  // the others show "Delivery time confirmed at order".
  // key   iso   price set   top    est
  var SPEC = [
    ['us', 'US', 'us',  true,  true],
    ['uk', 'GB', 'uk',  true,  true],
    ['de', 'DE', 'de',  true,  true],
    ['il', 'IL', 'il',  true,  true],
    ['fr', 'FR', 'row'], ['be', 'BE', 'row'], ['nl', 'NL', 'row'], ['pl', 'PL', 'row'], ['it', 'IT', 'row'],
    ['es', 'ES', 'row'], ['pt', 'PT', 'row'], ['ca', 'CA', 'row'], ['se', 'SE', 'row'], ['at', 'AT', 'row'],
    ['cz', 'CZ', 'row'], ['sk', 'SK', 'row'], ['fi', 'FI', 'row'], ['ee', 'EE', 'row'], ['lv', 'LV', 'row'],
    ['lt', 'LT', 'row'], ['gr', 'GR', 'row'], ['hu', 'HU', 'row'], ['dk', 'DK', 'row'], ['ro', 'RO', 'row'],
    ['si', 'SI', 'row'], ['hr', 'HR', 'row'], ['bg', 'BG', 'row'], ['ch', 'CH', 'row'], ['ie', 'IE', 'row'],
    ['lu', 'LU', 'row'], ['no', 'NO', 'row'], ['jp', 'JP', 'row'], ['kr', 'KR', 'row'], ['au', 'AU', 'row'],
    ['nz', 'NZ', 'row'], ['mx', 'MX', 'row']
  ];
  var EN_NAMES = { us: 'United States', uk: 'United Kingdom', de: 'Germany', il: 'Israel' };
  var COUNTRIES = SPEC.map(function (s) {
    var p = PRICE_SETS[s[2]];
    return { key: s[0], iso: s[1], top: !!s[3], est: !!s[4], code: p.code, sym: p.sym, unit: p.unit, ship: p.ship, p2: p.p2, p3: p.p3, preOnly: !!p.preOnly };
  });

  var REGIONS = {};
  COUNTRIES.forEach(function (c) { REGIONS[c.key] = c; });
  var KEYS = COUNTRIES.map(function (c) { return c.key; });
  var ISO_TO_KEY = {};
  COUNTRIES.forEach(function (c) { ISO_TO_KEY[c.iso] = c.key; });
  ISO_TO_KEY.UK = ISO_TO_KEY.GB;          // non-standard code sometimes seen for the United Kingdom
  var ALIASES = { eu: 'de' };             // an older saved choice "Europe" now means Germany (same EUR prices)

  // Time zones that identify a supported country (used when the browser language tag has no region).
  // Any other known zone means a country we do not ship to.
  var TZ = [
    [/^(Asia\/Jerusalem|Asia\/Tel_Aviv|Israel)$/, 'il'],
    [/^(Europe\/(London|Belfast|Jersey|Guernsey|Isle_of_Man)|GB|GB-Eire)$/, 'uk'],
    [/^(Europe\/(Berlin|Busingen))$/, 'de'],
    [/^(America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Juneau|Sitka|Yakutat|Nome|Adak|Menominee|Metlakatla|Indiana\/.+|Kentucky\/.+|North_Dakota\/.+)|Pacific\/Honolulu|US\/.+)$/, 'us'],
    [/^Europe\/Paris$/, 'fr'],
    [/^Europe\/Brussels$/, 'be'],
    [/^Europe\/Amsterdam$/, 'nl'],
    [/^Europe\/Warsaw$/, 'pl'],
    [/^Europe\/Rome$/, 'it'],
    [/^(Europe\/Madrid|Atlantic\/Canary|Africa\/Ceuta)$/, 'es'],
    [/^(Europe\/Lisbon|Atlantic\/(Madeira|Azores))$/, 'pt'],
    [/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Montreal|Moncton|Glace_Bay|Goose_Bay|Iqaluit|Whitehorse|Yellowknife|Dawson|Dawson_Creek|Fort_Nelson|Nipigon|Thunder_Bay|Rainy_River|Swift_Current|Cambridge_Bay|Inuvik|Rankin_Inlet|Resolute|Atikokan|Blanc-Sablon|Pangnirtung|Creston|Coral_Harbour)$/, 'ca'],
    [/^Europe\/Stockholm$/, 'se'],
    [/^Europe\/Vienna$/, 'at'],
    [/^Europe\/Prague$/, 'cz'],
    [/^Europe\/Bratislava$/, 'sk'],
    [/^(Europe\/Helsinki|Europe\/Mariehamn)$/, 'fi'],
    [/^Europe\/Tallinn$/, 'ee'],
    [/^Europe\/Riga$/, 'lv'],
    [/^Europe\/Vilnius$/, 'lt'],
    [/^Europe\/Athens$/, 'gr'],
    [/^Europe\/Budapest$/, 'hu'],
    [/^Europe\/Copenhagen$/, 'dk'],
    [/^Europe\/Bucharest$/, 'ro'],
    [/^Europe\/Ljubljana$/, 'si'],
    [/^Europe\/Zagreb$/, 'hr'],
    [/^Europe\/Sofia$/, 'bg'],
    [/^Europe\/Zurich$/, 'ch'],
    [/^Europe\/Dublin$/, 'ie'],
    [/^Europe\/Luxembourg$/, 'lu'],
    [/^Europe\/Oslo$/, 'no'],
    [/^Asia\/Tokyo$/, 'jp'],
    [/^Asia\/Seoul$/, 'kr'],
    [/^(Australia\/.+|Antarctica\/Macquarie)$/, 'au'],
    [/^(Pacific\/Auckland|Pacific\/Chatham|NZ)$/, 'nz'],
    [/^America\/(Mexico_City|Cancun|Merida|Monterrey|Matamoros|Chihuahua|Ciudad_Juarez|Ojinaga|Mazatlan|Bahia_Banderas|Hermosillo|Tijuana)$/, 'mx']
  ];
  var SKEY = 'ls_region';
  function store(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) {} return null; }
  function localeCountry() {
    var list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language];
    for (var i = 0; i < list.length; i++) {
      var l = list[i]; if (!l) continue;
      // Only a region written in the language tag counts; a bare language (fr) gives no country.
      var m = /[-_](?:[A-Za-z]{4}[-_])?([A-Za-z]{2}|\d{3})(?=$|[-_])/.exec(l);
      if (m) return m[1].toUpperCase();
    }
    return '';
  }
  // Result: { key: supported key or '', state: 'supported' | 'unsupported' | 'unknown' }
  // 1) browser locale region, 2) time zone. Nothing at all -> unknown (defaults to the US).
  function detect() {
    var c = localeCountry();
    if (c) return ISO_TO_KEY[c] ? { key: ISO_TO_KEY[c], state: 'supported' } : { key: '', state: 'unsupported' };
    var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    if (!tz || /^(UTC|GMT|Etc\/)/.test(tz)) return { key: '', state: 'unknown' };
    for (var i = 0; i < TZ.length; i++) if (TZ[i][0].test(tz)) return { key: TZ[i][1], state: 'supported' };
    return { key: '', state: 'unsupported' };
  }
  function chosen() {
    var v = store(SKEY);
    if (v && ALIASES[v]) v = ALIASES[v];
    return v && REGIONS[v] ? v : '';
  }
  var detected = detect();
  function key() {
    var c = chosen();
    if (c) return c;
    if (detected.state === 'supported') return detected.key;
    if (detected.state === 'unknown') return 'us';
    return '';
  }
  function available() { return !!key(); }
  function cur() { return REGIONS[key()] || REGIONS.us; }
  function set(k) {
    if (k && ALIASES[k]) k = ALIASES[k];
    if (!REGIONS[k]) return;
    store(SKEY, k);
    document.dispatchEvent(new CustomEvent('ls-region', { detail: { region: k } }));
  }
  function r2(n) { return Math.round(n * 100) / 100; }
  function fmt(n) { var r = cur(); n = r2(n); return r.sym + (n % 1 === 0 ? String(n) : n.toFixed(2)); }
  function pack(n) { var r = cur(); return n >= 3 ? r.p3 : (n === 2 ? r.p2 : r.unit); }
  function shipFor(n) { return n >= 2 ? 0 : cur().ship; }
  function total(n) { return r2(pack(n) + shipFor(n)); }
  // Country name in a site language, from Intl.DisplayNames (English fallback list for the 4 verified ones).
  var dnCache = {};
  function name(k, lang) {
    var c = REGIONS[k]; if (!c) return k;
    lang = lang || 'en';
    try {
      if (typeof Intl !== 'undefined' && Intl.DisplayNames) {
        var dn = dnCache[lang] || (dnCache[lang] = new Intl.DisplayNames([lang], { type: 'region' }));
        var n = dn.of(c.iso);
        if (n && n !== c.iso) return n;
      }
    } catch (e) {}
    return EN_NAMES[k] || c.iso;
  }
  // Selector order: the 4 verified countries first (fixed order), then the others alphabetically by translated name.
  function orderedKeys(lang) {
    var top = COUNTRIES.filter(function (c) { return c.top; }).map(function (c) { return c.key; });
    var rest = COUNTRIES.filter(function (c) { return !c.top; }).map(function (c) { return c.key; });
    var coll;
    try { coll = new Intl.Collator(lang || 'en'); } catch (e) { coll = null; }
    rest.sort(function (a, b) { var x = name(a, lang), y = name(b, lang); return coll ? coll.compare(x, y) : (x < y ? -1 : x > y ? 1 : 0); });
    return top.concat(rest);
  }
  window.LS_PRICES = {
    regions: REGIONS, keys: KEYS, names: EN_NAMES,
    isos: function () { return COUNTRIES.map(function (c) { return c.iso; }); },
    count: COUNTRIES.length,
    name: name, orderedKeys: orderedKeys,
    key: key, current: cur, available: available, detected: function () { return detected; },
    hasChoice: function () { return !!chosen(); }, set: set, fmt: fmt, pack: pack, shipFor: shipFor, total: total,
    isSupportedIso: function (iso) { return !!ISO_TO_KEY[String(iso || '').toUpperCase()]; },
    isSupportedKey: function (k) { return !!REGIONS[k]; },
    isoOf: function (k) { return REGIONS[k] ? REGIONS[k].iso : ''; }
  };
})();
