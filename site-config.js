/* Last Spark site config.
   Fill window.LS_BUSINESS_NAME and window.LS_BUSINESS_OSEK with the dealer
   name and Israeli authorized-dealer (Osek Murshe) number. The footer
   identity line stays hidden while the number is empty. This is the only
   place to fill them.
   Never put a street address in this file. */
window.LS_BUSINESS_NAME = 'Adam Gorobets';
window.LS_BUSINESS_OSEK = '329087266';
/* Web3Forms public access key (client-side). This is the only place the
   key lives. If it is empty, every signup form falls back to mailto
   last.spark.org@gmail.com, so sign-ups are not lost. Do not put the
   key in any other file. */
window.LS_WEB3FORMS_KEY = "55c7c896-f127-445f-a34c-2a2b1f278786";
(function () {
  function paintOsek() {
    var n = String(window.LS_BUSINESS_OSEK || '').trim();
    var name = String(window.LS_BUSINESS_NAME || '').trim();
    var lines = document.querySelectorAll('[data-osek-line]');
    for (var i = 0; i < lines.length; i++) {
      var el = lines[i];
      if (!n) {
        el.hidden = true;
        continue;
      }
      var nameSlot = el.querySelector('[data-osek-name]');
      if (nameSlot) nameSlot.textContent = name;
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

window.lsWeb3FormsKey = function () {
  return String(window.LS_WEB3FORMS_KEY || '').trim();
};
window.lsSubmitWeb3Forms = function (fields) {
  var key = window.lsWeb3FormsKey();
  if (!key) return Promise.resolve(false);
  var body = {};
  if (fields) {
    Object.keys(fields).forEach(function (k) {
      if (fields[k] !== undefined && fields[k] !== null) body[k] = fields[k];
    });
  }
  body.access_key = key;
  return fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(body)
  }).then(function (res) {
    if (!res.ok) return false;
    return res.json().then(function (data) {
      return !!(data && data.success);
    }, function () { return false; });
  }).catch(function () { return false; });
};
