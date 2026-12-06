/* Last Spark site config.
   Fill window.LS_BUSINESS_OSEK with the Israeli authorized-dealer (Osek Murshe)
   number when it is issued, for example '123456789'. The footer identity line
   ("Last Spark · Authorized dealer (Osek Murshe) No. …") stays hidden while
   this value is empty. This is the only place to fill it.
   Never put a street address in this file. */
window.LS_BUSINESS_OSEK = '';
(function () {
  function paintOsek() {
    var n = String(window.LS_BUSINESS_OSEK || '').trim();
    var lines = document.querySelectorAll('[data-osek-line]');
    for (var i = 0; i < lines.length; i++) {
      var el = lines[i];
      if (!n) {
        el.hidden = true;
        continue;
      }
      var slot = el.querySelector('[data-osek-no]');
      if (slot) slot.textContent = n;
      el.hidden = false;
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', paintOsek);
  } else {
    paintOsek();
  }
})();
