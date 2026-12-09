/* Last Spark display prices per region. Pre-order prices only: no payment is taken here.
   VAT is included where required. 2-pack and 3-pack ship free; ship = shipping for a single unit.
   Shared by index.html and order.html. Never put a street address in this file. */
(function () {
  'use strict';
  var REGIONS = {
    us:  { code: 'USD', sym: '$',    unit: 39.9, ship: 6.9, p2: 69.9,  p3: 94.9 },
    il:  { code: 'ILS', sym: '\u20aa', unit: 149,  ship: 25,  p2: 259,   p3: 349 },
    uk:  { code: 'GBP', sym: '\u00a3', unit: 34.9, ship: 4.9, p2: 59.9,  p3: 79.9, preOnly: true },
    eu:  { code: 'EUR', sym: '\u20ac', unit: 39.9, ship: 4.9, p2: 69.9,  p3: 94.9, preOnly: true },
    ca:  { code: 'CAD', sym: 'CA$',  unit: 54.9, ship: 8.9, p2: 94.9,  p3: 129.9 },
    au:  { code: 'AUD', sym: 'A$',   unit: 59.9, ship: 9.9, p2: 104.9, p3: 139.9 },
    ae:  { code: 'AED', sym: 'AED ', unit: 149,  ship: 25,  p2: 259,   p3: 349 },
    row: { code: 'USD', sym: '$',    unit: 39.9, ship: 9.9, p2: 69.9,  p3: 94.9 }
  };
  var KEYS = ['us', 'il', 'uk', 'eu', 'ca', 'au', 'ae', 'row'];
  var NAMES = { us: 'United States', il: 'Israel', uk: 'United Kingdom', eu: 'Europe (DE, FR, IT, ES, PT)', ca: 'Canada', au: 'Australia', ae: 'UAE / Arabic', row: 'Rest of world' };
  var COUNTRY = { US: 'us', IL: 'il', GB: 'uk', UK: 'uk', DE: 'eu', FR: 'eu', IT: 'eu', ES: 'eu', PT: 'eu', CA: 'ca', AU: 'au', AE: 'ae' };
  var TZ = [
    [/^(Asia\/Jerusalem|Asia\/Tel_Aviv|Israel)$/, 'il'],
    [/^(Europe\/(London|Belfast|Jersey|Guernsey|Isle_of_Man)|GB)$/, 'uk'],
    [/^(Europe\/(Berlin|Busingen|Paris|Rome|Madrid|Lisbon)|Atlantic\/(Madeira|Azores|Canary)|Africa\/Ceuta)$/, 'eu'],
    [/^Australia\//, 'au'],
    [/^Asia\/Dubai$/, 'ae'],
    [/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Montreal|Moncton|Glace_Bay|Goose_Bay|Iqaluit|Whitehorse|Yellowknife|Dawson|Dawson_Creek|Fort_Nelson|Nipigon|Thunder_Bay|Rainy_River|Swift_Current|Cambridge_Bay|Inuvik|Rankin_Inlet|Resolute|Atikokan|Blanc-Sablon|Pangnirtung|Creston|Coral_Harbour)$/, 'ca'],
    [/^America\/(Sao_Paulo|Bahia|Fortaleza|Recife|Belem|Manaus|Cuiaba|Campo_Grande|Porto_Velho|Boa_Vista|Rio_Branco|Maceio|Araguaina|Santarem|Noronha|Eirunepe)$/, 'row'],
    [/^(America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Juneau|Sitka|Yakutat|Nome|Adak|Menominee|Metlakatla|Indiana\/.+|Kentucky\/.+|North_Dakota\/.+)|Pacific\/Honolulu|US\/.+)$/, 'us']
  ];
  var SKEY = 'ls_region';
  function store(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) {} return null; }
  function siteLang() { return (window.LS_I18N && window.LS_I18N.lang) || document.documentElement.lang || 'en'; }
  function localeCountry() {
    var list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language];
    for (var i = 0; i < list.length; i++) {
      var l = list[i]; if (!l) continue;
      var c = '';
      try { c = (typeof Intl !== 'undefined' && Intl.Locale) ? (new Intl.Locale(l).region || '') : ''; } catch (e) { c = ''; }
      if (!c) { var m = /^[A-Za-z]{2,3}[-_](?:[A-Za-z]{4}[-_])?([A-Za-z]{2})$/.exec(l); c = m ? m[1] : ''; }
      if (c) return c.toUpperCase();
    }
    return '';
  }
  // Order: site language he -> IL and ar -> UAE, then the browser locale region, then the time zone, then the site language.
  // Unknown places fall back to Rest of world (USD, $9.90 shipping). pt without a region (pt-BR included) is Rest of world.
  function detect() {
    var lang = siteLang();
    if (lang === 'he') return 'il';
    if (lang === 'ar') return 'ae';
    var c = localeCountry();
    if (c && COUNTRY[c]) return COUNTRY[c];
    var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    for (var i = 0; i < TZ.length; i++) if (TZ[i][0].test(tz)) return TZ[i][1];
    if (c) return 'row';
    if (lang === 'de' || lang === 'fr' || lang === 'it' || lang === 'es') return 'eu';
    if (lang === 'pt') return 'row';
    return 'us';
  }
  function chosen() { var v = store(SKEY); return v && REGIONS[v] ? v : ''; }
  function key() { return chosen() || detect(); }
  function cur() { return REGIONS[key()]; }
  function set(k) {
    if (!REGIONS[k]) return;
    store(SKEY, k);
    document.dispatchEvent(new CustomEvent('ls-region', { detail: { region: k } }));
  }
  function r2(n) { return Math.round(n * 100) / 100; }
  function fmt(n) { var r = cur(); n = r2(n); return r.sym + (n % 1 === 0 ? String(n) : n.toFixed(2)); }
  // price of n units (1, 2 or 3), shipping for n units (0 = free) and the total
  function pack(n) { var r = cur(); return n >= 3 ? r.p3 : (n === 2 ? r.p2 : r.unit); }
  function shipFor(n) { return n >= 2 ? 0 : cur().ship; }
  function total(n) { return r2(pack(n) + shipFor(n)); }
  window.LS_PRICES = { regions: REGIONS, keys: KEYS, names: NAMES, key: key, current: cur, detect: detect, hasChoice: function () { return !!chosen(); }, set: set, fmt: fmt, pack: pack, shipFor: shipFor, total: total };
})();
