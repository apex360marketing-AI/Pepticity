(function () {
  'use strict';
  var picker = document.querySelector('[data-pep-ambient-picker]');
  if (!picker) { return; }
  var button = picker.querySelector('[data-pep-ambient-cycle]');
  var matrix = document.getElementById('pep-ambient-matrix');
  var status = picker.querySelector('[data-pep-ambient-status]');
  if (!button) { return; }
  var root = document.documentElement;
  var tones = ['blue'];   // owner rule: ONE BLUE (#2a78ff); other tones retired 29 Nov 2026
  var colours = {
    blue: [42, 120, 255], white: [242, 249, 255], pink: [255, 74, 180],
    purple: [151, 83, 255], chartreuse: [205, 255, 0]
  };
  var key = 'pepticity.ambient-light.v1';
  var current = 0;

  function apply(tone, persist) {
    current = Math.max(0, tones.indexOf(tone));
    tone = tones[current];
    if (tone === 'blue') { root.removeAttribute('data-pep-ambient'); }
    else { root.setAttribute('data-pep-ambient', tone); }
    var rgb = colours[tone];
    root.style.setProperty('--pep-ambient-beam-rgb', rgb.map(function (channel) {
      return Math.round(channel * .34 + 255 * .66);
    }).join(', '));
    if (matrix) {
      // Remap the original accent using its blue excess. Achromatic detail stays in the source.
      var coefficients = rgb.map(function (channel, index) {
        return (channel - colours.blue[index]) / 213;
      });
      matrix.setAttribute('values', [
        1 - coefficients[0], 0, coefficients[0], 0, 0,
        -coefficients[1], 1, coefficients[1], 0, 0,
        -coefficients[2], 0, 1 + coefficients[2], 0, 0,
        0, 0, 0, 1, 0
      ].join(' '));
    }
    var next = tones[(current + 1) % tones.length];
    button.setAttribute('aria-label', 'Site lighting: ' + tone + '. Change to ' + next);
    button.setAttribute('data-current-tone', tone);
    if (status && persist) { status.textContent = 'Site lighting changed to ' + tone + '.'; }
    if (persist) { root.setAttribute('data-pep-ambient-activated', 'true'); }
    document.dispatchEvent(new CustomEvent('pep:ambientchange', { detail: { rgb: colours[tone].slice(), userInitiated: !!persist } }));
    if (persist) {
      try {
        if (tone === 'blue') { localStorage.removeItem(key); }
        else { localStorage.setItem(key, tone); }
      } catch (error) { /* The control still works when local storage is unavailable. */ }
    }
  }

  var saved = 'blue';
  try { saved = localStorage.getItem(key) || 'blue'; }
  catch (error) { /* Original blue remains the default. */ }
  apply(saved, false);
  button.addEventListener('click', function () {
    apply(tones[(current + 1) % tones.length], true);
  });
})();
