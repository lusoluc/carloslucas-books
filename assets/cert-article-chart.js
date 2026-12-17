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

  var CL = window.CLCanvas;
  if (!CL) return;
  var C = CL.C;
  var toneColor = CL.toneColor;
  var setupCanvas = CL.setupCanvas;
  var rRect = CL.rRect;

  var maxVal = D.maxVal || 2000;
  var progress = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0;
  var rafId = null;

  function draw(p) {
    var rowH = (canvas.parentElement && canvas.parentElement.clientWidth || 640) < 480 ? 74 : 68;
    var topPad = 42;
    var bottomPad = 24;
    var h = topPad + D.tracks.length * rowH + bottomPad;
    var s = setupCanvas(canvas, 260, h, { setStyleSize: false });
    if (!s) return;
    var ctx = s.ctx, w = s.w;
    rowH = w < 480 ? 74 : 68;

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
