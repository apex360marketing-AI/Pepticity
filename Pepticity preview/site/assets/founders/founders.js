/* PEPTICITY Founders Reserve: the approved member card, engraved by the laser.
   The engraver (assets/founders/engrave.js) is only fetched when the card comes on screen. It shows the laser once with
   the sample name (data-demo), then engraves the visitor's own name when they ask. The name stays on this page: nothing is stored or sent here. */
(function () {
  'use strict';
  var room = document.getElementById('founder-card'), root = document.getElementById('engraver');
  var eform = document.getElementById('form'), ein = document.getElementById('nameInput');
  if (!room) { return; }
  // BOTH STEPS ON SHOW: the name step and the "where do we send it" step stay open together until the sign-up is sent,
  // so nobody has to guess there is a second step. (The page's own script opens one step at a time.)
  (function () {
    var form = room.querySelector('form.pep-hooks-form'); if (!form || !('MutationObserver' in window)) { return; }
    var done = form.querySelector('[data-step="done"]'), consents = form.querySelector('.pep-fr-consents');
    function sync() {
      var complete = !!(done && !done.hidden);
      if (consents && consents.hidden !== complete) { consents.hidden = complete; }
      if (complete) { return; }
      ['name', 'email'].forEach(function (k) { var el = form.querySelector('[data-step="' + k + '"]'); if (el && el.hidden) { el.hidden = false; } });
    }
    new MutationObserver(sync).observe(form, { attributes: true, attributeFilter: ['hidden'], subtree: true });
    sync();
  })();
  // REFER A FRIEND. Each browser gets a random referral code (a token, nothing about the person). It rides on the share
  // link as ?ref=CODE and is sent with the sign-up, so the back end can count a friend's sign-up for the right member.
  (function () {
    var KEY = 'pep_ref_v1', mine = '', from = '';
    function fresh() { var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', out = '', buf = new Uint8Array(8); (window.crypto || window.msCrypto).getRandomValues(buf); for (var i = 0; i < 8; i++) { out += a[buf[i] % a.length]; } return out; }
    // 29 Nov 2026: the code is made only when the visitor opens REFER A FRIEND (refURL), never on page load
    try { mine = window.localStorage.getItem(KEY) || ''; if (!/^[A-Z2-9]{8}$/.test(mine)) { mine = ''; } } catch (e) { mine = ''; }
    var m = /[?&]ref=([A-Za-z0-9]{6,12})(?:&|$)/.exec(window.location.search); if (m && m[1].toUpperCase() !== mine) { from = m[1].toUpperCase(); }
    window.PEPRef = { mine: mine, from: from };
    var dlg = document.getElementById('pep-fr-refer'); if (!dlg || typeof dlg.showModal !== 'function') { return; }
    function refURL() {
      if (!mine) { mine = fresh(); try { window.localStorage.setItem(KEY, mine); } catch (e) { /* this visit only */ } window.PEPRef.mine = mine; }
      return String(window.location.href).split('#')[0].split('?')[0] + '?ref=' + mine;
    }
    var url = '', referral = true;
    var title = dlg.querySelector('#pep-fr-refer-h'), subtitle = dlg.querySelector('.pep-fr-dialog-sub');
    var said = dlg.querySelector('[data-refer-said]'), linkEl = dlg.querySelector('[data-refer-link]');
    if (linkEl) { linkEl.textContent = url; }
    function say(t) { if (said) { said.textContent = t; } }
    function copy(then) {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(url).then(function () { then(true); }, function () { then(false); }); }
      else { then(false); }
    }
    // Opening a social composer is not proof of a completed post. Founder eligibility must be verified server-side.
    var opened = [];
    try { opened = JSON.parse(window.localStorage.getItem('pep_ref_social_opened_v1') || '[]'); if (!Array.isArray(opened)) { opened = []; } } catch (e) { opened = []; }
    var progress = document.createElement('p');
    progress.className = 'pep-fr-copied'; progress.setAttribute('role', 'status'); progress.setAttribute('aria-live', 'polite');
    progress.style.maxWidth = '520px'; progress.style.margin = '12px auto 0'; progress.style.lineHeight = '1.6';
    if (said && said.parentNode) { said.parentNode.insertBefore(progress, said); }
    function paintProgress() {
      progress.textContent = 'SOCIAL CHANNELS OPENED: ' + Math.min(2, opened.length) + '/2 (POSTS NOT VERIFIED). FRIEND SIGN-UPS: PENDING VERIFICATION. YOUR FOUNDER CARD IS NOT YET EARNED.';
    }
    function markOpened(where) {
      if (opened.indexOf(where) < 0) { opened.push(where); try { window.localStorage.setItem('pep_ref_social_opened_v1', JSON.stringify(opened)); } catch (e) {} }
      paintProgress();
    }
    paintProgress();
    var links = {};
    var smsSeparator = /iPad|iPhone|iPod/.test(navigator.userAgent) ? '&' : '?';
    function open(link, isReferral) {
      url = link;
      referral = isReferral;
      title.textContent = referral ? 'REFER A FRIEND' : 'SHARE PEPTICITY';
      subtitle.hidden = !referral;
      progress.hidden = !referral;
      if (linkEl) { linkEl.textContent = url; }
      var message = (referral ? 'Join the PEPTICITY Founders Reserve: ' : 'Check out PEPTICITY: ') + url;
      links.email.href = 'mailto:?subject=' + encodeURIComponent('PEPTICITY') + '&body=' + encodeURIComponent(message);
      links.text.href = 'sms:' + smsSeparator + 'body=' + encodeURIComponent(message);
      links.facebook.href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url);
      say('');
      dlg.showModal();
    }
    Array.prototype.forEach.call(dlg.querySelectorAll('[data-way]'), function (k) {
      var w = k.getAttribute('data-way');
      if (w === 'email' || w === 'text' || w === 'facebook') {
        links[w] = k;
        if (w === 'facebook') { k.addEventListener('click', function () { if (referral) { markOpened('facebook'); } say('Facebook sharing opened.'); }); }
        return;
      }
      k.addEventListener('click', function () {
        if (w === 'copy') { copy(function (ok) { say(ok ? 'Link copied.' : 'Select and copy the link above.'); }); return; }
        var social = w === 'tiktok' ? 'TikTok' : 'Instagram';
        // Neither service offers a reliable public URL-only web-post composer. Give the visitor a working destination and link to paste.
        window.open(w === 'tiktok' ? 'https://www.tiktok.com/' : 'https://www.instagram.com/', '_blank', 'noopener,noreferrer');
        if (referral) { markOpened(w); }
        copy(function (ok) { say(social + ' opened. ' + (ok ? 'Your referral link was copied; paste it into your post.' : 'Copy the referral link above and paste it into your post.') + (referral ? ' Posting must be verified.' : '')); });
      });
    });
    Array.prototype.forEach.call(room.querySelectorAll('[data-refer-open]'), function (o) { o.addEventListener('click', function () { open(refURL(), true); }); });
    document.addEventListener('pep:share-link', function (event) { if (event.detail && event.detail.url) { open(event.detail.url, false); } });
    Array.prototype.forEach.call(dlg.querySelectorAll('[data-refer-close]'), function (c) { c.addEventListener('click', function () { dlg.close(); }); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) { dlg.close(); } });   // a press on the dimmed page closes it
  })();
  if (!root || !eform || !ein) { return; }
  var nameIn = room.querySelector('[data-field="name"]'), make = room.querySelector('[data-make]');
  var DEMO = root.getAttribute('data-demo') || 'YOUR NAME';   // the name the laser shows before the visitor types their own
  var state = 0, waiting = [];                            // 0 not asked, 1 loading, 2 ready, 3 failed
  function load(cb) {
    if (state === 2) { if (cb) { cb(); } return; }
    if (cb) { waiting.push(cb); }
    if (state === 1 || state === 3) { return; }
    state = 1;
    var s = document.createElement('script');
    s.src = 'assets/founders/engrave.js';
    s.onload = function () { state = 2; waiting.splice(0).forEach(function (f) { f(); }); };
    s.onerror = function () { state = 3; waiting.length = 0; };   // the card still shows; only the laser is missing
    document.head.appendChild(s);
  }
  function engrave(name, sample) {
    if (sample) { root.setAttribute('data-sample', ''); } else { root.removeAttribute('data-sample'); }   // the sample shows no 'your name has been engraved' line
    if (!sample) { showCard(); }
    load(function () { ein.value = name; eform.dispatchEvent(new Event('submit', { cancelable: true })); });
  }
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches, moved = false, movedY = 0;
  function onScreen(el) { var r = el.getBoundingClientRect(), h = window.innerHeight || document.documentElement.clientHeight; return r.top >= 56 && r.bottom <= h; }
  function showCard() {
    var st = document.getElementById('stage');
    if (!st || onScreen(st)) { return; }
    moved = true; st.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    movedY = -1; setTimeout(function () { movedY = window.scrollY; }, calm ? 0 : 700);   // 29 Nov 2026: where the page stood after the move; a visitor who scrolls since keeps the page
  }
  // when the laser has finished and the page was moved up to the card, come back down to the next step of the form
  if ('MutationObserver' in window) {
    new MutationObserver(function () {
      if (!moved || root.getAttribute('data-state') !== 'done') { return; }
      moved = false;
      var next = room.querySelector('form.pep-hooks-form [data-step]:not([hidden])');
      if (next && !onScreen(next)) { setTimeout(function () { if (movedY >= 0 && Math.abs(window.scrollY - movedY) > 2) { return; } next.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); }, 900); }
    }).observe(root, { attributes: true, attributeFilter: ['data-state'] });
  }
  function typed() { return nameIn ? String(nameIn.value || '').trim() : ''; }
  if (make) { make.addEventListener('click', function () { var v = typed(); if (v) { engrave(v); } }); }
  if (nameIn) { nameIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var v = typed(); if (v) { engrave(v); } } }); }
  function first() { if (typed()) { load(); } else { engrave(DEMO, true); } }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); first(); } }, { threshold: 0.35 });
    io.observe(root);
  } else { first(); }
})();
