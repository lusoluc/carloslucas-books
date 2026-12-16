(function () {
  'use strict';

  var dataEl = document.getElementById('ms-day1-data');
  if (!dataEl) return;

  var D = null;
  try {
    D = JSON.parse(dataEl.textContent || '{}');
  } catch (_) {
    return;
  }

  var C = {
    paper: '#FAF6F0',
    paperDeep: '#F3ECE0',
    card: '#FFFFFF',
    navy: '#1B2A4A',
    navyLight: '#495C82',
    red: '#9B1B20',
    redSoft: '#FBECEE',
    gold: '#9A6B16',
    ink: '#2B2B2B',
    muted: '#5A5A5A',
    border: '#E5DDD0',
    serif: '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif',
    sans: '"Avenir Next", "Segoe UI", -apple-system, BlinkMacSystemFont, Arial, sans-serif'
  };

  function toneColor(tone) {
    if (tone === 'red') return C.red;
    if (tone === 'gold') return C.gold;
    if (tone === 'navyLight') return C.navyLight;
    if (tone === 'muted') return C.muted;
    return C.navy;
  }

  function setupCanvas(id, minW, cssH) {
    var el = document.getElementById(id);
    if (!el) return null;
    var parentW = el.parentElement ? el.parentElement.clientWidth : minW;
    var w = Math.max(minW, parentW || minW);
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    if (el.width !== Math.round(w * dpr) || el.height !== Math.round(cssH * dpr)) {
      el.width = Math.round(w * dpr);
      el.height = Math.round(cssH * dpr);
      el.style.width = w + 'px';
      el.style.height = cssH + 'px';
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

  function draw1A() {
    var s = setupCanvas('c1a', 300, 224);
    if (!s || !D.c1a) return;
    var ctx = s.ctx, w = s.w;
    var c1a = D.c1a;

    var cx = Math.round(Math.min(96, w * 0.27));
    var cy = 112;
    var outerR = Math.min(68, Math.max(54, cx - 18));
    var innerR = Math.round(outerR * 0.62);

    var slices = [
      { pct: 0.48, color: C.navy, label: c1a.slices[0] },
      { pct: 0.26, color: C.gold, label: c1a.slices[1] },
      { pct: 0.26, color: C.border, label: c1a.slices[2] }
    ];

    var ang = -Math.PI / 2;
    slices.forEach(function (sl) {
      var end = ang + sl.pct * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, outerR, ang, end);
      ctx.closePath();
      ctx.fillStyle = sl.color;
      ctx.fill();
      ang = end;
    });

    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.fillStyle = C.card;
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 22px ' + C.serif;
    ctx.fillText(c1a.centerTop || '74 %', cx, cy - 8);
    ctx.fillStyle = C.muted;
    ctx.font = 'bold 12px ' + C.sans;
    ctx.fillText(c1a.centerSub || '', cx, cy + 12, innerR * 1.8);

    var lx = cx + outerR + 18;
    var lw = Math.max(120, w - lx - 12);
    ctx.textAlign = 'left';

    slices.forEach(function (sl, idx) {
      var ly = 44 + idx * 34;
      ctx.fillStyle = sl.color;
      rRect(ctx, lx, ly - 6, 12, 12, 2);
      ctx.fill();
      ctx.fillStyle = idx < 2 ? C.navy : C.muted;
      ctx.font = 'bold 12px ' + C.sans;
      ctx.fillText(sl.label, lx + 18, ly, lw - 18);
    });

    rRect(ctx, lx, 146, lw, 50, 4);
    ctx.fillStyle = C.redSoft;
    ctx.fill();
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = C.red;
    ctx.font = 'bold 12px ' + C.sans;
    ctx.fillText(c1a.calloutTitle || '', lx + 10, 163, lw - 16);
    ctx.fillStyle = C.ink;
    ctx.font = '12px ' + C.sans;
    ctx.fillText(c1a.calloutBody || '', lx + 10, 181, lw - 16);
  }

  function draw1B() {
    var s = setupCanvas('c1b', 300, 224);
    if (!s || !D.c1b) return;
    var ctx = s.ctx, w = s.w;
    var pad = 16;
    var maxBarW = w - pad * 2 - 54;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    D.c1b.forEach(function (r, idx) {
      var y = 26 + idx * 46;
      var col = toneColor(r.tone);
      ctx.fillStyle = C.ink;
      ctx.font = 'bold 12px ' + C.sans;
      ctx.fillText(r.label, pad, y, w - pad * 2);

      var by = y + 12;
      rRect(ctx, pad, by, maxBarW, 14, 3);
      ctx.fillStyle = C.paperDeep;
      ctx.fill();

      var fillW = Math.max(8, Math.round(maxBarW * (r.val / 100)));
      rRect(ctx, pad, by, fillW, 14, 3);
      ctx.fillStyle = col;
      ctx.fill();

      ctx.fillStyle = col;
      ctx.font = 'bold 13px ' + C.serif;
      ctx.fillText(r.fmt, pad + maxBarW + 8, by + 7);
    });
  }

  function draw2A() {
    var s = setupCanvas('c2a', 300, 224);
    if (!s || !D.c2a) return;
    var ctx = s.ctx, w = s.w;
    var labelW = 112;
    var rightPad = 46;
    var barMax = Math.max(80, w - labelW - rightPad - 20);

    ctx.textBaseline = 'middle';

    D.c2a.forEach(function (it, idx) {
      var y = 28 + idx * 32;
      var col = toneColor(it.tone);
      ctx.textAlign = 'left';
      ctx.fillStyle = C.navy;
      ctx.font = 'bold 12px ' + C.sans;
      ctx.fillText(it.dept, 14, y, labelW - 8);

      rRect(ctx, 14 + labelW, y - 7, barMax, 14, 3);
      ctx.fillStyle = C.paperDeep;
      ctx.fill();

      var fw = Math.max(10, Math.round(barMax * (it.val / 32)));
      rRect(ctx, 14 + labelW, y - 7, fw, 14, 3);
      ctx.fillStyle = col;
      ctx.fill();

      ctx.textAlign = 'right';
      ctx.fillStyle = col;
      ctx.font = 'bold 12px ' + C.sans;
      ctx.fillText(it.fmt, w - 14, y);
    });
  }

  function draw2B() {
    var s = setupCanvas('c2b', 300, 224);
    if (!s || !D.c2b) return;
    var ctx = s.ctx, w = s.w;
    var cfg = D.c2b;
    var pts = cfg.pts || [];

    var padL = 20;
    var plotW = w - padL * 2;
    var baseY = 124;
    var topY = 38;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 12px ' + C.sans;
    ctx.fillText(cfg.title || '', padL, 18, plotW);

    ctx.strokeStyle = C.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, baseY);
    ctx.lineTo(w - padL, baseY);
    ctx.stroke();

    var coords = pts.map(function (p, i) {
      var px = padL + 28 + i * ((plotW - 56) / Math.max(1, pts.length - 1));
      var py = baseY - (p.v / 85) * (baseY - topY);
      return { x: px, y: py, yr: p.yr, v: p.v };
    });

    if (coords.length === 3) {
      ctx.beginPath();
      ctx.moveTo(coords[0].x, baseY);
      coords.forEach(function (pt) { ctx.lineTo(pt.x, pt.y); });
      ctx.lineTo(coords[2].x, baseY);
      ctx.closePath();
      ctx.fillStyle = C.redSoft;
      ctx.fill();

      ctx.beginPath();
      coords.forEach(function (pt, i) {
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      coords.forEach(function (pt) {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = C.red;
        ctx.fill();
        ctx.textAlign = 'center';
        ctx.fillStyle = C.red;
        ctx.font = 'bold 13px ' + C.serif;
        ctx.fillText(String(pt.v), pt.x, pt.y - 14);
        ctx.fillStyle = C.muted;
        ctx.font = '12px ' + C.sans;
        ctx.fillText(pt.yr, pt.x, baseY + 14);
      });
    }

    var kpis = cfg.kpis || [];
    var cw = (w - 38) / 2;
    kpis.forEach(function (k, i) {
      var kx = 14 + i * (cw + 10);
      rRect(ctx, kx, 154, cw, 54, 4);
      ctx.fillStyle = C.paper;
      ctx.fill();
      ctx.strokeStyle = C.border;
      ctx.stroke();
      ctx.textAlign = 'left';
      ctx.fillStyle = toneColor(k.tone);
      ctx.font = 'bold 13px ' + C.serif;
      ctx.fillText(k.val, kx + 8, 174, cw - 16);
      ctx.fillStyle = C.muted;
      ctx.font = '12px ' + C.sans;
      ctx.fillText(k.sub, kx + 8, 193, cw - 16);
    });
  }

  function draw3() {
    var s = setupCanvas('c3', 540, 232);
    if (!s || !D.c3) return;
    var ctx = s.ctx, w = s.w;
    var labelW = 200;
    var rightW = 200;
    var barMax = Math.max(115, w - labelW - rightW - 28);
    ctx.textBaseline = 'middle';

    D.c3.forEach(function (c, idx) {
      var y = 26 + idx * 34;
      var col = toneColor(c.tone);
      ctx.textAlign = 'left';
      ctx.fillStyle = C.navy;
      ctx.font = 'bold 12px ' + C.sans;
      ctx.fillText(c.name, 14, y, labelW - 10);

      var bx = 14 + labelW;
      rRect(ctx, bx, y - 8, barMax, 16, 3);
      ctx.fillStyle = C.paperDeep;
      ctx.fill();

      var fw = Math.max(8, Math.round(barMax * (c.val / 2.15)));
      rRect(ctx, bx, y - 8, fw, 16, 3);
      ctx.fillStyle = col;
      ctx.fill();

      ctx.fillStyle = idx === 1 ? C.red : C.ink;
      ctx.font = (idx === 1 ? 'bold ' : '') + '12px ' + C.sans;
      ctx.fillText(c.txt, bx + barMax + 10, y, rightW - 10);
    });
  }

  function draw4A() {
    var s = setupCanvas('c4a', 600, 310);
    if (!s || !D.c4a) return;
    var ctx = s.ctx, w = s.w;
    var cfg = D.c4a;
    var regions = cfg.regions || [];

    var labelW = 192;
    var rightW = 104;
    var axisX0 = 14 + labelW;
    var axisW = Math.max(180, w - axisX0 - rightW - 14);
    var maxMio = 25;

    function mx(val) {
      return axisX0 + Math.round((val / maxMio) * axisW);
    }

    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.beginPath();
    ctx.arc(axisX0 + 6, 16, 5, 0, Math.PI * 2);
    ctx.fillStyle = C.navy;
    ctx.fill();
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 12px ' + C.sans;
    ctx.fillText(cfg.legBase || '2025', axisX0 + 16, 16);

    rRect(ctx, axisX0 + 128, 11, 22, 10, 5);
    ctx.fillStyle = C.red;
    ctx.fill();
    ctx.fillStyle = C.red;
    ctx.fillText(cfg.legRange || '2035', axisX0 + 156, 16, w - axisX0 - 166);

    [0, 5, 10, 15, 20, 25].forEach(function (tick) {
      var gx = mx(tick);
      ctx.strokeStyle = C.border;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(gx, 34);
      ctx.lineTo(gx, 282);
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = C.muted;
      ctx.font = '12px ' + C.sans;
      ctx.fillText(tick + ' ' + (cfg.unit || 'M'), gx, 296);
    });

    regions.forEach(function (rg, idx) {
      var y = 49 + idx * 30;
      ctx.textAlign = 'left';
      ctx.fillStyle = C.navy;
      ctx.font = 'bold 12px ' + C.sans;
      ctx.fillText(rg.name, 14, y, labelW - 10);

      var x0 = mx(rg.base);
      var x1 = mx(rg.low);
      var x2 = mx(rg.high);

      ctx.strokeStyle = C.navyLight;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(x1, y);
      ctx.stroke();

      rRect(ctx, x1, y - 5, Math.max(8, x2 - x1), 10, 5);
      ctx.fillStyle = C.red;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(x0, y, 5, 0, Math.PI * 2);
      ctx.fillStyle = C.navy;
      ctx.fill();

      ctx.textAlign = 'right';
      ctx.fillStyle = rg.hot ? C.red : C.navy;
      ctx.font = 'bold 12px ' + C.sans;
      ctx.fillText(rg.g, w - 14, y);
    });
  }

  var MARKETS = D.markets || {};
  var currentMarket = Object.keys(MARKETS)[0] || 'dach';

  function draw4B() {
    var s = setupCanvas('c4b', 540, 186);
    if (!s || !MARKETS[currentMarket]) return;
    var ctx = s.ctx, w = s.w;
    var m = MARKETS[currentMarket];

    var labelW = 195;
    var rightW = 190;
    var barMax = Math.max(115, w - labelW - rightW - 28);
    ctx.textBaseline = 'middle';

    (m.bars || []).forEach(function (b, idx) {
      var y = 30 + idx * 42;
      ctx.textAlign = 'left';
      ctx.fillStyle = C.navy;
      ctx.font = 'bold 12px ' + C.sans;
      ctx.fillText(b.name, 14, y, labelW - 10);

      var bx = 14 + labelW;
      rRect(ctx, bx, y - 9, barMax, 18, 3);
      ctx.fillStyle = C.paperDeep;
      ctx.fill();

      var fw = Math.max(12, Math.round(barMax * (b.score / 100)));
      rRect(ctx, bx, y - 9, fw, 18, 3);
      ctx.fillStyle = toneColor(b.tone);
      ctx.fill();

      ctx.fillStyle = C.muted;
      ctx.font = '12px ' + C.sans;
      ctx.fillText(b.sub, bx + barMax + 10, y, rightW - 10);
    });
  }

  function applyMarket(key) {
    if (!MARKETS[key]) return;
    currentMarket = key;
    var m = MARKETS[key];
    var badgeEl = document.getElementById('mkt-badge');
    if (badgeEl) badgeEl.textContent = m.badge;
    for (var i = 0; i < 3; i++) {
      var vEl = document.getElementById('k' + (i + 1) + '-val');
      var sEl = document.getElementById('k' + (i + 1) + '-sub');
      if (vEl && m.kpis && m.kpis[i]) vEl.textContent = m.kpis[i][0];
      if (sEl && m.kpis && m.kpis[i]) sEl.textContent = m.kpis[i][1];
    }
    document.querySelectorAll('[data-mkt]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-mkt') === key ? 'true' : 'false');
    });
    draw4B();
  }

  var kiMode = 'flood';
  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var kiPaused = prefersReduced;
  var kiLastTs = 0;
  var kiRaf = null;
  var kiParticles = [];
  for (var i = 0; i < 22; i++) {
    kiParticles.push({
      t: (i * 0.047) % 1,
      lane: i % 3,
      speed: 0.17 + (i % 4) * 0.025
    });
  }

  function draw5(ts) {
    var dt = kiLastTs ? Math.min(0.05, (ts - kiLastTs) / 1000) : 0.016;
    kiLastTs = ts;

    if (!kiPaused) {
      kiParticles.forEach(function (p) {
        var mult = 1;
        if (kiMode === 'flood') {
          if (p.t < 0.34) mult = 1.65;
          else if (p.t >= 0.34 && p.t < 0.68) mult = 0.24;
          else mult = 0.7;
        } else {
          mult = (p.lane === 2 && p.t > 0.42) ? 1.25 : 0.92;
        }
        p.t = (p.t + p.speed * mult * dt) % 1;
      });
    }

    var s = setupCanvas('c5', 640, 228);
    if (!s || !D.c5) return;
    var ctx = s.ctx, w = s.w;
    var f = D.c5;

    var nW = Math.round(w * 0.22);
    var x1 = 16;
    var x2 = Math.round(w * 0.39);
    var x3 = w - nW - 16;

    [82, 114, 146].forEach(function (ly, lIdx) {
      ctx.beginPath();
      ctx.moveTo(x1 + nW, ly);
      ctx.bezierCurveTo(x1 + nW + 30, ly, x2 - 30, 114, x2, 114);
      ctx.strokeStyle = kiMode === 'flood' ? 'rgba(155, 27, 32, 0.22)' : 'rgba(27, 42, 74, 0.22)';
      ctx.lineWidth = kiMode === 'flood' ? 3 : 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x2 + nW, 114);
      ctx.bezierCurveTo(x2 + nW + 30, 114, x3 - 30, ly, x3, ly);
      ctx.strokeStyle = (kiMode === 'flood' && lIdx === 1) ? 'rgba(155, 27, 32, 0.32)' : 'rgba(27, 42, 74, 0.22)';
      ctx.lineWidth = kiMode === 'flood' ? 1.5 : 2.5;
      ctx.stroke();
    });

    kiParticles.forEach(function (p) {
      var laneY = p.lane === 0 ? 82 : (p.lane === 1 ? 114 : 146);
      if (kiMode === 'gate' && p.lane === 2 && p.t > 0.38) {
        var ft = (p.t - 0.38) / 0.25;
        if (ft <= 1) {
          ctx.beginPath();
          ctx.arc(x2 + nW * 0.5, 152 + ft * 44, 3, 0, Math.PI * 2);
          ctx.fillStyle = C.muted;
          ctx.fill();
        }
        return;
      }

      var px, py;
      if (p.t < 0.38) {
        var u = p.t / 0.38;
        px = (x1 + nW) + u * (x2 - (x1 + nW));
        py = laneY + (114 - laneY) * u;
      } else if (p.t < 0.62) {
        var m = (p.t - 0.38) / 0.24;
        px = x2 + m * nW;
        py = 114 + Math.sin(m * Math.PI * 2 + p.lane) * (kiMode === 'flood' ? 12 : 4);
      } else {
        var r = (p.t - 0.62) / 0.38;
        px = (x2 + nW) + r * (x3 - (x2 + nW));
        py = 114 + (laneY - 114) * r;
      }

      ctx.beginPath();
      ctx.arc(px, py, kiMode === 'flood' ? 3.8 : 3.4, 0, Math.PI * 2);
      ctx.fillStyle = kiMode === 'flood' ? C.red : (p.lane === 0 ? C.navy : C.gold);
      ctx.fill();
    });

    rRect(ctx, x1, 60, nW, 108, 5);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = C.gold;
    ctx.font = 'bold 12px ' + C.sans;
    ctx.fillText(f.srcTag, x1 + 10, 78, nW - 20);
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 13px ' + C.serif;
    ctx.fillText(f.srcTitle, x1 + 10, 102, nW - 20);
    ctx.fillStyle = C.muted;
    ctx.font = '12px ' + C.sans;
    ctx.fillText(kiMode === 'flood' ? f.srcFlood1 : f.srcGate1, x1 + 10, 126, nW - 20);
    ctx.fillText(kiMode === 'flood' ? f.srcFlood2 : f.srcGate2, x1 + 10, 146, nW - 20);

    var midIsFlood = kiMode === 'flood';
    rRect(ctx, x2, 56, nW, 116, 5);
    ctx.fillStyle = midIsFlood ? C.redSoft : C.navy;
    ctx.fill();
    ctx.strokeStyle = midIsFlood ? C.red : C.navy;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = midIsFlood ? C.red : '#F2C97D';
    ctx.font = 'bold 12px ' + C.sans;
    ctx.fillText(midIsFlood ? f.floodTag : f.gateTag, x2 + 10, 76, nW - 20);
    ctx.fillStyle = midIsFlood ? C.red : '#FFFFFF';
    ctx.font = 'bold 13px ' + C.serif;
    ctx.fillText(midIsFlood ? f.floodTitle : f.gateTitle, x2 + 10, 100, nW - 20);
    ctx.fillStyle = midIsFlood ? C.ink : '#E5EBF5';
    ctx.font = '12px ' + C.sans;
    ctx.fillText(midIsFlood ? f.flood1 : f.gate1, x2 + 10, 125, nW - 20);
    ctx.fillText(midIsFlood ? f.flood2 : f.gate2, x2 + 10, 145, nW - 20);

    ctx.textAlign = 'center';
    ctx.fillStyle = midIsFlood ? C.red : C.muted;
    ctx.font = 'bold 12px ' + C.sans;
    ctx.fillText(midIsFlood ? f.floodFoot : f.gateFoot, x2 + nW / 2, 204, nW + 80);

    rRect(ctx, x3, 60, nW, 108, 5);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.strokeStyle = midIsFlood ? C.border : C.navy;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = midIsFlood ? C.muted : C.navy;
    ctx.font = 'bold 12px ' + C.sans;
    ctx.fillText(f.outTag, x3 + 10, 78, nW - 20);
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 13px ' + C.serif;
    ctx.fillText(midIsFlood ? f.outFloodTitle : f.outGateTitle, x3 + 10, 102, nW - 20);
    ctx.fillStyle = C.muted;
    ctx.font = '12px ' + C.sans;
    ctx.fillText(midIsFlood ? f.outFlood1 : f.outGate1, x3 + 10, 126, nW - 20);
    ctx.fillText(midIsFlood ? f.outFlood2 : f.outGate2, x3 + 10, 146, nW - 20);
  }

  function redrawStatic() {
    draw1A();
    draw1B();
    draw2A();
    draw2B();
    draw3();
    draw4A();
    draw4B();
    draw5(performance.now());
  }

  function loop(ts) {
    draw5(ts);
    if (!kiPaused) {
      kiRaf = window.requestAnimationFrame(loop);
    } else {
      kiRaf = null;
    }
  }

  function restartKi() {
    if (kiRaf) window.cancelAnimationFrame(kiRaf);
    kiLastTs = 0;
    if (kiPaused) draw5(performance.now());
    else kiRaf = window.requestAnimationFrame(loop);
  }

  document.querySelectorAll('[data-mkt]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyMarket(btn.getAttribute('data-mkt'));
    });
  });

  var floodBtn = document.getElementById('ki-flood-btn');
  var gateBtn = document.getElementById('ki-gate-btn');
  var pauseBtn = document.getElementById('ki-pause-btn');

  if (floodBtn && gateBtn) {
    floodBtn.addEventListener('click', function () {
      kiMode = 'flood';
      floodBtn.setAttribute('aria-pressed', 'true');
      gateBtn.setAttribute('aria-pressed', 'false');
      draw5(performance.now());
    });

    gateBtn.addEventListener('click', function () {
      kiMode = 'gate';
      floodBtn.setAttribute('aria-pressed', 'false');
      gateBtn.setAttribute('aria-pressed', 'true');
      draw5(performance.now());
    });
  }

  if (pauseBtn) {
    pauseBtn.addEventListener('click', function () {
      kiPaused = !kiPaused;
      pauseBtn.textContent = kiPaused ? (D.startLabel || 'Start') : (D.pauseLabel || 'Pause');
      pauseBtn.setAttribute('aria-pressed', kiPaused ? 'true' : 'false');
      restartKi();
    });

    if (kiPaused) {
      pauseBtn.textContent = D.startLabel || 'Start';
      pauseBtn.setAttribute('aria-pressed', 'true');
    }
  }

  var shareTrigger = document.querySelector('.ms-share-trigger');
  if (shareTrigger) {
    var shareMenuId = shareTrigger.getAttribute('aria-controls');
    var shareMenu = shareMenuId ? document.getElementById(shareMenuId) : null;
    if (shareMenu) {
      shareTrigger.addEventListener('click', function () {
        var open = shareTrigger.getAttribute('aria-expanded') === 'true';
        shareTrigger.setAttribute('aria-expanded', open ? 'false' : 'true');
        shareMenu.hidden = open;
      });
      document.addEventListener('click', function (ev) {
        if (!shareMenu.hidden && !ev.target.closest('.ms-share-bar')) {
          shareMenu.hidden = true;
          shareTrigger.setAttribute('aria-expanded', 'false');
        }
      });
      document.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape' && !shareMenu.hidden) {
          shareMenu.hidden = true;
          shareTrigger.setAttribute('aria-expanded', 'false');
          shareTrigger.focus();
        }
      });
    }
  }

  document.querySelectorAll('.ms-share-copy-link').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var url = btn.getAttribute('data-url') || window.location.href;
      var origLabel = btn.getAttribute('data-label') || 'Link';
      function markDone() {
        btn.textContent = D.copiedLabel || 'Copied \u2713';
        btn.classList.add('is-copied');
        window.setTimeout(function () {
          btn.textContent = origLabel;
          btn.classList.remove('is-copied');
        }, 1800);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(markDone).catch(markDone);
      } else {
        var ta = document.createElement('textarea');
        ta.value = url;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (_) {}
        document.body.removeChild(ta);
        markDone();
      }
    });
  });

  var sheet = document.querySelector('.doc-sheet');
  if (window.ResizeObserver && sheet) {
    new ResizeObserver(redrawStatic).observe(sheet);
  } else {
    window.addEventListener('resize', redrawStatic);
  }

  applyMarket(currentMarket);
  redrawStatic();
  restartKi();
})();
