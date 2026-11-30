/* THE RESEARCH AREAS (build B, Nov 29 2026). The page's only behaviour, in one external file (CSP script-src 'self').
   - frame guard: the page never shows inside another site's frame
   - header: MENU key (narrow screens), the bar floats and steps away as on the store, cart count from the store's saved cart
   - footer sheets: PRIVACY / TERMS / SHIPPING AND RETURNS / CONTACT, as on the store
   - rooms: the house reveal (one sweep) when a room is 20% in view
   - forms (H71 research file, H70 GRACE'S LETTER, H72 area brief): one email field, boxes never ticked by script, a box marked
     data-required blocks the send, the FRM-103 submit morph, the preview-only line. Nothing personal is stored.
   - the H72 brief sheet: opens only on request, Esc or CLOSE returns focus to the key that opened it.
   - fix round (29 Nov): [data-gate="preview"] shows in a preview build only; READ THE PRIVACY PROMISE beside a form opens the
     footer's privacy sheet (a sheet it sits in closes first); OPEN THE BRIEF goes to the area's one-page PDF.
   Config comes from <html data-pep-preview data-pep-endpoint data-pep-restock>. The endpoint is empty: nothing is sent. */
(function () {
  'use strict';
  var docEl = document.documentElement;

  // ---- frame guard (frame-ancestors cannot be set from a meta tag)
  try {
    if (window.top !== window.self) {
      docEl.setAttribute('data-pep-framed', '');
      try { window.top.location = window.self.location.href; } catch (e) { /* cross-origin: the page stays hidden */ }
    }
  } catch (e) { docEl.setAttribute('data-pep-framed', ''); }

  var PREVIEW = docEl.getAttribute('data-pep-preview') === 'true';
  var ENDPOINT = (docEl.getAttribute('data-pep-endpoint') || '').trim();
  var DEBUG = /(^|#|&)debug\b/.test(window.location.hash || '');
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var qa = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  function ready(fn) {
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', fn); } else { fn(); }
  }

  // ---- header
  function header() {
    var root = document.querySelector('[data-module="header"]');
    if (!root) { return; }
    var menuKey = root.querySelector('[data-menu-key]'), keys = root.querySelector('.pep-header-keys');
    var isOpen = function () { return root.hasAttribute('data-menu-open'); };
    function setMenu(open) {
      if (open) { root.setAttribute('data-menu-open', ''); show(); } else { root.removeAttribute('data-menu-open'); }
      if (menuKey) { menuKey.setAttribute('aria-expanded', open ? 'true' : 'false'); }
    }
    if (menuKey) { menuKey.addEventListener('click', function () { setMenu(!isOpen()); }); }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen()) { e.preventDefault(); setMenu(false); if (menuKey) { menuKey.focus(); } }
    });
    document.addEventListener('click', function (e) { if (isOpen() && !root.contains(e.target)) { setMenu(false); } });
    if (keys) { keys.addEventListener('click', function (e) { if (e.target.closest('a')) { setMenu(false); } }); }

    // the bar floats away from the top and steps out of the way while scrolling down (the store's own rule)
    var tucked = false, lastY = window.pageYOffset || 0, floating = null;
    function show() { if (tucked) { tucked = false; root.removeAttribute('data-tuck'); } }
    function tuck() {
      if (tucked || isOpen() || root.contains(document.activeElement)) { return; }
      tucked = true; root.setAttribute('data-tuck', '');
    }
    function float(y) {
      var f = y >= 140;
      if (f === floating) { return; }
      floating = f;
      if (f) { root.setAttribute('data-float', ''); } else { root.removeAttribute('data-float'); }
    }
    float(lastY);
    window.addEventListener('scroll', function () {
      var y = window.pageYOffset || 0, dy = y - lastY;
      lastY = y; float(y);
      if (y < 140) { show(); return; }
      if (dy > 6) { tuck(); } else if (dy < -6) { show(); }
    }, { passive: true });
    root.addEventListener('focusin', show);
    root.setAttribute('data-up', '');

    // cart count: the store keeps the cart as pep:pep_cart_v1, an array of { sizeId, qty }
    var count = 0;
    try {
      var raw = window.localStorage.getItem('pep:pep_cart_v1');
      var list = raw ? JSON.parse(raw) : [];
      if (list && !Array.isArray(list) && Array.isArray(list.items)) { list = list.items; }
      if (Array.isArray(list)) {
        list.forEach(function (it) { var n = Math.floor(Number(it && it.qty)); if (n > 0 && n < 100) { count += n; } });
      }
    } catch (e) { count = 0; }
    qa('[data-cart-count]', root).forEach(function (el) { el.textContent = String(count); });
    var cartKey = root.querySelector('[data-key="cart"]');
    if (cartKey) { if (count > 0) { cartKey.setAttribute('data-has', ''); } else { cartKey.removeAttribute('data-has'); } }
  }

  // ---- footer sheets (the store's footer.js, same behaviour)
  function footer() {
    var root = document.querySelector('[data-module="footer"]');
    if (!root) { return; }
    var sheet = root.querySelector('.pep-footer-sheet'), inner = root.querySelector('.pep-footer-sheet-in');
    var docs = qa('[data-sheet]', root), names = docs.map(function (d) { return d.getAttribute('data-sheet'); });
    if (!sheet || typeof sheet.showModal !== 'function') { return; }
    var opener = null;
    function open(name) {
      if (names.indexOf(name) < 0) { return; }
      docs.forEach(function (d) {
        var on = d.getAttribute('data-sheet') === name;
        d.hidden = !on;
        if (on) { var t = d.querySelector('.pep-footer-title'); if (t && t.id) { sheet.setAttribute('aria-labelledby', t.id); } }
      });
      if (!sheet.open) { sheet.showModal(); }
      if (inner) { inner.scrollTop = 0; }
    }
    qa('[data-sheet-open]').forEach(function (b) {
      b.addEventListener('click', function () {
        // READ THE PRIVACY PROMISE beside a form: a sheet the key sits in closes first, then the footer's sheet opens
        var inSheet = b.closest('dialog');
        if (inSheet && inSheet !== sheet) { if (inSheet.open) { inSheet.close(); } opener = null; } else { opener = b; }
        open(b.getAttribute('data-sheet-open'));
      });
    });
    var close = root.querySelector('[data-sheet-close]');
    if (close) { close.addEventListener('click', function () { sheet.close(); }); }
    sheet.addEventListener('click', function (e) { if (e.target === sheet) { sheet.close(); } });
    sheet.addEventListener('close', function () { if (opener && document.contains(opener)) { opener.focus(); } opener = null; });
    function fromAddress() { open((window.location.hash || '').slice(1)); }
    window.addEventListener('hashchange', fromAddress);
    fromAddress();
  }

  // ---- the house reveal: the frame rises and the sweep runs once, when 20% of the room is in view
  function reveal() {
    var rooms = qa('[data-module="hooks"].pep-hooks-room');
    rooms.forEach(function (r) { r.setAttribute('data-hooks-js', ''); });
    var frames = rooms.map(function (r) { return r.querySelector('.pep-hooks-frame'); }).filter(Boolean);
    if (reduce.matches || !('IntersectionObserver' in window)) {
      frames.forEach(function (f) { f.setAttribute('data-revealed', ''); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.setAttribute('data-revealed', ''); io.unobserve(en.target); }
      });
    }, { threshold: 0.2 });
    frames.forEach(function (f) { io.observe(f); });
  }

  // ---- forms
  function stepOf(form, name) { return form.querySelector('[data-step="' + name + '"]'); }

  function resetForm(form) {
    var ask = stepOf(form, 'email'), done = stepOf(form, 'done');
    if (ask) { ask.hidden = false; }
    if (done) { done.hidden = true; }
    var email = form.querySelector('[data-field="email"]');
    if (email) { email.value = ''; email.removeAttribute('aria-invalid'); }
    qa('input[type="checkbox"]', form).forEach(function (c) { c.checked = false; c.removeAttribute('aria-invalid'); });
    qa('[data-err]', form).forEach(function (e) { e.hidden = true; });
    qa('[data-preview-line]', form).forEach(function (e) { e.hidden = true; });
    var btn = form.querySelector('.pep-hooks-btn');
    if (btn) { btn.classList.remove('pep-hooks-sending', 'pep-hooks-sent'); btn.disabled = false; btn.removeAttribute('aria-busy'); }
    form.removeAttribute('data-busy');
  }

  function wireForm(form) {
    var email = form.querySelector('[data-field="email"]');
    var emailErr = form.querySelector('[data-err="email"]');
    var consentErr = form.querySelector('[data-err="consent"]');
    var sendErr = form.querySelector('[data-err="send"]');
    var box = form.querySelector('[data-consent="email"]');
    var btn = form.querySelector('.pep-hooks-btn');
    var touched = false;

    function emailOk() { return EMAIL_RE.test((email.value || '').trim()); }
    function checkEmail() {
      var ok = emailOk();
      if (emailErr) { emailErr.hidden = ok; }
      email.setAttribute('aria-invalid', ok ? 'false' : 'true');
      return ok;
    }
    function checkBox() {
      if (!box || !box.hasAttribute('data-required')) { return true; }
      var ok = box.checked;
      if (consentErr) { consentErr.hidden = ok; }
      box.setAttribute('aria-invalid', ok ? 'false' : 'true');
      return ok;
    }
    if (email) {
      email.addEventListener('blur', function () { if ((email.value || '').trim()) { touched = true; checkEmail(); } });
      email.addEventListener('input', function () { if (touched && emailErr && !emailErr.hidden) { checkEmail(); } });
    }
    if (box) { box.addEventListener('change', function () { if (consentErr && !consentErr.hidden) { checkBox(); } }); }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.hasAttribute('data-busy')) { return; }
      if (sendErr) { sendErr.hidden = true; }
      touched = true;
      var okE = checkEmail(), okB = checkBox();
      if (!okE) { email.focus(); return; }
      if (!okB) { box.focus(); return; }

      var now = new Date().toISOString();
      var given = !!(box && box.checked);
      var textEl = form.querySelector('[data-consent-text]');
      var payload = {
        form: form.getAttribute('data-ghl-form') || '',
        hook: form.getAttribute('data-hook') || '',
        slot: form.getAttribute('data-slot') || '',
        page: window.location.pathname,
        email: (email.value || '').trim(),
        consent_email: given ? { given: true, text: textEl ? textEl.textContent.replace(/\s+/g, ' ').trim() : '', at: now } : { given: false },
        consent_sms: { given: false },
        created_at: now
      };
      var news = form.querySelector('[data-consent="news"]');
      if (news) { var nt = news.closest('label') && news.closest('label').querySelector('[data-consent-text]'); payload.consent_news = news.checked ? { given: true, text: nt ? nt.textContent.replace(/\s+/g, ' ').trim() : '', at: now } : { given: false }; }
      var interest = form.getAttribute('data-interest');
      if (interest) { payload.interest = interest; }          // H72 only, payload only: never analytics, the address or storage

      var live = !PREVIEW;
      if (live && !ENDPOINT) { if (sendErr) { sendErr.hidden = false; } return; }   // a live build with no endpoint refuses

      form.setAttribute('data-busy', '');
      if (btn) { btn.classList.add('pep-hooks-sending'); btn.setAttribute('aria-busy', 'true'); }
      var started = Date.now(), wait = reduce.matches ? 0 : 750;

      function fail() {
        form.removeAttribute('data-busy');
        if (btn) { btn.classList.remove('pep-hooks-sending'); btn.removeAttribute('aria-busy'); }
        if (sendErr) { sendErr.hidden = false; }
      }
      function finish() {
        var left = Math.max(0, wait - (Date.now() - started));
        setTimeout(function () {
          if (btn) { btn.classList.remove('pep-hooks-sending'); btn.classList.add('pep-hooks-sent'); }
          setTimeout(function () {
            var ask = stepOf(form, 'email'), done = stepOf(form, 'done');
            if (ask) { ask.hidden = true; }
            if (done) {
              done.hidden = false;
              qa('[data-preview-line]', done).forEach(function (p) { p.hidden = !(PREVIEW && !ENDPOINT); });
              var head = done.querySelector('[data-step-head]');
              if (head) { head.focus({ preventScroll: false }); }
            }
            form.removeAttribute('data-busy');
            if (given) { markFlow(payload.hook); }
          }, reduce.matches ? 0 : 450);
        }, left);
      }
      if (DEBUG && window.console) { console.info(payload); }
      if (ENDPOINT) {
        try {
          fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), credentials: 'omit', referrerPolicy: 'strict-origin' })
            .then(function (r) { if (r.ok) { finish(); } else { fail(); } }, fail);
        } catch (err) { fail(); }
      } else {
        finish();                                                 // preview: nothing is sent anywhere
      }
    });
  }

  // the shared flow marker, exactly as the store writes it (no email, no interest: the stage, the time and the hook ids only)
  function markFlow(hook) {
    try {
      var key = 'pep:pep_flow_v1', raw = window.localStorage.getItem(key), cur = {};
      try { cur = raw ? JSON.parse(raw) : {}; } catch (e) { cur = {}; }
      if (!cur || typeof cur !== 'object') { cur = {}; }
      var done = Array.isArray(cur.hooksDone) ? cur.hooksDone.filter(function (h) { return typeof h === 'string'; }) : [];
      if (done.indexOf(hook) < 0) { done.push(hook); }
      window.localStorage.setItem(key, JSON.stringify({ stage: 'TEAM', joinedAt: typeof cur.joinedAt === 'number' ? cur.joinedAt : Date.now(), hooksDone: done }));
    } catch (e) { /* storage blocked: nothing to do */ }
  }

  // ---- the H72 brief sheet
  function briefSheet() {
    var sheet = document.getElementById('pep-brief-sheet');
    if (!sheet || typeof sheet.showModal !== 'function') { return; }
    var form = sheet.querySelector('form[data-more-form]');
    var heading = sheet.querySelector('[data-brief-heading]');
    var link = sheet.querySelector('[data-brief-link]');
    var opener = null;
    var AREAS = ['athletes', 'longevity', 'energy', 'recovery'];

    function open(key) {
      var area = key.getAttribute('data-brief-open');
      if (AREAS.indexOf(area) < 0) { return; }
      var title = key.getAttribute('data-brief-title') || 'THE BRIEF';
      opener = key;
      if (form) { resetForm(form); form.setAttribute('data-interest', area); }
      if (heading) {
        heading.setAttribute('data-text', title);
        var face = heading.querySelector('.pep-hooks-face');
        if (face) { face.textContent = title; }
      }
      if (link) { link.setAttribute('href', '../research-file/brief-' + area + '.pdf'); }   // one page, its own PDF (no product names)
      sheet.showModal();
      if (heading) { heading.focus(); }
    }
    function close() { if (sheet.open) { sheet.close(); } }

    document.addEventListener('click', function (e) {
      var key = e.target.closest('[data-brief-open]');
      if (key) { e.preventDefault(); open(key); return; }
      if (e.target.closest('[data-more-close]') && sheet.contains(e.target)) { close(); }
    });
    sheet.addEventListener('click', function (e) { if (e.target === sheet) { close(); } });
    sheet.addEventListener('close', function () {
      if (form) { resetForm(form); form.removeAttribute('data-interest'); }
      if (opener && document.contains(opener)) { opener.focus(); }
      opener = null;
    });
  }

  ready(function () {
    // links behind the preview gate (OPEN THE RESEARCH FILE / OPEN THE BRIEF): preview build only, until counsel clears the file
    qa('[data-gate="preview"]').forEach(function (el) { el.hidden = !PREVIEW; });
    header();
    footer();
    reveal();
    qa('form[data-more-form]').forEach(function (f) { resetForm(f); wireForm(f); });
    briefSheet();
  });
})();
