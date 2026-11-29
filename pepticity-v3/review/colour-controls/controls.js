/* Independent preview state: never read/write the homepage ambient localStorage key.
   Reuse PEPQuilt and its ambient event; only the hole-light RGB changes. */
(function () {
  'use strict';
  var root = document.documentElement;
  var groups = Array.prototype.slice.call(document.querySelectorAll('[data-concept]'));
  var choices = Array.prototype.slice.call(document.querySelectorAll('[data-tone]'));
  var status = document.querySelector('[data-review-status]');
  var colours = { blue: [42,120,255], white: [242,249,255], pink: [255,74,180], chartreuse: [205,255,0] };
  var names = { blue: 'BLUE', white: 'ICE WHITE', pink: 'PINK', chartreuse: 'CHARTREUSE' };
  var quilt = null;

  function apply(tone, userInitiated, concept) {
    if (!Object.prototype.hasOwnProperty.call(colours, tone)) { return; }
    if (tone === 'blue') { root.removeAttribute('data-pep-ambient'); }
    else { root.setAttribute('data-pep-ambient', tone); }
    if (userInitiated) { root.setAttribute('data-pep-ambient-activated', 'true'); }
    choices.forEach(function (button) {
      var selected = button.getAttribute('data-tone') === tone;
      button.setAttribute('aria-pressed', String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    document.dispatchEvent(new CustomEvent('pep:ambientchange', { detail: { rgb: colours[tone].slice(), userInitiated: !!userInitiated } }));
    if (status && userInitiated) { status.textContent = names[tone] + ' BACKLIGHT · ' + concept.toUpperCase() + ' · PREVIEW ONLY'; }
  }

  groups.forEach(function (group) {
    var buttons = Array.prototype.slice.call(group.querySelectorAll('[data-tone]'));
    buttons.forEach(function (button, index) {
      button.addEventListener('click', function () { apply(button.getAttribute('data-tone'), true, group.getAttribute('data-concept')); });
      button.addEventListener('keydown', function (event) {
        var next = index;
        var columns = group.classList.contains('housing-atelier') || group.classList.contains('housing-halo') ? 2 : 4;
        if (event.key === 'ArrowRight') { next = (index + 1) % buttons.length; }
        else if (event.key === 'ArrowLeft') { next = (index + buttons.length - 1) % buttons.length; }
        else if (event.key === 'ArrowDown') { next = (index + (columns === 2 ? 2 : 1)) % buttons.length; }
        else if (event.key === 'ArrowUp') { next = (index + buttons.length - (columns === 2 ? 2 : 1)) % buttons.length; }
        else if (event.key === 'Home') { next = 0; }
        else if (event.key === 'End') { next = buttons.length - 1; }
        else { return; }
        event.preventDefault();
        apply(buttons[next].getAttribute('data-tone'), true, group.getAttribute('data-concept'));
        buttons[next].focus();
      });
    });
  });
  function mountBackground() {
    if (quilt) { return; }
    if (window.PEPQuilt) { quilt = window.PEPQuilt.mount(document.querySelector('[data-review-ground]'), { surface: .10, variant: 'none', reach: 75 }); }
    var fallback = document.querySelector('[data-review-fallback]');
    if (fallback) { fallback.hidden = !!quilt; }
  }
  apply('blue', false, '');
  mountBackground();
  window.addEventListener('pagehide', function () { if (quilt) { quilt.unmount(); quilt = null; } });
  window.addEventListener('pageshow', function (event) { if (event.persisted) { mountBackground(); } });
})();
