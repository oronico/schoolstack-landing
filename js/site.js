(function () {
  'use strict';
  var menu = document.getElementById('nav-menu');
  if (!menu) return;
  var summary = menu.querySelector('summary');

  menu.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('a')) menu.open = false;
  });
  document.addEventListener('click', function (e) {
    if (menu.open && !menu.contains(e.target)) menu.open = false;
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.open) {
      menu.open = false;
      if (summary) summary.focus();
    }
  });
  if (window.matchMedia) {
    var wide = window.matchMedia('(min-width: 901px)');
    var close = function () { if (wide.matches) menu.open = false; };
    if (wide.addEventListener) wide.addEventListener('change', close);
  }
})();

(function () {
  'use strict';
  function openTarget() {
    var id = location.hash.slice(1);
    var el = id && document.getElementById(id);
    if (!el) return;
    var fold = el.querySelector('details.step-fold');
    if (fold) fold.open = true;
    for (var d = el.closest('details'); d; d = d.parentElement && d.parentElement.closest('details')) {
      if (!d.classList.contains('nav-menu')) d.open = true;
    }
  }
  openTarget();
  window.addEventListener('hashchange', openTarget);
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a && a.getAttribute('href').slice(1) === location.hash.slice(1)) openTarget();
  });
})();

(function () {
  'use strict';
  var buttons = document.querySelectorAll('[data-copy]');
  if (!buttons.length) return;

  var status = document.createElement('p');
  status.className = 'sr-only';
  status.setAttribute('aria-live', 'polite');
  document.body.appendChild(status);

  function fallback(el) {
    var range = document.createRange();
    range.selectNodeContents(el);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    if (!ok) return Promise.reject();
    sel.removeAllRanges();
    return Promise.resolve();
  }

  var statusTimer = 0;
  function announce(msg) {
    clearTimeout(statusTimer);
    status.textContent = '';
    statusTimer = setTimeout(function () {
      status.textContent = msg;
      statusTimer = setTimeout(function () { status.textContent = ''; }, 4000);
    }, 100);
  }

  Array.prototype.forEach.call(buttons, function (btn) {
    var label = btn.textContent;
    var labelTimer = 0;
    function show(text) {
      clearTimeout(labelTimer);
      btn.textContent = text;
      labelTimer = setTimeout(function () { btn.textContent = label; }, 2000);
    }
    btn.addEventListener('click', function () {
      var el = document.getElementById(btn.getAttribute('data-copy'));
      if (!el) return;
      var text = el.textContent;
      var copy = navigator.clipboard && navigator.clipboard.writeText
        ? navigator.clipboard.writeText(text).catch(function () { return fallback(el); })
        : fallback(el);
      copy.then(function () {
        show('Copied');
        announce('Copied to your clipboard.');
      }, function () {
        show('Text selected');
        announce('Copy did not work here. The text is selected: copy it from your keyboard or menu.');
      });
    });
  });
})();

(function () {
  'use strict';
  var toggle = document.querySelector('[data-step-toggle]');
  var folds = document.querySelectorAll('details.step-fold');
  if (!toggle || !folds.length) return;
  function allOpen() {
    return Array.prototype.every.call(folds, function (f) { return f.open; });
  }
  function sync() {
    var open = allOpen();
    toggle.textContent = open ? 'Hide all steps' : 'Show all steps';
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  toggle.addEventListener('click', function () {
    var open = !allOpen();
    Array.prototype.forEach.call(folds, function (f) { f.open = open; });
    sync();
  });
  Array.prototype.forEach.call(folds, function (f) { f.addEventListener('toggle', sync); });
  toggle.hidden = false;
  sync();
})();

(function () {
  'use strict';
  if (!document.body.classList.contains('guide-page')) return;
  var opened = [];
  window.addEventListener('beforeprint', function () {
    opened = Array.prototype.filter.call(document.querySelectorAll('details:not([open])'), function (d) {
      return !d.classList.contains('nav-menu');
    });
    opened.forEach(function (d) { d.open = true; });
  });
  window.addEventListener('afterprint', function () {
    opened.forEach(function (d) { d.open = false; });
    opened = [];
  });
})();

(function () {
  'use strict';
  var grid = document.querySelector('[data-reveal]');
  if (!grid || !('IntersectionObserver' in window)) return;
  if (grid.getBoundingClientRect().top < window.innerHeight) return;
  grid.setAttribute('data-reveal', 'waiting');
  var observer = new IntersectionObserver(function (entries) {
    if (!entries.some(function (e) { return e.isIntersecting; })) return;
    observer.disconnect();
    grid.setAttribute('data-reveal', 'shown');
  }, { rootMargin: '0px 0px -10% 0px' });
  observer.observe(grid);
})();
