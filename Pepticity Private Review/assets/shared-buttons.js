/* Apply the one K25 visual contract without replacing controls or their events.
   Observe inserted controls because quizzes, product choices and carts use templates. */
(function () {
  'use strict';
  var selector = 'button, .pep-fr-choice, .pep-lineup-opt, a.pep-k25, a.pep-header-key, a.pep-header-item, .pep-header-drop-foot a, a.pep-hooks-btn, a.pep-hooks-alt, a.pep-hooks-go, a.pep-hero-btn, a.pep-hero-skip, a.pep-story-skip, a.pep-lineup-skip, a.pep-doors-btn, a.pep-doors-again, a.pep-doors-go, a.pep-footer-join, a.pep-footer-link, a.pep-cart-btn, a.pep-cart-btn2, a.pep-cart-join, a.pep-guide-send, a.pep-guide-link, a.pep-guide-join, a.pep-lineup-add, a.pep-shelf-add, a.pep-shelf-restock';
  var excluded = '.key-card, .pep-guide-launch, .pep-lineup-more'; // hidden engraver mechanism, tall beacon artwork and invisible full-vial hit overlay
  var icons = '.pep-shelf-step, .pep-cart-step-b, .pep-hooks-x, .pep-lineup-step, .pep-lineup-x, .pep-ambient-light';
  var compact = '.pep-header-key, .pep-header-item, .pep-fr-x, .pep-fr-choice, .pep-lineup-depth-key, .pep-lineup-more, .pep-lineup-restock, .pep-shelf-filter, .pep-footer-link, .pep-footer-close, .pep-cart-x, .pep-cart-back, .pep-cart-remove, .pep-guide-x, .pep-guide-chip, .pep-hooks-add, .pep-story-skip, .pep-lineup-skip';
  var rich = '.pep-shelf-slat, .pep-shelf-size, .pep-lineup-item-btn, .pep-lineup-bar, .pep-lineup-opt';
  var textParts = '.pep-header-label, .pep-hero-btn-label, .pep-hooks-btn-word, .pep-hooks-tile-word, .pep-cart-btn-label, .pep-doors-btn-label, .pep-guide-send-label, .pep-guide-join-label, .pep-lineup-add-label, .pep-lineup-more-label, .pep-lineup-skip-word, .pep-lineup-item-name, .pep-lineup-item-no, .pep-lineup-item-size, .pep-lineup-item-price, .pep-lineup-item-plate, .pep-lineup-bar-size, .pep-lineup-price, .pep-lineup-bar-soon, .pep-lineup-opt-size, .pep-shelf-slat-name, .pep-shelf-slat-family, .pep-shelf-slat-price, .pep-shelf-slat-meta, .pep-shelf-slat-flag, .pep-shelf-size-label, .pep-shelf-size-note, .pep-shelf-size-price';

  var orbitObserver = 'IntersectionObserver' in window ? new IntersectionObserver(function(entries){entries.forEach(function(e){e.target.toggleAttribute('data-pep-orbit-visible',e.isIntersecting);});},{rootMargin:'40px'}) : null;
  function normalize(control) {
    if (!control || !control.matches(selector) || control.matches(excluded)) { return; }
    if (!control.querySelector(':scope > .pep-platinum-orbit')) { var dot = document.createElement('i'); dot.className = 'pep-platinum-orbit'; dot.setAttribute('aria-hidden','true'); control.appendChild(dot); if(orbitObserver) orbitObserver.observe(control); else control.setAttribute('data-pep-orbit-visible',''); }
    if (!control.hasAttribute('data-pep-button')) {
      if (control.matches(rich)) {
        control.setAttribute('data-pep-button-rich', '');
        control.setAttribute('data-pep-button-layout', control.matches('.pep-shelf-slat') ? 'grid' : 'flex');
      }
      control.setAttribute('data-pep-button', 'k25');
      if (control.matches(icons)) { control.setAttribute('data-pep-button-size', 'icon'); }
      else if (control.matches(compact)) { control.setAttribute('data-pep-button-size', 'compact'); }
    }
    /* The two Founder actions and the three experience choices are one visible
       control family, not a large CTA next to a different compact option size. */
    if (control.closest('#founder-card') && control.matches('.pep-hooks-btn, .pep-fr-choice')) {
      control.setAttribute('data-pep-button-size', 'founder');
    }
    if (control.matches('.pep-shelf-step, .pep-cart-step-b, .pep-hooks-x') && !control.querySelector('.pep-ui-symbol')) {
      var symbol = document.createElement('span');
      symbol.className = 'pep-ui-symbol';
      symbol.setAttribute('aria-hidden', 'true');
      symbol.setAttribute('data-symbol', control.matches('.pep-hooks-x') ? 'close' : control.matches('.pep-shelf-step--up, .pep-cart-step-b--more') ? 'plus' : 'minus');
      control.appendChild(symbol);
    }
    Array.prototype.slice.call(control.childNodes).forEach(function (node) {
      if (node.nodeType !== 3 || !node.textContent.trim()) { return; }
      var label = document.createElement('span');
      label.className = 'pep-ui-label pep-ui-label--text';
      node.parentNode.insertBefore(label, node); label.appendChild(node);
    });
    Array.prototype.forEach.call(control.querySelectorAll(textParts), function (label) {
      var ancestor = label.parentElement.closest('.pep-ui-label');
      if (!ancestor || !control.contains(ancestor)) { label.classList.add('pep-ui-label'); }
    });
    if (!control.hasAttribute('data-pep-button-rich')) {
      Array.prototype.forEach.call(control.children, function (child) {
        if (!child.matches('span, b') || child.getAttribute('aria-hidden') === 'true' || child.matches('[class*="-sr"], [class*="-ring"], [class*="-tick"], [class*="-done"], [class*="-count"], .pep-ui-symbol, .pep-ambient-glow') || child.querySelector('input, img, canvas, svg')) { return; }
        child.classList.add('pep-ui-label');
      });
    }
    Array.prototype.forEach.call(control.querySelectorAll('.pep-ui-label .pep-ui-label'), function (label) { label.classList.remove('pep-ui-label'); });
  }
  function scan(root) {
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) { return; }
    if (root.nodeType === 1) { normalize(root); }
    Array.prototype.forEach.call(root.querySelectorAll(selector), normalize);
    Array.prototype.forEach.call(root.querySelectorAll('template'), function (template) { scan(template.content); });
  }
  scan(document);
  var observer = new MutationObserver(function (records) {
    records.forEach(function (record) {
      if (record.target.nodeType === 1) {
        var owner = record.target.closest('[data-pep-button]');
        if (owner) { normalize(owner); }
      }
      Array.prototype.forEach.call(record.addedNodes, scan);
    });
  });
  observer.observe(document.body, { childList: true, subtree: true });
})();
