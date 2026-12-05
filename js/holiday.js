(function () {
  'use strict';
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');

  var hero = document.getElementById('holiday-hero');
  var seal = document.querySelector('[data-envelope-open]');
  if (hero && seal && !still.matches) {
    var heading = document.getElementById('holiday-heading');
    var auto = 0;
    var open = function () {
      if (hero.getAttribute('data-state') !== 'sealed') return;
      window.clearTimeout(auto);
      hero.setAttribute('data-state', 'opening');
      window.setTimeout(function () {
        hero.setAttribute('data-state', 'open');
        if (heading && document.activeElement === seal) heading.focus();
      }, 1600);
    };
    hero.setAttribute('data-state', 'sealed');
    seal.addEventListener('click', open);
    auto = window.setTimeout(open, 6000);
  }

  var canvas = document.querySelector('[data-snow]');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var flakes = [];
    var running = false;
    var frame = 0;
    var visible = true;
    var w = 0;
    var h = 0;

    var size = function () {
      var ratio = window.devicePixelRatio || 1;
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      var want = Math.round(Math.min(160, w / 9));
      while (flakes.length < want) {
        flakes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 1 + Math.random() * 2.6,
          speed: 0.3 + Math.random() * 0.9,
          sway: Math.random() * Math.PI * 2,
          gold: Math.random() < 0.18
        });
      }
      flakes.length = want;
    };

    var draw = function () {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = f.gold ? 'rgba(251, 191, 36, 0.9)' : 'rgba(250, 249, 247, 0.75)';
        ctx.fill();
      }
    };

    var step = function () {
      if (!running) return;
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.sway += 0.01 + f.speed * 0.01;
        f.y += f.speed;
        f.x += Math.sin(f.sway) * 0.5;
        if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
        if (f.x > w + 4) f.x = -4;
        if (f.x < -4) f.x = w + 4;
      }
      draw();
      frame = window.requestAnimationFrame(step);
    };

    var update = function () {
      var go = visible && !document.hidden && !still.matches;
      if (go && !running) { running = true; frame = window.requestAnimationFrame(step); }
      if (!go) { running = false; window.cancelAnimationFrame(frame); draw(); }
    };

    size();
    draw();
    window.addEventListener('resize', function () { size(); draw(); });
    document.addEventListener('visibilitychange', update);
    if (still.addEventListener) still.addEventListener('change', update);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        update();
      }).observe(canvas);
    }
    update();
  }

  var year = document.getElementById('year');
  if (year && 'IntersectionObserver' in window && !still.matches && year.getBoundingClientRect().top >= window.innerHeight) {
    var counters = Array.prototype.slice.call(year.querySelectorAll('[data-count]'));
    var finals = counters.map(function (el) { return el.textContent; });
    year.setAttribute('data-state', 'waiting');
    var seen = new IntersectionObserver(function (entries) {
      if (!entries.some(function (e) { return e.isIntersecting; })) return;
      seen.disconnect();
      year.setAttribute('data-state', 'shown');
      var start = performance.now();
      var tick = function (now) {
        var t = Math.min(1, (now - start) / 1400);
        var eased = 1 - Math.pow(1 - t, 3);
        counters.forEach(function (el, i) {
          var end = Number(el.getAttribute('data-count'));
          var from = end > 1000 ? end - 27 : 0;
          el.textContent = t < 1 ? String(Math.round(from + (end - from) * eased)) : finals[i];
        });
        if (t < 1) window.requestAnimationFrame(tick);
      };
      window.requestAnimationFrame(tick);
    }, { rootMargin: '0px 0px -15% 0px' });
    seen.observe(year);
  }

  var favs = Array.prototype.slice.call(document.querySelectorAll('.fav'));
  favs.forEach(function (fav) {
    var button = fav.querySelector('[data-fav-open]');
    var body = fav.querySelector('.fav-body');
    if (!button || !body) return;
    fav.setAttribute('data-state', 'wrapped');
    button.setAttribute('aria-expanded', 'false');
    button.addEventListener('click', function () {
      if (fav.getAttribute('data-state') !== 'wrapped') return;
      button.setAttribute('aria-expanded', 'true');
      if (still.matches) {
        fav.setAttribute('data-state', 'open');
        body.focus();
        return;
      }
      fav.setAttribute('data-state', 'opening');
      body.focus();
      window.setTimeout(function () { fav.setAttribute('data-state', 'open'); }, 650);
    });
  });
})();
