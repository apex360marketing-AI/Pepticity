/* Decorative checkmark only. Native inputs, label clicks, validation and data
   stay untouched; checkbox hit targets never move with the K25 glass hover. */
(function () {
  'use strict';
  document.querySelectorAll('#founders-consents .pep-hooks-tick').forEach(function (tick) {
    if (tick.hasAttribute('data-pep-consent-ready')) { return; }
    var input = tick.querySelector('input[type="checkbox"]');
    if (!input) { return; }
    var mark = document.createElement('span');
    mark.className = 'pep-consent-checkmark';
    mark.setAttribute('aria-hidden', 'true');
    tick.appendChild(mark);
    tick.setAttribute('data-pep-consent-ready', '');
  });
})();
