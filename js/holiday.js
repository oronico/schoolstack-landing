(function () {
  'use strict';
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');

  var BARS = ['#38BDF8', '#34D399', '#FBBF24'];
  var burst = (function () {
    var layer = document.querySelector('[data-confetti]');
    if (!layer || !layer.getContext) return function () {};
    var g = layer.getContext('2d');
    var bits = [];
    var live = false;
    var fit = function () {
      var ratio = window.devicePixelRatio || 1;
      layer.width = Math.round(layer.clientWidth * ratio);
      layer.height = Math.round(layer.clientHeight * ratio);
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    var pill = function (w, h) {
      var r = h / 2;
      g.beginPath();
      g.moveTo(-w / 2 + r, -r);
      g.lineTo(w / 2 - r, -r);
      g.arc(w / 2 - r, 0, r, -Math.PI / 2, Math.PI / 2);
      g.lineTo(-w / 2 + r, r);
      g.arc(-w / 2 + r, 0, r, Math.PI / 2, Math.PI * 1.5);
      g.fill();
    };
    var tick = function () {
      g.clearRect(0, 0, layer.clientWidth, layer.clientHeight);
      bits = bits.filter(function (b) { return b.life > 0; });
      bits.forEach(function (b) {
        b.vy += 0.25;
        b.vx *= 0.99;
        b.x += b.vx;
        b.y += b.vy;
        b.spin += b.turn;
        b.life -= 1;
        g.save();
        g.globalAlpha = Math.min(1, b.life / 30);
        g.translate(b.x, b.y);
        g.rotate(b.spin);
        g.fillStyle = b.color;
        pill(b.w, b.h);
        g.restore();
      });
      if (bits.length) window.requestAnimationFrame(tick);
      else live = false;
    };
    window.addEventListener('resize', fit);
    return function (x, y, count) {
      if (still.matches) return;
      fit();
      for (var i = 0; i < count; i++) {
        var angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1;
        var speed = 6 + Math.random() * 9;
        var w = 10 + Math.random() * 12;
        bits.push({
          x: x, y: y,
          vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          w: w, h: Math.max(4, w / 3.2),
          spin: Math.random() * Math.PI, turn: (Math.random() - 0.5) * 0.3,
          color: BARS[i % 3], life: 90 + Math.random() * 50
        });
      }
      if (!live) { live = true; window.requestAnimationFrame(tick); }
    };
  })();
  var burstFrom = function (el, count) {
    if (!el) return;
    var r = el.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 3, count);
  };

  var hero = document.getElementById('holiday-hero');
  var seal = document.querySelector('[data-envelope-open]');
  if (hero && seal && !still.matches) {
    var heading = document.getElementById('holiday-heading');
    var auto = 0;
    var open = function () {
      if (hero.getAttribute('data-state') !== 'sealed') return;
      window.clearTimeout(auto);
      hero.setAttribute('data-state', 'opening');
      var envelope = hero.querySelector('.envelope');
      window.setTimeout(function () { burstFrom(envelope, 110); }, 650);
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
          gold: Math.random() < 0.18,
          mark: Math.random() < 0.07
        });
      }
      flakes.length = want;
    };

    var draw = function () {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        if (f.mark) {
          for (var k = 0; k < 3; k++) {
            ctx.fillStyle = BARS[k];
            ctx.beginPath();
            var bw = (f.r + 2) * (3 + k * 0.8);
            var bh = (f.r + 2) * 1.1;
            var by = f.y + k * bh * 1.35;
            ctx.arc(f.x + bh / 2, by + bh / 2, bh / 2, Math.PI / 2, Math.PI * 1.5);
            ctx.arc(f.x + bw - bh / 2, by + bh / 2, bh / 2, -Math.PI / 2, Math.PI / 2);
            ctx.fill();
          }
          continue;
        }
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
      burstFrom(fav, 60);
      body.focus();
      window.setTimeout(function () { fav.setAttribute('data-state', 'open'); }, 650);
    });
  });

  var sign = document.querySelector('.holiday-sign');
  if (sign && 'IntersectionObserver' in window) {
    var cheer = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      cheer.disconnect();
      burstFrom(sign, 90);
    }, { threshold: 1 });
    cheer.observe(sign);
  }
})();
