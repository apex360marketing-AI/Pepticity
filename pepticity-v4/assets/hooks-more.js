/* hooks-more.js (29 Nov 2026). The new asks, on the store and on THE RESEARCH AREAS page:
   H70 GRACE'S LETTER (sheet on the store, inline room on the new page), H71 THE PEPTICITY RESEARCH FILE (inline room on the
   new page; on the store DOOR 03 is wired by doors.js), H72 the area brief (sheet, new page), H73 the shelf alert (sheet,
   from a COMING SOON or SOLD OUT case), H74 SAVE MY SHORTLIST (members, inside FIND YOUR PICKS).
   Rules (capture-forms, pepticity-lead-engine): one EMAIL field, boxes always start unticked and are never ticked by script,
   a [data-required] box blocks the send, the endpoint empty = nothing is sent (a preview says so; a live build refuses).
   Nothing personal is stored: after a send with a ticked box only the shared flow marker (stage, time, hook ids) is written.
   Analytics (store only, through PEP.track): hook, slot, sku, kind. Never a typed value, never the research area.
   Event delegation only, so it does not depend on module boot order (the lineup builds its cases late).
   Fix round (29 Nov): H73 news is a second optional box (consent_news); READ THE PRIVACY PROMISE beside a form opens the
   footer's privacy sheet (closing the form's own sheet first); [data-gate="preview"][data-preview-link] shows in preview only. */
(function () {
  'use strict';
  var doc = document, win = window;
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var FLOW = 'pep_flow_v1';
  var here = (doc.currentScript && doc.currentScript.src) || '';
  var catURL = here ? new URL('catalogue.json', here).href : 'assets/catalogue.json';
  var mqCalm = win.matchMedia ? win.matchMedia('(prefers-reduced-motion: reduce)') : null;

  function calm() { return !!(mqCalm && mqCalm.matches); }
  function ms(n) { return calm() ? 0 : n; }
  function q(el, s) { return el ? el.querySelector(s) : null; }
  function qa(el, s) { return el ? Array.prototype.slice.call(el.querySelectorAll(s)) : []; }
  function wait(n) { return new Promise(function (r) { setTimeout(r, n); }); }
  function focusQuiet(el) { if (!el) { return; } try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } }

  function settings() {
    var P = win.PEP && win.PEP.config;
    if (P) {
      var f = P.flags || {}, c = f.COUNSEL_CLEARED || {};
      return { store: true, preview: !!f.PREVIEW, restock: !!(f.PREVIEW || c.restock), endpoint: (P.form && P.form.endpoint) || '' };
    }
    var h = doc.documentElement, pv = h.getAttribute('data-pep-preview') === 'true';
    return { store: false, preview: pv, restock: pv || h.getAttribute('data-pep-restock') === 'true', endpoint: h.getAttribute('data-pep-endpoint') || '' };
  }
  function track(ev, data) { if (win.PEP && typeof win.PEP.track === 'function') { win.PEP.track(ev, data); } }

  // the lead engine's own rule: endpoint empty = nothing is sent; a live build then refuses; https only; 10 s at most
  function post(body) {
    var s = settings(), endpoint = s.endpoint;
    if (!endpoint) { return s.preview ? Promise.resolve(null) : Promise.reject(new Error('no endpoint')); }
    if (!/^https:\/\//.test(endpoint)) { return Promise.reject(new Error('endpoint must be https')); }
    try {
      var ac = typeof AbortController === 'function' ? new AbortController() : null;
      var timer = setTimeout(function () { if (ac) { ac.abort(); } }, 10000);
      return fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ac ? ac.signal : undefined })
        .then(function (r) { clearTimeout(timer); if (!r.ok) { throw new Error('send refused ' + r.status); } return r; },
              function (err) { clearTimeout(timer); throw err; });
    } catch (err) { return Promise.reject(err); }
  }

  // the shared yes/no: stage, time and hook ids only, exactly as hooks.js writes it
  function markJoined(hook) {
    var f = null;
    if (win.PEP && win.PEP.state) { f = win.PEP.state.get(FLOW, null); }
    else { try { f = JSON.parse(win.localStorage.getItem('pep:' + FLOW) || 'null'); } catch (e) { f = null; } }
    var done = f && Array.isArray(f.hooksDone) ? f.hooksDone.filter(function (h) { return typeof h === 'string'; }) : [];
    if (done.indexOf(hook) < 0) { done.push(hook); }
    var next = { stage: 'TEAM', joinedAt: (f && typeof f.joinedAt === 'string' && f.joinedAt) || new Date().toISOString(), hooksDone: done };
    if (win.PEP && win.PEP.state) { win.PEP.state.set(FLOW, next); }
    else { try { win.localStorage.setItem('pep:' + FLOW, JSON.stringify(next)); } catch (e) { /* this visit only */ } }
  }

  /* ---------------- the catalogue (names for H73, size ids for H74) ---------------- */
  var cat = null, catWait = null;
  function catalogue() {
    if (cat) { return Promise.resolve(cat); }
    if (!catWait) {
      catWait = (win.fetch ? fetch(catURL).then(function (r) { if (!r.ok) { throw new Error('catalogue ' + r.status); } return r.json(); }) : Promise.reject(new Error('no fetch')))
        .then(function (d) { cat = d && Array.isArray(d.products) ? d.products : []; return cat; }, function () { catWait = null; return []; });
    }
    return catWait;
  }
  function productOf(sku) { return (cat || []).filter(function (p) { return p && p.sku === sku; })[0] || null; }

  /* ---------------- forms ---------------- */
  function parts(form) {
    return {
      email: q(form, '[data-field="email"]'),
      boxes: qa(form, 'input[data-consent]'),
      errE: q(form, '[data-err="email"]'), errC: q(form, '[data-err="consent"]'), errS: q(form, '[data-err="send"]'),
      btn: q(form, 'button[type="submit"]')
    };
  }
  function checkEmail(form) {
    var p = parts(form), ok = !!(p.email && EMAIL.test(String(p.email.value || '').trim()));
    if (p.errE) { p.errE.hidden = ok; }
    if (p.email) {
      p.email.setAttribute('aria-invalid', ok ? 'false' : 'true');
      var well = p.email.closest('.pep-hooks-well');
      if (well) { if (ok) { well.removeAttribute('data-bad'); } else { well.setAttribute('data-bad', ''); } }
    }
    return ok;
  }
  function showStep(form, name, quiet) {
    qa(form, '[data-step]').forEach(function (s) { s.hidden = s.getAttribute('data-step') !== name; });
    if (name === 'done') {
      var s = settings();
      qa(form, '[data-preview-line]').forEach(function (el) { el.hidden = !(s.preview && !s.endpoint); });
      if (!quiet) { focusQuiet(q(q(form, '[data-step="done"]'), '[data-step-head]')); }
    }
  }
  function reset(form) {
    var p = parts(form);
    form.removeAttribute('data-busy');
    if (p.email) { p.email.value = ''; p.email.removeAttribute('aria-invalid'); var well = p.email.closest('.pep-hooks-well'); if (well) { well.removeAttribute('data-bad'); } }
    p.boxes.forEach(function (b) { b.checked = false; b.removeAttribute('aria-invalid'); });
    [p.errE, p.errC, p.errS].forEach(function (e) { if (e) { e.hidden = true; } });
    if (p.btn) { p.btn.classList.remove('pep-hooks-sending'); p.btn.classList.remove('pep-hooks-sent'); }
    showStep(form, 'email', true);
  }
  function hookOf(form) { return form.getAttribute('data-hook') || ''; }
  function slotOf(form) { return form.getAttribute('data-slot') || ''; }
  function boxText(b) { var row = b.closest('label'), t = row ? q(row, '[data-consent-text]') : null; return t ? t.textContent.replace(/\s+/g, ' ').trim() : ''; }

  function submit(form) {
    if (form.hasAttribute('data-busy')) { return; }
    var step = q(form, '[data-step="email"]');
    if (step && step.hidden) { return; }
    var p = parts(form), ok = checkEmail(form), firstBad = ok ? null : p.email;
    p.boxes.forEach(function (b) {
      if (b.hasAttribute('data-required') && !b.checked) {
        if (p.errC) { p.errC.hidden = false; }
        b.setAttribute('aria-invalid', 'true');
        if (!firstBad) { firstBad = b; }
      }
    });
    if (firstBad) { firstBad.focus(); return; }
    form.setAttribute('data-busy', '');
    if (p.errS) { p.errS.hidden = true; }
    if (p.btn) { p.btn.classList.add('pep-hooks-sending'); }
    var now = new Date().toISOString(), hook = hookOf(form), slot = slotOf(form);
    var mail = p.boxes.filter(function (b) { return b.getAttribute('data-consent') === 'email'; })[0];
    var news = p.boxes.filter(function (b) { return b.getAttribute('data-consent') === 'news'; })[0];   // H73: news is its own box
    var body = {
      form: form.getAttribute('data-form-name') || '', hook: hook, slot: slot, page: win.location.pathname,
      email: String(p.email.value || '').trim(),
      consent_email: mail && mail.checked ? { given: true, text: boxText(mail), at: now } : { given: false },
      consent_sms: { given: false }, created_at: now
    };
    if (news) { body.consent_news = news.checked ? { given: true, text: boxText(news), at: now } : { given: false }; }
    var extra = form.__moreExtra ? form.__moreExtra() : null;
    if (extra) { Object.keys(extra).forEach(function (k) { body[k] = extra[k]; }); }
    if (win.location.hash === '#debug' && win.console) { win.console.info(body); }
    var ticked = news ? news.checked : !!(mail && mail.checked);
    Promise.all([post(body), wait(ms(750))]).then(function () {
      if (p.btn) { p.btn.classList.remove('pep-hooks-sending'); p.btn.classList.add('pep-hooks-sent'); }
      if (p.email) { p.email.value = ''; }
      if (ticked) { markJoined(hook); }
      var t = { hook: hook, slot: slot };
      if (form.__moreTrack) { var add = form.__moreTrack(); Object.keys(add).forEach(function (k) { t[k] = add[k]; }); }
      track('ask_done', t);
      setTimeout(function () { form.removeAttribute('data-busy'); showStep(form, 'done'); }, ms(450));
    }, function () {
      form.removeAttribute('data-busy');
      if (p.btn) { p.btn.classList.remove('pep-hooks-sending'); }
      if (p.errS) { p.errS.hidden = false; }
    });
  }

  /* ---------------- sheets (open only when the visitor asks) ---------------- */
  var opener = null;
  function sheetTitle(sheet) { var id = sheet.getAttribute('aria-labelledby'); return id ? doc.getElementById(id) : null; }
  function openSheet(sheet, from) {
    if (!sheet || typeof sheet.showModal !== 'function') { return; }
    var form = q(sheet, 'form[data-more-form]');
    if (form) { reset(form); }
    if (sheet.open) { sheet.close(); }
    opener = from || null;
    sheet.showModal();
    focusQuiet(sheetTitle(sheet));
    if (form) {
      var t = { hook: hookOf(form), slot: slotOf(form) };
      if (form.__moreTrack) { var add = form.__moreTrack(); Object.keys(add).forEach(function (k) { t[k] = add[k]; }); }
      track('cta_click', t);
    }
  }
  function shelfState(sheet, sku, state) {
    var p = productOf(sku), name = p && p.name ? String(p.name).toUpperCase() : 'THIS PRODUCT';
    qa(sheet, '[data-shelf-name]').forEach(function (el) { el.textContent = name; });
    qa(sheet, '[data-shelf-state]').forEach(function (el) { el.hidden = el.getAttribute('data-shelf-state') !== state; });
    var form = q(sheet, 'form[data-more-form]');
    if (form) {
      form.__moreExtra = function () { return { sku: sku, kind: state }; };
      form.__moreTrack = function () { return { sku: sku, kind: state }; };
    }
  }
  function openShelf(sku, state, from) {
    var sheet = doc.getElementById('pep-shelf-sheet');
    if (!sheet || !sku) { return; }
    catalogue().then(function () { shelfState(sheet, sku, state); openSheet(sheet, from); });
  }
  function openBrief(key) {
    var sheet = doc.getElementById('pep-brief-sheet');
    if (!sheet) { return; }
    var area = key.getAttribute('data-brief-open') || '', title = key.getAttribute('data-brief-title') || '', page = parseInt(key.getAttribute('data-brief-page'), 10);
    qa(sheet, '[data-brief-heading]').forEach(function (h) { h.setAttribute('data-text', title); var face = q(h, '.pep-hooks-face'); if (face) { face.textContent = title; } else { h.textContent = title; } });
    var link = q(sheet, '[data-brief-link]');
    if (link) { var base = String(link.getAttribute('href') || '').split('#')[0]; link.setAttribute('href', base + (page > 0 ? '#page=' + page : '')); }
    var form = q(sheet, 'form[data-more-form]');
    // the research area rides in the payload only: never in analytics, the address or storage
    if (form) { form.__moreExtra = function () { return { interest: area }; }; form.__moreTrack = null; }
    openSheet(sheet, key);
  }

  /* ---------------- THE LINEUP: the COMING SOON keys follow the restock switch and the case's own Tab order ---------------- */
  function syncKeys() {
    var open = settings().restock;
    qa(doc, '[data-launch-ask]').forEach(function (k) {
      if (k.hidden !== !open) { k.hidden = !open; }
      var li = k.closest('[data-sku]'), more = li ? q(li, '[data-more]') : null;
      if (more) {
        var ti = more.getAttribute('tabindex');
        if (ti === null) { if (k.hasAttribute('tabindex')) { k.removeAttribute('tabindex'); } }
        else if (k.getAttribute('tabindex') !== ti) { k.setAttribute('tabindex', ti); }
      }
    });
  }
  var keyTick = 0;
  function syncSoon() { if (!keyTick) { keyTick = (win.requestAnimationFrame || setTimeout)(function () { keyTick = 0; syncKeys(); }); } }

  /* ---------------- H74: only while FIND YOUR PICKS shows its result and the H64 form its MEMBER step ---------------- */
  function wireShortlist() {
    var picks = doc.getElementById('picks'), form = q(picks, 'form[data-shortlist-form]');
    if (!form) { return; }
    var result = q(picks, '[data-result]'), h64 = q(picks, 'form[data-finder-form]'), member = q(h64, '[data-step="member"]');
    form.__moreExtra = function () {
      var out = [];
      qa(picks, '[data-picks] .pep-hooks-pick').forEach(function (li) {
        var nm = q(li, '.pep-hooks-pick-name'), sz = q(li, '.pep-hooks-pick-size');
        var name = nm ? nm.textContent.trim() : '', label = sz ? sz.textContent.trim() : '';
        (cat || []).forEach(function (p) {
          if (!p || String(p.name || '').toUpperCase() !== name.toUpperCase() || !Array.isArray(p.sizes)) { return; }
          p.sizes.forEach(function (s) { if (s && String(s.label || '').toUpperCase() === label.toUpperCase()) { out.push(String(s.id)); } });
        });
      });
      return { picks: out };
    };
    function done() { var d = q(form, '[data-step="done"]'); return !!(d && !d.hidden); }
    function sync() {
      var on = !!(result && !result.hidden && member && !member.hidden);
      if (on) {
        if (form.hidden) { if (!done()) { reset(form); } form.hidden = false; catalogue(); }
      } else if (!form.hidden || done()) {
        form.hidden = true;
        if (result && result.hidden) { reset(form); }      // START AGAIN: the shortlist starts fresh with the next picks
      }
    }
    if ('MutationObserver' in win) {
      var mo = new MutationObserver(sync);
      [result, member].forEach(function (el) { if (el) { mo.observe(el, { attributes: true, attributeFilter: ['hidden'] }); } });
    }
    sync();
  }

  /* ---------------- the new page's rooms: the house reveal and its one sweep ---------------- */
  function wireRooms() {
    if (win.PEP) { return; }                              // the store's own hooks.js does this there
    var frames = [];
    qa(doc, '[data-module="hooks"].pep-hooks-room').forEach(function (room) {
      room.setAttribute('data-hooks-js', '');
      var f = q(room, '.pep-hooks-frame'); if (f) { frames.push(f); }
    });
    if (calm() || typeof IntersectionObserver !== 'function') { frames.forEach(function (f) { f.setAttribute('data-revealed', ''); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.setAttribute('data-revealed', ''); io.unobserve(en.target); } });
    }, { threshold: 0.2 });
    frames.forEach(function (f) { io.observe(f); });
  }

  /* ---------------- start ---------------- */
  function start() {
    var pv = settings().preview;
    qa(doc, '[data-gate="preview"][data-preview-link]').forEach(function (el) { el.hidden = !pv; });
    // a ticked box or a typed address is never restored: every form starts empty and unticked
    qa(doc, 'form[data-more-form]').forEach(function (form) { if (!form.hasAttribute('data-shortlist-form')) { reset(form); } });

    doc.addEventListener('submit', function (e) {
      var form = e.target;
      if (!form || !form.matches || !form.matches('form[data-more-form]')) { return; }
      e.preventDefault();
      submit(form);
    });
    doc.addEventListener('focusout', function (e) {
      var t = e.target;
      if (!t || !t.matches || !t.matches('form[data-more-form] [data-field="email"]')) { return; }
      var form = t.closest('form');
      if (t.value || t.getAttribute('aria-invalid') === 'true') { checkEmail(form); }
    });
    doc.addEventListener('input', function (e) {
      var t = e.target;
      if (!t || !t.matches || !t.closest('form[data-more-form]')) { return; }
      var form = t.closest('form'), p = parts(form);
      if (p.errS) { p.errS.hidden = true; }
      if (t === p.email && t.getAttribute('aria-invalid') === 'true' && EMAIL.test(String(t.value || '').trim())) { checkEmail(form); }
    });
    doc.addEventListener('change', function (e) {
      var t = e.target;
      if (!t || !t.matches || !t.matches('form[data-more-form] input[data-consent]') || !t.checked) { return; }
      var form = t.closest('form'), p = parts(form);
      t.setAttribute('aria-invalid', 'false');
      if (p.errC) { p.errC.hidden = true; }
    });
    doc.addEventListener('focusin', function (e) {
      var t = e.target, form = t && t.closest ? t.closest('form[data-more-form]') : null;
      if (!form || !t.matches('input') || form.__moreStarted) { return; }
      form.__moreStarted = true;
      track('ask_start', { hook: hookOf(form), slot: slotOf(form) });
    });

    doc.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target : null;
      if (!t) { return; }
      var k;
      if ((k = t.closest('[data-letter-open]'))) { e.preventDefault(); openSheet(doc.getElementById('pep-letter-sheet'), k); return; }
      if ((k = t.closest('[data-launch-ask]'))) {
        var li = k.closest('[data-sku]');
        e.preventDefault(); e.stopPropagation();
        openShelf(li ? li.getAttribute('data-sku') : '', 'soon', k); return;
      }
      if ((k = t.closest('[data-brief-open]'))) { e.preventDefault(); openBrief(k); return; }
      if ((k = t.closest('[data-more-close]'))) { var d = k.closest('dialog'); if (d && d.open) { d.close(); } return; }
      if ((k = t.closest('[data-sheet-open]')) && !k.closest('[data-module="footer"]')) {
        var own = q(doc, '[data-module="footer"] [data-sheet-open="' + k.getAttribute('data-sheet-open') + '"]');
        if (!own) { return; }
        e.preventDefault();
        var inSheet = k.closest('dialog'); if (inSheet && inSheet.open) { inSheet.close(); }
        own.click();
      }
    });
    // closing (CLOSE, Esc, or the page) puts the form back to its first step and the keyboard back on the key that opened it
    qa(doc, 'dialog[data-more-sheet]').forEach(function (sheet) {
      sheet.addEventListener('close', function () {
        var form = q(sheet, 'form[data-more-form]');
        if (form) { reset(form); }
        var back = opener; opener = null;
        if (back && back.isConnected) { focusQuiet(back); }
      });
    });

    // SOLD OUT keys (lineup and shelf) emit ask:restock: the same sheet, state 'out'
    if (win.PEP && typeof win.PEP.on === 'function') {
      win.PEP.on('ask:restock', function (d) { if (d && typeof d.sku === 'string') { openShelf(d.sku, 'out', doc.activeElement); } });
    }

    var lineup = q(doc, '[data-module="lineup"]');
    if (lineup && 'MutationObserver' in win) {
      new MutationObserver(syncSoon).observe(lineup, { childList: true, subtree: true, attributes: true, attributeFilter: ['tabindex'] });
    }
    syncKeys();
    wireShortlist();
    wireRooms();
  }
  if (doc.readyState === 'loading') { doc.addEventListener('DOMContentLoaded', start); } else { start(); }
})();
