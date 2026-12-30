(function () {
  'use strict';

  var MONTHS = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн'];
  var INCOME = [98, 104, 112, 108, 118, 120];
  var EXPENSE = [83, 78, 72, 69, 77, 74];
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Появление секций
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: .08 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('in'); });
  }

  // График
  var canvas = document.getElementById('chart');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var progress = reduce ? 1 : 0;
  var started = false;
  var W = 0, H = 0;

  function roundRect(x, y, w, h, r) {
    if (h < 0.5) h = 0.5;
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    var padL = 40, padR = 12, padT = 14, padB = 28;
    var cw = W - padL - padR, ch = H - padT - padB;
    var maxV = 130;

    ctx.strokeStyle = 'rgba(255,255,255,.07)';
    ctx.fillStyle = 'rgba(141,151,176,.9)';
    ctx.font = '11px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.lineWidth = 1;
    for (var g = 0; g <= 4; g++) {
      var y = padT + ch - (ch * g / 4);
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
      ctx.fillText(String(Math.round(maxV * g / 4)), 4, y + 4);
    }

    var n = MONTHS.length;
    var step = cw / n;
    var barW = Math.min(26, step / 4.2);
    for (var i = 0; i < n; i++) {
      var cx = padL + step * i + step / 2;
      var hIn = (INCOME[i] / maxV) * ch * progress;
      var hEx = (EXPENSE[i] / maxV) * ch * progress;

      roundRect(cx - barW - 3, padT + ch - hIn, barW, hIn, 4);
      ctx.fillStyle = '#34d399';
      ctx.fill();

      roundRect(cx + 3, padT + ch - hEx, barW, hEx, 4);
      ctx.fillStyle = '#f87171';
      ctx.fill();

      ctx.fillStyle = 'rgba(141,151,176,.9)';
      ctx.textAlign = 'center';
      ctx.fillText(MONTHS[i], cx, H - 8);
      ctx.textAlign = 'left';
    }
  }

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var r = canvas.parentElement.getBoundingClientRect();
    W = Math.max(300, Math.round(r.width));
    H = Math.max(180, Math.round(r.height));
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function animate() {
    if (reduce || started) return;
    started = true;
    var t0 = performance.now();
    var dur = 900;
    function frame(t) {
      var k = Math.min(1, (t - t0) / dur);
      progress = 1 - Math.pow(1 - k, 3);
      draw();
      if (k < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if ('IntersectionObserver' in window && !reduce) {
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animate(); io2.disconnect(); }
      });
    }, { threshold: .25 });
    io2.observe(canvas);
  }

  window.addEventListener('resize', resize);
  resize();
})();
