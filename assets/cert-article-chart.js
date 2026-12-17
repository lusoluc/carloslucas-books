/* ==========================================================================
   Scrum Certification 4-Year Total Cost Canvas Chart (carloslucas.de)
   Zero SVG, zero cookies, responsive DPR canvas, data-driven via JSON script.
   ========================================================================== */
(function () {
  'use strict';

  var dataEl = document.getElementById('cd-article-chart-data');
  if (!dataEl) return;

  var D = null;
  try {
    D = JSON.parse(dataEl.textContent || '{}');
  } catch (_) {
    return;
  }

  var canvas = document.getElementById('cd-cost-canvas');
  if (!canvas || !Array.isArray(D.tracks) || !D.tracks.length) return;

  var C = {
    paper: '#FAF6F0',
    paperDeep: '#F3ECE0',
    card: '#FFFFFF',
    navy: '#1B2A4A',
    navyLight: '#495C82',
    red: '#9B1B20',
    gold: '#9A6B16',
    green: '#1E5F3E',
    ink: '#2B2B2B',
    muted: '#5A5A5A',
    border: '#E5DDD0',
    serif: '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif',
    sans: '"Avenir Next", "Segoe UI", -apple-system, BlinkMacSystemFont, Arial, sans-serif'
  };

  function toneColor(tone) {
    if (tone === 'red') return C.red;
    if (tone === 'gold') return C.gold;
    if (tone === 'green') return C.green;
    if (tone === 'navyLight') return C.navyLight;
    return C.navy;
  }

  function rRect(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  var maxVal = D.maxVal || 2000;
  var progress = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0;
  var rafId = null;

  function draw(p) {
    var parentW = canvas.parentElement ? canvas.parentElement.clientWidth : 640;
    var w = Math.max(260, parentW || 640);
    var rowH = w < 480 ? 74 : 68;
    var topPad = 42;
    var bottomPad = 24;
    var h = topPad + D.tracks.length * rowH + bottomPad;
    var dpr = Math.min(2, window.devicePixelRatio || 1);

    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = C.card;
    ctx.fillRect(0, 0, w, h);

    var pad = w < 420 ? 12 : 18;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    // Header inside canvas
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 14px ' + C.serif;
    ctx.fillText(D.title || '', pad, 16, w - pad * 2);

    ctx.fillStyle = C.muted;
    ctx.font = '11px ' + C.sans;
    ctx.fillText(D.subtitle || '', pad, 32, w - pad * 2);

    var barMaxW = w - pad * 2 - (w < 460 ? 78 : 108);
    var eased = 1 - Math.pow(1 - p, 3);

    D.tracks.forEach(function (tr, i) {
      var y = topPad + i * rowH + 10;
      var col = toneColor(tr.tone);

      ctx.fillStyle = C.ink;
      ctx.font = 'bold 12px ' + C.sans;
      ctx.fillText(tr.label || '', pad, y, w - pad * 2);

      var barY = y + 12;
      rRect(ctx, pad, barY, barMaxW, 15, 4);
      ctx.fillStyle = C.paperDeep;
      ctx.fill();

      var totalPct = Math.min(1, (tr.total || 0) / maxVal);
      var initPct = Math.min(totalPct, (tr.initial || 0) / maxVal);

      if (totalPct > 0) {
        var fullW = Math.max(12, Math.round(barMaxW * totalPct * eased));
        var initW = tr.initial > 0 ? Math.max(8, Math.round(barMaxW * initPct * eased)) : 0;

        rRect(ctx, pad, barY, fullW, 15, 4);
        ctx.fillStyle = col;
        ctx.fill();

        if (initW > 0 && fullW > initW + 4) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
          ctx.fillRect(pad + initW, barY + 1, fullW - initW - 2, 13);
        }
      } else {
        rRect(ctx, pad, barY, Math.max(8, Math.round(10 * eased)), 15, 4);
        ctx.fillStyle = col;
        ctx.fill();
      }

      ctx.fillStyle = col;
      ctx.font = 'bold 13px ' + C.serif;
      ctx.fillText(tr.totalLabel || '', pad + barMaxW + 8, barY + 7.5, 96);

      ctx.fillStyle = C.muted;
      ctx.font = '11px ' + C.sans;
      ctx.fillText(tr.detail || '', pad, barY + 27, w - pad * 2);
    });

    // Legend footer
    if (D.legend) {
      ctx.fillStyle = C.muted;
      ctx.font = '11px ' + C.sans;
      ctx.fillText(D.legend, pad, h - 10, w - pad * 2);
    }
  }

  function animate() {
    progress = Math.min(1, progress + 0.045);
    draw(progress);
    if (progress < 1) {
      rafId = window.requestAnimationFrame(animate);
    }
  }

  draw(progress);
  if (progress < 1) {
    rafId = window.requestAnimationFrame(animate);
  }

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      draw(progress);
    }, 120);
  });
})();
