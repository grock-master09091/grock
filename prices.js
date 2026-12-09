/* Last Spark display prices per shipping country. Pre-order prices only: no payment is taken here.
   VAT is included where required. 2-pack and 3-pack ship free; ship = shipping for a single unit.
   Shared by index.html and order.html. Never put a street address in this file.

   TO ADD A SHIPPING COUNTRY: add ONE entry to COUNTRIES below (key, iso, currency, prices) and its
   name in COUNTRY_NAMES (English) plus prName_<key> in i18n.js for the other languages.
   It then appears in the region selector, gets a dot and a legend label on the "We ship to" map,
   and is accepted by the shipping-country validation, with no other code change.
   Optional: add its time zone(s) to TZ so visitors there are detected automatically. */
(function () {
  'use strict';
  var COUNTRIES = [
    // key   iso   currency  symbol   1 unit  ship/unit  2-pack  3-pack   preOnly = show the "pre-order prices only" note (UK)
    { key: 'us', iso: 'US', code: 'USD', sym: '$',      unit: 39.9, ship: 6.9, p2: 69.9, p3: 94.9 },
    { key: 'uk', iso: 'GB', code: 'GBP', sym: '\u00a3', unit: 34.9, ship: 4.9, p2: 59.9, p3: 79.9, preOnly: true },
    { key: 'de', iso: 'DE', code: 'EUR', sym: '\u20ac', unit: 39.9, ship: 4.9, p2: 69.9, p3: 94.9, preOnly: true },
    { key: 'il', iso: 'IL', code: 'ILS', sym: '\u20aa', unit: 149,  ship: 25,  p2: 259,  p3: 349 }
  ];
  var COUNTRY_NAMES = { us: 'United States', uk: 'United Kingdom', de: 'Germany', il: 'Israel' };

  /* Reference only, NOT used for display or validation. Countries the supplier lists (ISO 3166-1 alpha-2).
     Only the entries in COUNTRIES above are shown on the site.
  var SUPPLIER_COUNTRIES = ['US','FR','GB','BE','NL','DE','PL','IT','ES','PT','CA','IL','SE','AT','CZ','SK','FI','EE','LV','LT','GR','HU','DK','RO','SI','HR','BG','CH','IE','LU','NO','JP','KR','AU','NZ','MX'];
  */

  var REGIONS = {};
  COUNTRIES.forEach(function (c) { REGIONS[c.key] = c; });
  var KEYS = COUNTRIES.map(function (c) { return c.key; });
  var ISO_TO_KEY = {};
  COUNTRIES.forEach(function (c) { ISO_TO_KEY[c.iso] = c.key; });
  ISO_TO_KEY.UK = ISO_TO_KEY.GB;          // non-standard code sometimes seen for the United Kingdom
  var ALIASES = { eu: 'de' };             // an older saved choice "Europe" now means Germany (same EUR prices)

  // Time zones that identify a supported country. Any other known zone means a country we do not ship to.
  var TZ = [
    [/^(Asia\/Jerusalem|Asia\/Tel_Aviv|Israel)$/, 'il'],
    [/^(Europe\/(London|Belfast|Jersey|Guernsey|Isle_of_Man)|GB|GB-Eire)$/, 'uk'],
    [/^(Europe\/(Berlin|Busingen))$/, 'de'],
    [/^(America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Juneau|Sitka|Yakutat|Nome|Adak|Menominee|Metlakatla|Indiana\/.+|Kentucky\/.+|North_Dakota\/.+)|Pacific\/Honolulu|US\/.+)$/, 'us']
  ];
  var SKEY = 'ls_region';
  function store(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) {} return null; }
  function localeCountry() {
    var list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language];
    for (var i = 0; i < list.length; i++) {
      var l = list[i]; if (!l) continue;
      var c = '';
      // Only a region written in the language tag counts; a bare language (fr) gives no country.
      var m = /[-_](?:[A-Za-z]{4}[-_])?([A-Za-z]{2}|\d{3})(?=$|[-_])/.exec(l);
      c = m ? m[1] : '';
      if (c) return c.toUpperCase();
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
    return v && REGIONS[v] ? v : '';   // a saved choice from a removed region is ignored
  }
  var detected = detect();
  // key of the country whose prices are shown; '' when the visitor is in an unsupported country and has not chosen one.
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
  function isSupportedIso(iso) { return !!ISO_TO_KEY[String(iso || '').toUpperCase()]; }
  function isSupportedKey(k) { return !!REGIONS[k]; }
  window.LS_PRICES = {
    regions: REGIONS, keys: KEYS, names: COUNTRY_NAMES,
    isos: function () { return COUNTRIES.map(function (c) { return c.iso; }); },
    key: key, current: cur, available: available, detected: function () { return detected; },
    hasChoice: function () { return !!chosen(); }, set: set, fmt: fmt, pack: pack, shipFor: shipFor, total: total,
    isSupportedIso: isSupportedIso, isSupportedKey: isSupportedKey,
    isoOf: function (k) { return REGIONS[k] ? REGIONS[k].iso : ''; }
  };
})();
