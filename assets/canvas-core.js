/* ==========================================================================
   Shared Canvas Chart Core Helpers (carloslucas.de)
   Provides palette tokens, tone mapping, DPR-scaled canvas init, and rounded
   rectangles across all Methods Series and Certification Cost Canvas charts.
   ========================================================================== */
(function (global) {
  'use strict';

  var C = {
    paper: '#FAF6F0',
    paperDeep: '#F3ECE0',
    card: '#FFFFFF',
    white: '#FFFFFF',
    navy: '#1B2A4A',
    navyLight: '#495C82',
    navySoft: '#EDF1F8',
    red: '#9B1B20',
    redSoft: '#FBECEE',
    gold: '#9A6B16',
    goldBg: '#FDF6E7',
    green: '#1E5F3E',
    ink: '#2B2B2B',
    text: '#2B2B2B',
    muted: '#5A5A5A',
    mutedBar: '#9A9285',
    border: '#E5DDD0',
    serif: '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif',
    sans: '"Avenir Next", "Segoe UI", -apple-system, BlinkMacSystemFont, Arial, sans-serif'
  };

  function toneColor(tone) {
    if (tone === 'red') return C.red;
    if (tone === 'gold') return C.gold;
    if (tone === 'green') return C.green;
    if (tone === 'navyLight') return C.navyLight;
    if (tone === 'muted') return C.muted;
    return C.navy;
  }

  function setupCanvas(idOrEl, minW, cssH, opts) {
    var el = typeof idOrEl === 'string' ? document.getElementById(idOrEl) : idOrEl;
    if (!el) return null;
    var parentW = el.parentElement ? el.parentElement.clientWidth : minW;
    var w = Math.max(minW, parentW || minW);
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    if (el.width !== Math.round(w * dpr) || el.height !== Math.round(cssH * dpr)) {
      el.width = Math.round(w * dpr);
      el.height = Math.round(cssH * dpr);
      if (!opts || opts.setStyleSize !== false) {
        el.style.width = w + 'px';
        el.style.height = cssH + 'px';
      }
    }
    var ctx = el.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, cssH);
    ctx.fillStyle = C.card;
    ctx.fillRect(0, 0, w, cssH);
    return { ctx: ctx, w: w, h: cssH };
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

  global.CLCanvas = {
    C: C,
    toneColor: toneColor,
    setupCanvas: setupCanvas,
    rRect: rRect
  };
})(window);
