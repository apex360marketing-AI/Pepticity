(function () {
  'use strict';
  var hero = document.querySelector('[data-module="hero"]');
  if (!hero) { return; }
  var vials = Array.from(hero.querySelectorAll('[data-hero-peptide]'), function (element) {
    var canvas = element.querySelector('[data-frame-sheet]');
    return { element: element, canvas: canvas, context: canvas && canvas.getContext('2d'), sheet: null };
  });
  if (!vials.length || vials.some(function (v) { return !v.context; })) { return; }
  var vial = vials[0].element;
  var row = vial.closest('.pep-hero-row');
  var start = hero.querySelector('.pep-hero-turn-start');
  var header = document.querySelector('[data-module="header"]');
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  var columns = 9;
  var frames = 72;
  var turnSeconds = 3.2;
  var turnSpeed = 1.5;
  var shown = 0;
  var previous = 0;
  var request = 0;
  var drawn = -1;
  var from = 0;
  var span = 1;
  var visible = !('IntersectionObserver' in window);
  var loading = false;
  var ready = false;

  function paintVial(vial, frame) {
    // Each atlas contains a complete catalogue product. Both playheads use
    // the same frame. Transparent cell margins are trimmed symmetrically.
    var width = vial.sheet.naturalWidth / columns;
    var height = vial.sheet.naturalHeight / (frames / columns);
    var x = (vial.canvas.width - width) / 2;
    var y = (vial.canvas.height - height) / 2;
    vial.context.clearRect(0, 0, vial.canvas.width, vial.canvas.height);
    vial.context.drawImage(vial.sheet, (frame % columns) * width, Math.floor(frame / columns) * height,
      width, height, x, y, width, height);
  }

  function measure() {
    if (!ready || reduced.matches) { return; }
    var heroTop = hero.getBoundingClientRect().top + scrollY;
    var rowTop = start.getBoundingClientRect().top + scrollY;
    var relativeBottom = vial.getBoundingClientRect().bottom - row.getBoundingClientRect().top;
    var headerBottom = header ? header.getBoundingClientRect().bottom : 0;
    var clearance = Math.max(76, Math.min(132, headerBottom + 12));
    var stickyTop = Math.min(rowTop, Math.max(clearance - (relativeBottom - vial.offsetHeight),
      Math.min(clearance, innerHeight - relativeBottom - 24)));
    from = Math.max(0, rowTop - stickyTop);
    span = Math.round(Math.min(560, Math.max(400, innerHeight * .61)));
    hero.style.setProperty('--pep-hero-turn-top', stickyTop + 'px');
    hero.style.setProperty('--pep-hero-turn-space', (from + span - rowTop + heroTop + 140) + 'px');
    hero.style.setProperty('--pep-hero-turn-stop', (from + span - heroTop) + 'px');
    hero.setAttribute('data-pep-hero-turn', '');
    schedule();
  }

  function schedule() {
    if (!request && visible && ready && !document.hidden && !reduced.matches) {
      request = requestAnimationFrame(draw);
    }
  }

  function draw(now) {
    request = 0;
    if (!visible || !ready || document.hidden || reduced.matches) { return; }
    // Finish the turn earlier within the same hero section and scroll stops.
    var progress = Math.max(0, Math.min(1, (scrollY - from) * turnSpeed / span));
    // Scroll sets the angle. Elapsed time limits how fast the approved footage can turn.
    var dt = previous ? Math.min(.08, (now - previous) / 1000) : 1 / 60;
    previous = now;
    var distance = progress - shown;
    var step = dt * turnSpeed * Math.min(1 / turnSeconds, Math.max(.13, Math.abs(distance) * 6));
    shown += Math.sign(distance) * Math.min(Math.abs(distance), step);
    var frame = Math.round(shown * (frames - 1));
    if (frame !== drawn) {
      vials.forEach(function (v) { paintVial(v, frame); });
      drawn = frame;
    }
    hero.setAttribute('data-pep-turntable-ready', '');
    hero.toggleAttribute('data-pep-hero-turn-pending', frame < frames - 1);
    if (Math.abs(progress - shown) > .0001) { schedule(); }
    else { previous = 0; }
  }

  function load() {
    if (reduced.matches) {
      hero.removeAttribute('data-pep-turntable-ready');
      hero.removeAttribute('data-pep-hero-turn');
      hero.removeAttribute('data-pep-hero-turn-pending');
      previous = 0;
      return;
    }
    if (!loading) {
      loading = true;
      Promise.all(vials.map(function (vial) {
        vial.sheet = new Image();
        vial.sheet.src = vial.canvas.getAttribute('data-frame-sheet');
        return vial.sheet.decode();
      })).then(function () { ready = true; measure(); }).catch(function () {
        // Keep both labelled front posters if either atlas is unavailable.
      });
    }
    measure();
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) { schedule(); }
      else { previous = 0; hero.removeAttribute('data-pep-hero-turn-pending'); }
    }).observe(vial);
  }
  if ('ResizeObserver' in window) {
    var observer = new ResizeObserver(measure);
    observer.observe(row);
    observer.observe(vial);
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', measure, { passive: true });
  document.addEventListener('visibilitychange', function () { previous = 0; schedule(); });
  reduced.addEventListener('change', load);
  measure();
  // 29 Nov 2026: the frame sheets wait for the page's own load, so the hero still picture (LCP) comes first
  if (document.readyState === 'complete') { load(); } else { window.addEventListener('load', load, { once: true }); }
})();
