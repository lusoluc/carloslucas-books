(function () {
  'use strict';

  var dataEl = document.getElementById('ms-day5-data');
  if (!dataEl) return;

  var D = null;
  try {
    D = JSON.parse(dataEl.textContent || '{}');
  } catch (_) {
    return;
  }

  var CL = window.CLCanvas;
  if (!CL) return;
  var C = CL.C;
  var toneColor = CL.toneColor;
  var setupCanvas = CL.setupCanvas;
  var rRect = CL.rRect;

  var prefersReduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function drawArrow(ctx, x1, y1, x2, y2, col) {
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    var ang = Math.atan2(y2 - y1, x2 - x1);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 6 * Math.cos(ang - 0.5), y2 - 6 * Math.sin(ang - 0.5));
    ctx.lineTo(x2 - 6 * Math.cos(ang + 0.5), y2 - 6 * Math.sin(ang + 0.5));
    ctx.closePath();
    ctx.fill();
  }

  function draw1A() {
    var s = setupCanvas('c5_1a', 240, 236);
    if (!s || !D.c5_1a) return;
    var ctx = s.ctx, w = s.w;
    var pad = w < 320 ? 12 : 16;
    var maxBarW = w - pad * 2 - 52;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    D.c5_1a.forEach(function (r, idx) {
      var y = 20 + idx * 53;
      var col = toneColor(r.tone);

      ctx.fillStyle = C.ink;
      ctx.font = 'bold 12px ' + C.sans;
      ctx.fillText(r.label, pad, y, w - pad * 2);

      var by = y + 11;
      rRect(ctx, pad, by, maxBarW, 13, 3);
      ctx.fillStyle = C.paperDeep;
      ctx.fill();

      var fw = Math.max(10, Math.round(maxBarW * (r.val / 100)));
      rRect(ctx, pad, by, fw, 13, 3);
      ctx.fillStyle = col;
      ctx.fill();

      ctx.fillStyle = col;
      ctx.font = 'bold 12.5px ' + C.serif;
      ctx.fillText(r.fmt, pad + maxBarW + 6, by + 6.5, 46);

      ctx.fillStyle = C.muted;
      ctx.font = '11px ' + C.sans;
      ctx.fillText(r.src || '', pad, by + 23, w - pad * 2);
    });
  }

  function draw1B() {
    var s = setupCanvas('c5_1b', 240, 236);
    if (!s || !D.c5_1b) return;
    var ctx = s.ctx, w = s.w;
    var cfg = D.c5_1b;
    var pad = w < 320 ? 10 : 14;
    var trackW = w - pad * 2;

    // Centered Hexagon in top region (y: 12..166)
    var cx = w / 2;
    var cy = 88;
    var rx = Math.min(54, Math.round(trackW * 0.21));
    var ry = 46;

    // Vertices: Top, TopRight, BotRight, Bot, BotLeft, TopLeft
    var pts = [
      { x: cx, y: cy - ry, col: C.navy, lbl: cfg.timeLbl || 'Time', tag: cfg.fixTag || 'FIX', align: 'center', dx: 0, dy: -22 },
      { x: cx + rx, y: cy - ry * 0.5, col: C.green, lbl: cfg.scopeLbl || 'Scope', tag: cfg.flexTag || 'FLEX', align: 'left', dx: 10, dy: -5 },
      { x: cx + rx, y: cy + ry * 0.5, col: C.navyLight, lbl: cfg.riskLbl || 'Risk', tag: cfg.tolTag || 'TOL', align: 'left', dx: 10, dy: 5 },
      { x: cx, y: cy + ry, col: C.red, lbl: cfg.costLbl || 'Cost', tag: cfg.fixTag || 'FIX', align: 'center', dx: 0, dy: 20 },
      { x: cx - rx, y: cy + ry * 0.5, col: C.navyLight, lbl: cfg.benLbl || 'Benefits', tag: cfg.tolTag || 'TOL', align: 'right', dx: -10, dy: 5 },
      { x: cx - rx, y: cy - ry * 0.5, col: C.gold, lbl: cfg.qualLbl || 'Quality', tag: cfg.protTag || 'MIN', align: 'right', dx: -10, dy: -5 }
    ];

    // Hexagon fill & stroke
    ctx.beginPath();
    pts.forEach(function (pt, i) {
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.closePath();
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.strokeStyle = C.border;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Inner subtle center label
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 10.5px ' + C.serif;
    ctx.fillText(cfg.centerTop || 'PRINCE2', cx, cy - 7, rx * 1.5);
    ctx.fillStyle = C.gold;
    ctx.font = 'bold 10px ' + C.sans;
    ctx.fillText(cfg.centerBot || 'AGILE', cx, cy + 7, rx * 1.5);

    // Draw nodes & outer labels
    pts.forEach(function (pt) {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = pt.col;
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      var lx = pt.x + pt.dx;
      var ly = pt.y + pt.dy;
      var maxLblW = pt.align === 'center' ? 120 : Math.max(46, (pt.align === 'left' ? (w - pad - lx) : (lx - pad)));

      ctx.textAlign = pt.align;
      ctx.fillStyle = C.ink;
      ctx.font = 'bold 10.5px ' + C.sans;
      ctx.fillText(pt.lbl, lx, ly - 5, maxLblW);
      ctx.fillStyle = pt.col;
      ctx.font = 'bold 9.5px ' + C.sans;
      ctx.fillText(pt.tag, lx, ly + 7, maxLblW);
    });

    // Bottom red callout box
    rRect(ctx, pad, 174, trackW, 50, 4);
    ctx.fillStyle = C.redSoft;
    ctx.fill();
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = C.red;
    ctx.font = 'bold 11.5px ' + C.sans;
    ctx.fillText(cfg.calloutTitle || '', pad + 10, 191, trackW - 20);
    ctx.fillStyle = C.ink;
    ctx.font = '11px ' + C.sans;
    ctx.fillText(cfg.calloutBody || '', pad + 10, 209, trackW - 20);
  }

  // Interactive Canvas 2: Agilometer (6 Sliders, NEVER averaged)
  var currentSimMode = 'balanced';

  function applySimMode(modeKey) {
    if (!D.simModes || !D.simModes[modeKey]) return;
    currentSimMode = String(modeKey);
    document.querySelectorAll('[data-p2-mode]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-p2-mode') === currentSimMode ? 'true' : 'false');
    });
    var info = D.simModes[currentSimMode];
    if (info && info.kpis) {
      info.kpis.forEach(function (pair, idx) {
        var vEl = document.getElementById('p2-k' + (idx + 1) + '-val');
        var sEl = document.getElementById('p2-k' + (idx + 1) + '-sub');
        if (vEl) vEl.textContent = pair[0];
        if (sEl) sEl.textContent = pair[1];
      });
    }
    draw2();
  }

  function sliderColor(v) {
    if (v <= 2) return C.red;
    if (v === 3) return C.gold;
    return C.green;
  }

  function draw2() {
    var s = setupCanvas('c5_2', 540, 260);
    if (!s || !D.c5_2 || !D.simModes) return;
    var ctx = s.ctx, w = s.w;
    var cfg = D.c5_2;
    var modeData = D.simModes[currentSimMode] || D.simModes.balanced;

    // Top banner bar
    rRect(ctx, 14, 12, w - 28, 34, 4);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.strokeStyle = C.border;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 12.5px ' + C.serif;
    ctx.fillText(cfg.topTitle || '', 26, 29, Math.round(w * 0.56));

    ctx.textAlign = 'right';
    ctx.fillStyle = modeData.isAlert ? C.red : C.muted;
    ctx.font = 'bold 11px ' + C.sans;
    ctx.fillText(modeData.badge || '', w - 26, 29, Math.round(w * 0.38));

    // Left panel: 6 official Agilometer sliders
    var leftX = 14;
    var leftW = Math.round(w * 0.60);
    var boxY = 58;
    var boxH = 188;

    rRect(ctx, leftX, boxY, leftW, boxH, 4);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.strokeStyle = C.border;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 10.5px ' + C.sans;
    ctx.fillText(cfg.slidersHead || '6 AGILOMETER SLIDERS (1-5)', leftX + 12, boxY + 16, leftW - 76);

    ctx.textAlign = 'right';
    ctx.fillStyle = C.muted;
    ctx.font = '9.5px ' + C.sans;
    ctx.fillText('1            3            5', leftX + leftW - 14, boxY + 16, 70);

    var labels = cfg.sliderLabels || [];
    var vals = modeData.sliders || [3, 3, 3, 3, 3, 3];
    var trackX = leftX + Math.round(leftW * 0.56);
    var trackW = leftX + leftW - 16 - trackX;
    var labelMaxW = trackX - leftX - 18;

    labels.forEach(function (lbl, i) {
      var val = vals[i] || 3;
      var col = sliderColor(val);
      var ry = boxY + 38 + i * 22;

      ctx.textAlign = 'left';
      ctx.fillStyle = C.ink;
      ctx.font = '10.5px ' + C.sans;
      ctx.fillText(lbl, leftX + 12, ry, labelMaxW);

      // Track line & ticks
      ctx.strokeStyle = C.border;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(trackX, ry);
      ctx.lineTo(trackX + trackW, ry);
      ctx.stroke();

      var kx = trackX + ((val - 1) / 4) * trackW;
      ctx.beginPath();
      ctx.arc(kx, ry, 7, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 8.5px ' + C.sans;
      ctx.textAlign = 'center';
      ctx.fillText(String(val), kx, ry + 0.5);
    });

    // Bottom explicit "No average" note inside left panel
    ctx.textAlign = 'left';
    ctx.fillStyle = C.red;
    ctx.font = 'bold 9.5px ' + C.sans;
    ctx.fillText(cfg.noAvgNote || '', leftX + 12, boxY + 174, leftW - 24);

    // Right panel: Governance tailoring summary
    var rightX = leftX + leftW + 12;
    var rightW = w - rightX - 14;
    rRect(ctx, rightX, boxY, rightW, boxH, 4);
    ctx.fillStyle = modeData.isAlert ? C.redSoft : C.card;
    ctx.fill();
    ctx.strokeStyle = modeData.isAlert ? C.red : C.navy;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = modeData.isAlert ? C.red : C.navy;
    ctx.font = 'bold 10.5px ' + C.sans;
    ctx.fillText(cfg.rightTag || 'TAILORING & TOLERANCE', rightX + 12, boxY + 17, rightW - 24);

    // MoSCoW stacked bar: Must locked vs Should/Could flex
    var barX = rightX + 12;
    var barW = rightW - 24;
    var barY = boxY + 34;
    var barH = 18;
    var mustPct = modeData.mustPct || 60;
    var flexPct = 100 - mustPct;

    rRect(ctx, barX, barY, barW, barH, 3);
    ctx.fillStyle = C.paperDeep;
    ctx.fill();

    var mustW = Math.round(barW * (mustPct / 100));
    if (mustW > 0) {
      ctx.fillStyle = C.navy;
      ctx.fillRect(barX, barY, mustW, barH);
    }
    if (flexPct > 0) {
      ctx.fillStyle = C.green;
      ctx.fillRect(barX + mustW, barY, barW - mustW, barH);
    }

    ctx.fillStyle = C.ink;
    ctx.font = 'bold 11px ' + C.serif;
    ctx.fillText(modeData.moscowLbl || '', barX, barY + 29, barW);

    // 3 short bullet lines
    var bullets = modeData.bullets || [];
    bullets.forEach(function (line, idx) {
      var by = boxY + 86 + idx * 21;
      rRect(ctx, barX, by - 3.5, 6, 6, 1.5);
      ctx.fillStyle = (idx === 0 && modeData.isAlert) ? C.red : C.gold;
      ctx.fill();
      ctx.fillStyle = C.ink;
      ctx.font = '10.5px ' + C.sans;
      ctx.fillText(line, barX + 11, by - 0.5, barW - 12);
    });

    // Bottom verdict pill
    rRect(ctx, barX, boxY + 150, barW, 26, 4);
    ctx.fillStyle = modeData.isAlert ? C.red : C.navy;
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10.5px ' + C.sans;
    ctx.fillText(modeData.verdict || '', barX + barW / 2, boxY + 163, barW - 10);
  }

  // Animated Canvas 3: 3-Layer Governance-to-Delivery vs Pure Scrum in Regulated Org
  var flowMode = 'p2a';
  var flowPaused = prefersReduced;
  var flowClock = 0;
  var flowLastTs = 0;

  function drawFlow(ts) {
    var s = setupCanvas('c5_3', 640, 290);
    if (!s || !D.c5_3) return;
    var ctx = s.ctx, w = s.w;
    var f = D.c5_3[flowMode] || D.c5_3.p2a;

    if (!flowPaused) {
      if (flowLastTs) flowClock += Math.min(0.05, (ts - flowLastTs) / 1000);
      flowLastTs = ts;
    } else {
      flowLastTs = 0;
    }

    var pad = 16;
    var innerW = w - pad * 2;
    ctx.textBaseline = 'middle';

    // Header pill
    rRect(ctx, pad, 12, innerW, 28, 4);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.strokeStyle = C.border;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 12px ' + C.serif;
    ctx.fillText(f.header || '', pad + 12, 26, innerW - 24);

    if (flowMode === 'p2a') {
      // 3 crisp stacked tiers with clear vertical connector corridors on the sides (no overlap!)
      var tierH = 48;
      var y1 = 50, y2 = 114, y3 = 178;
      var cardX = pad + 42;
      var cardW = innerW - 84;

      // Tier 1: Directing (Project Board)
      rRect(ctx, cardX, y1, cardW, tierH, 5);
      ctx.fillStyle = C.navy;
      ctx.fill();
      ctx.textAlign = 'left';
      ctx.fillStyle = '#F2C97D';
      ctx.font = 'bold 10px ' + C.sans;
      ctx.fillText(f.t1Tag || '1. DIRECTING', cardX + 14, y1 + 15, cardW * 0.6);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 12.5px ' + C.serif;
      ctx.fillText(f.t1Title || '', cardX + 14, y1 + 33, cardW * 0.62);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#E5EBF5';
      ctx.font = '10.5px ' + C.sans;
      ctx.fillText(f.t1Sub || '', cardX + cardW - 14, y1 + 24, cardW * 0.36);

      // Tier 2: Managing (Project Manager)
      rRect(ctx, cardX, y2, cardW, tierH, 5);
      ctx.fillStyle = C.goldBg;
      ctx.fill();
      ctx.strokeStyle = C.gold;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.textAlign = 'left';
      ctx.fillStyle = C.gold;
      ctx.font = 'bold 10px ' + C.sans;
      ctx.fillText(f.t2Tag || '2. MANAGING', cardX + 14, y2 + 15, cardW * 0.6);
      ctx.fillStyle = C.navy;
      ctx.font = 'bold 12.5px ' + C.serif;
      ctx.fillText(f.t2Title || '', cardX + 14, y2 + 33, cardW * 0.62);
      ctx.textAlign = 'right';
      ctx.fillStyle = C.ink;
      ctx.font = '10.5px ' + C.sans;
      ctx.fillText(f.t2Sub || '', cardX + cardW - 14, y2 + 24, cardW * 0.36);

      // Tier 3: Delivering (Scrum Team)
      rRect(ctx, cardX, y3, cardW, tierH, 5);
      ctx.fillStyle = C.navySoft;
      ctx.fill();
      ctx.strokeStyle = C.green;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.textAlign = 'left';
      ctx.fillStyle = C.green;
      ctx.font = 'bold 10px ' + C.sans;
      ctx.fillText(f.t3Tag || '3. DELIVERING', cardX + 14, y3 + 15, cardW * 0.56);
      ctx.fillStyle = C.navy;
      ctx.font = 'bold 12.5px ' + C.serif;
      ctx.fillText(f.t3Title || '', cardX + 14, y3 + 33, cardW * 0.56);

      // Mini sprint pills on right side of Tier 3
      var spStart = cardX + Math.round(cardW * 0.62);
      var spW = Math.floor((cardW * 0.35 - 12) / 4);
      for (var k = 0; k < 4; k++) {
        rRect(ctx, spStart + k * (spW + 4), y3 + 13, spW, 22, 3);
        ctx.fillStyle = k < 3 ? C.green : C.navyLight;
        ctx.fill();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 9.5px ' + C.sans;
        ctx.fillText('S' + (k + 1), spStart + k * (spW + 4) + spW / 2, y3 + 24);
      }

      // Downward delegation arrows (left corridor) & upward highlight arrows (right corridor)
      var lx = pad + 18;
      var rx = w - pad - 18;
      drawArrow(ctx, lx, y1 + 18, lx, y2 + 24, C.navy);
      drawArrow(ctx, lx, y2 + 26, lx, y3 + 28, C.gold);
      drawArrow(ctx, rx, y3 + 28, rx, y2 + 26, C.green);
      drawArrow(ctx, rx, y2 + 24, rx, y1 + 18, C.red);

      // Center short arrows between tiers (clean vertical gap, zero text overlap)
      drawArrow(ctx, cardX + cardW * 0.30, y1 + tierH + 1, cardX + cardW * 0.30, y2 - 1, C.navy);
      drawArrow(ctx, cardX + cardW * 0.30, y2 + tierH + 1, cardX + cardW * 0.30, y3 - 1, C.gold);
      drawArrow(ctx, cardX + cardW * 0.72, y3 - 1, cardX + cardW * 0.72, y2 + tierH + 1, C.green);
      drawArrow(ctx, cardX + cardW * 0.72, y2 - 1, cardX + cardW * 0.72, y1 + tierH + 1, C.red);

      // Animated tokens on left (Work Package down) & right (Highlight/Exception up)
      var pDown = (flowClock * 0.35) % 1;
      var dy = y1 + 20 + pDown * (y3 - y1 + 8);
      ctx.beginPath();
      ctx.arc(lx, dy, 5, 0, Math.PI * 2);
      ctx.fillStyle = C.navy;
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      var pUp = (flowClock * 0.35 + 0.5) % 1;
      var uy = y3 + 28 - pUp * (y3 - y1 + 10);
      ctx.beginPath();
      ctx.arc(rx, uy, 5, 0, Math.PI * 2);
      ctx.fillStyle = pUp > 0.65 ? C.red : C.green;
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    } else {
      // Pure Scrum without governance bridge in regulated environment
      var g = 18;
      var cw = Math.floor((innerW - g * 2) / 3);
      var cx = [pad, pad + cw + g, pad + (cw + g) * 2];

      // Box 1: Steering / Audit Committee
      rRect(ctx, cx[0], 66, cw, 146, 5);
      ctx.fillStyle = C.redSoft;
      ctx.fill();
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.textAlign = 'left';
      ctx.fillStyle = C.red;
      ctx.font = 'bold 10.5px ' + C.sans;
      ctx.fillText(f.b1Tag || 'COMMITTEE', cx[0] + 12, 86, cw - 24);
      ctx.fillStyle = C.navy;
      ctx.font = 'bold 12.5px ' + C.serif;
      ctx.fillText(f.b1Title || '', cx[0] + 12, 108, cw - 24);
      ctx.fillStyle = C.ink;
      ctx.font = '10.5px ' + C.sans;
      ctx.fillText(f.b1Line1 || '', cx[0] + 12, 136, cw - 24);
      ctx.fillText(f.b1Line2 || '', cx[0] + 12, 156, cw - 24);
      ctx.fillStyle = C.red;
      ctx.font = 'bold 10px ' + C.sans;
      ctx.fillText(f.b1Line3 || '', cx[0] + 12, 184, cw - 24);

      // Box 2: Squeezed PO
      rRect(ctx, cx[1], 66, cw, 146, 5);
      ctx.fillStyle = C.paper;
      ctx.fill();
      ctx.strokeStyle = C.gold;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = C.gold;
      ctx.font = 'bold 10.5px ' + C.sans;
      ctx.fillText(f.b2Tag || 'MISSING BRIDGE', cx[1] + 12, 86, cw - 24);
      ctx.fillStyle = C.navy;
      ctx.font = 'bold 12.5px ' + C.serif;
      ctx.fillText(f.b2Title || '', cx[1] + 12, 108, cw - 24);
      ctx.fillStyle = C.ink;
      ctx.font = '10.5px ' + C.sans;
      ctx.fillText(f.b2Line1 || '', cx[1] + 12, 136, cw - 24);
      ctx.fillText(f.b2Line2 || '', cx[1] + 12, 156, cw - 24);
      ctx.fillStyle = C.muted;
      ctx.font = 'bold 10px ' + C.sans;
      ctx.fillText(f.b2Line3 || '', cx[1] + 12, 184, cw - 24);

      // Box 3: Frozen 2w Sprint
      rRect(ctx, cx[2], 66, cw, 146, 5);
      ctx.fillStyle = C.navySoft;
      ctx.fill();
      ctx.strokeStyle = C.navyLight;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = C.navyLight;
      ctx.font = 'bold 10.5px ' + C.sans;
      ctx.fillText(f.b3Tag || 'DELIVERY', cx[2] + 12, 86, cw - 24);
      ctx.fillStyle = C.navy;
      ctx.font = 'bold 12.5px ' + C.serif;
      ctx.fillText(f.b3Title || '', cx[2] + 12, 108, cw - 24);
      ctx.fillStyle = C.ink;
      ctx.font = '10.5px ' + C.sans;
      ctx.fillText(f.b3Line1 || '', cx[2] + 12, 136, cw - 24);
      ctx.fillText(f.b3Line2 || '', cx[2] + 12, 156, cw - 24);
      ctx.fillStyle = C.red;
      ctx.font = 'bold 10px ' + C.sans;
      ctx.fillText(f.b3Line3 || '', cx[2] + 12, 184, cw - 24);

      drawArrow(ctx, cx[0] + cw + 2, 139, cx[1] - 2, 139, C.red);
      drawArrow(ctx, cx[2] - 2, 122, cx[1] + cw + 2, 122, C.navyLight);

      var pulse = (flowClock * 0.48) % 1;
      ctx.beginPath();
      ctx.arc(cx[0] + cw + 2 + pulse * (g - 4), 139, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = C.red;
      ctx.fill();
    }

    // Bottom caption strip
    rRect(ctx, pad, 238, innerW, 40, 4);
    ctx.fillStyle = flowMode === 'p2a' ? C.navySoft : C.redSoft;
    ctx.fill();
    ctx.strokeStyle = flowMode === 'p2a' ? C.navy : C.red;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = flowMode === 'p2a' ? C.navy : C.red;
    ctx.font = 'bold 11.2px ' + C.sans;
    ctx.fillText(f.foot || '', w / 2, 258, innerW - 24);
  }

  // Animated Canvas 4: AI Reality Check (Alibi Paperwork, Unverified Audit Claims, Guarded Gate)
  var aiMode = 'alibi';
  var aiPaused = prefersReduced;
  var aiClock = 0;
  var aiLastTs = 0;

  function drawAi(ts) {
    var s = setupCanvas('c5_4', 640, 280);
    if (!s || !D.c5_4) return;
    var ctx = s.ctx, w = s.w;
    var f = D.c5_4;

    if (!aiPaused) {
      if (aiLastTs) aiClock += Math.min(0.05, (ts - aiLastTs) / 1000);
      aiLastTs = ts;
    } else {
      aiLastTs = 0;
    }

    var pad = 16;
    var gap = 22;
    var nW = Math.floor((w - pad * 2 - gap * 2) / 3);
    var x1 = pad, x2 = pad + nW + gap, x3 = pad + (nW + gap) * 2;
    var isWarn = aiMode !== 'guard';

    ctx.textBaseline = 'middle';

    // Top banner
    rRect(ctx, pad, 12, w - pad * 2, 32, 4);
    ctx.fillStyle = isWarn ? C.redSoft : C.navySoft;
    ctx.fill();
    ctx.strokeStyle = isWarn ? C.red : C.navy;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = isWarn ? C.red : C.navy;
    ctx.font = 'bold 12px ' + C.sans;
    var headTxt = aiMode === 'alibi' ? f.headAlibi : (aiMode === 'audit' ? f.headAudit : f.headGuard);
    ctx.fillText(headTxt || '', w / 2, 28, w - pad * 2 - 20);

    // Node 1: AI Assistant
    rRect(ctx, x1, 64, nW, 124, 5);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = C.gold;
    ctx.font = 'bold 11px ' + C.sans;
    ctx.fillText(f.inTag || '1. AI ASSISTANT', x1 + 10, 84, nW - 20);
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 13px ' + C.serif;
    ctx.fillText(f.inTitle || '', x1 + 10, 108, nW - 20);
    ctx.fillStyle = C.muted;
    ctx.font = '11px ' + C.sans;
    ctx.fillText(f.in1 || '', x1 + 10, 134, nW - 20);
    ctx.fillText(f.in2 || '', x1 + 10, 154, nW - 20);

    var pCount = isWarn ? 4 : 2;
    for (var p = 0; p < pCount; p++) {
      var phase = (aiClock * 0.42 + p / pCount) % 1;
      var tx = x1 + nW + 2 + phase * (gap - 4);
      ctx.beginPath();
      ctx.arc(tx, 126 + (p % 2 === 0 ? -7 : 7), 4.5, 0, Math.PI * 2);
      ctx.fillStyle = isWarn ? C.red : C.green;
      ctx.fill();
    }
    drawArrow(ctx, x1 + nW + 2, 126, x2 - 2, 126, isWarn ? C.red : C.green);
    drawArrow(ctx, x2 + nW + 2, 126, x3 - 2, 126, isWarn ? C.red : C.navy);

    // Node 2: Gate / Failure
    rRect(ctx, x2, 64, nW, 124, 5);
    ctx.fillStyle = isWarn ? C.redSoft : C.navy;
    ctx.fill();
    ctx.strokeStyle = isWarn ? C.red : C.navy;
    ctx.lineWidth = 2;
    ctx.stroke();

    var midTag = aiMode === 'alibi' ? f.alMidTag : (aiMode === 'audit' ? f.auMidTag : f.gdMidTag);
    var midTitle = aiMode === 'alibi' ? f.alMidTitle : (aiMode === 'audit' ? f.auMidTitle : f.gdMidTitle);
    var mid1 = aiMode === 'alibi' ? f.al1 : (aiMode === 'audit' ? f.au1 : f.gd1);
    var mid2 = aiMode === 'alibi' ? f.al2 : (aiMode === 'audit' ? f.au2 : f.gd2);

    ctx.fillStyle = isWarn ? C.red : '#F2C97D';
    ctx.font = 'bold 11px ' + C.sans;
    ctx.fillText(midTag || '', x2 + 10, 84, nW - 20);
    ctx.fillStyle = isWarn ? C.red : '#FFFFFF';
    ctx.font = 'bold 13px ' + C.serif;
    ctx.fillText(midTitle || '', x2 + 10, 108, nW - 20);
    ctx.fillStyle = isWarn ? C.ink : '#E5EBF5';
    ctx.font = '11px ' + C.sans;
    ctx.fillText(mid1 || '', x2 + 10, 134, nW - 20);
    ctx.fillText(mid2 || '', x2 + 10, 154, nW - 20);

    // Node 3: Outcome
    rRect(ctx, x3, 64, nW, 124, 5);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.strokeStyle = isWarn ? C.border : C.navy;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    var outTitle = aiMode === 'alibi' ? f.alOutTitle : (aiMode === 'audit' ? f.auOutTitle : f.gdOutTitle);
    var out1 = aiMode === 'alibi' ? f.alOut1 : (aiMode === 'audit' ? f.auOut1 : f.gdOut1);
    var out2 = aiMode === 'alibi' ? f.alOut2 : (aiMode === 'audit' ? f.auOut2 : f.gdOut2);

    ctx.fillStyle = isWarn ? C.muted : C.navy;
    ctx.font = 'bold 11px ' + C.sans;
    ctx.fillText(f.outTag || '3. OUTCOME', x3 + 10, 84, nW - 20);
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 13px ' + C.serif;
    ctx.fillText(outTitle || '', x3 + 10, 108, nW - 20);
    ctx.fillStyle = C.muted;
    ctx.font = '11px ' + C.sans;
    ctx.fillText(out1 || '', x3 + 10, 134, nW - 20);
    ctx.fillText(out2 || '', x3 + 10, 154, nW - 20);

    var footTxt = aiMode === 'alibi' ? f.footAlibi : (aiMode === 'audit' ? f.footAudit : f.footGuard);
    ctx.textAlign = 'center';
    ctx.fillStyle = isWarn ? C.red : C.muted;
    ctx.font = 'bold 11.5px ' + C.sans;
    ctx.fillText(footTxt || '', w / 2, 232, w - 32);
  }

  function redrawStatic() {
    draw1A();
    draw1B();
    draw2();
    drawFlow(performance.now());
    drawAi(performance.now());
  }

  var animRaf = null;
  function stepAll(ts) {
    if (!flowPaused) drawFlow(ts);
    if (!aiPaused) drawAi(ts);
    if (!flowPaused || !aiPaused) {
      animRaf = window.requestAnimationFrame(stepAll);
    } else {
      animRaf = null;
    }
  }

  function ensureAnimLoop() {
    if (!flowPaused || !aiPaused) {
      if (!animRaf) {
        flowLastTs = 0;
        aiLastTs = 0;
        animRaf = window.requestAnimationFrame(stepAll);
      }
    } else if (animRaf) {
      window.cancelAnimationFrame(animRaf);
      animRaf = null;
    }
  }

  document.querySelectorAll('[data-p2-mode]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      applySimMode(btn.getAttribute('data-p2-mode'));
    });
  });

  var flowP2Btn = document.getElementById('p2-flow-p2a');
  var flowScBtn = document.getElementById('p2-flow-scrum');
  var flowPauseBtn = document.getElementById('p2-flow-pause');

  if (flowP2Btn && flowScBtn) {
    flowP2Btn.addEventListener('click', function () {
      flowMode = 'p2a';
      flowP2Btn.setAttribute('aria-pressed', 'true');
      flowScBtn.setAttribute('aria-pressed', 'false');
      drawFlow(performance.now());
    });
    flowScBtn.addEventListener('click', function () {
      flowMode = 'scrum';
      flowP2Btn.setAttribute('aria-pressed', 'false');
      flowScBtn.setAttribute('aria-pressed', 'true');
      drawFlow(performance.now());
    });
  }

  if (flowPauseBtn) {
    flowPauseBtn.addEventListener('click', function () {
      flowPaused = !flowPaused;
      flowPauseBtn.textContent = flowPaused ? (D.startLabel || 'Start') : (D.pauseLabel || 'Pause');
      flowPauseBtn.setAttribute('aria-pressed', flowPaused ? 'true' : 'false');
      drawFlow(performance.now());
      ensureAnimLoop();
    });
    if (flowPaused) {
      flowPauseBtn.textContent = D.startLabel || 'Start';
      flowPauseBtn.setAttribute('aria-pressed', 'true');
    }
  }

  var aiAlBtn = document.getElementById('p2-ai-alibi');
  var aiAuBtn = document.getElementById('p2-ai-audit');
  var aiGdBtn = document.getElementById('p2-ai-guard');
  var aiPauseBtn = document.getElementById('p2-ai-pause');

  function setAiMode(mode) {
    aiMode = mode;
    if (aiAlBtn) aiAlBtn.setAttribute('aria-pressed', mode === 'alibi' ? 'true' : 'false');
    if (aiAuBtn) aiAuBtn.setAttribute('aria-pressed', mode === 'audit' ? 'true' : 'false');
    if (aiGdBtn) aiGdBtn.setAttribute('aria-pressed', mode === 'guard' ? 'true' : 'false');
    drawAi(performance.now());
  }

  if (aiAlBtn) aiAlBtn.addEventListener('click', function () { setAiMode('alibi'); });
  if (aiAuBtn) aiAuBtn.addEventListener('click', function () { setAiMode('audit'); });
  if (aiGdBtn) aiGdBtn.addEventListener('click', function () { setAiMode('guard'); });

  if (aiPauseBtn) {
    aiPauseBtn.addEventListener('click', function () {
      aiPaused = !aiPaused;
      aiPauseBtn.textContent = aiPaused ? (D.startLabel || 'Start') : (D.pauseLabel || 'Pause');
      aiPauseBtn.setAttribute('aria-pressed', aiPaused ? 'true' : 'false');
      drawAi(performance.now());
      ensureAnimLoop();
    });
    if (aiPaused) {
      aiPauseBtn.textContent = D.startLabel || 'Start';
      aiPauseBtn.setAttribute('aria-pressed', 'true');
    }
  }

  var sheet = document.querySelector('.doc-sheet');
  if (window.ResizeObserver && sheet) {
    var timer = null;
    new ResizeObserver(function () {
      window.clearTimeout(timer);
      timer = window.setTimeout(redrawStatic, 40);
    }).observe(sheet);
  } else {
    window.addEventListener('resize', redrawStatic);
  }

  applySimMode(currentSimMode);
  redrawStatic();
  ensureAnimLoop();
})();
