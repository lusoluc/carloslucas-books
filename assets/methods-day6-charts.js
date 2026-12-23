(function () {
  'use strict';

  var dataEl = document.getElementById('ms-day6-data');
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
    var s = setupCanvas('c6_1a', 240, 236);
    if (!s || !D.c6_1a) return;
    var ctx = s.ctx, w = s.w;
    var pad = w < 320 ? 12 : 16;
    var maxBarW = w - pad * 2 - 48;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    D.c6_1a.forEach(function (r, idx) {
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
      ctx.font = 'bold 13px ' + C.serif;
      ctx.fillText(r.fmt, pad + maxBarW + 6, by + 6.5, 42);

      ctx.fillStyle = C.muted;
      ctx.font = '11px ' + C.sans;
      ctx.fillText(r.src || '', pad, by + 23, w - pad * 2);
    });
  }

  function draw1B() {
    var s = setupCanvas('c6_1b', 240, 236);
    if (!s || !D.c6_1b) return;
    var ctx = s.ctx, w = s.w;
    var cfg = D.c6_1b;
    var pad = w < 320 ? 10 : 14;
    var trackW = w - pad * 2;
    var lblW = Math.min(92, Math.round(trackW * 0.34));
    var spanX = pad + lblW + 6;
    var spanW = w - pad - spanX;
    var maxTeams = 15;

    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 10.5px ' + C.sans;
    ctx.fillText(cfg.axisTitle || 'Teams (1–15+)', pad, 16, trackW);

    // Axis ticks at 1, 5, 9, 12, 15+
    [1, 5, 9, 12, 15].forEach(function (t) {
      var tx = spanX + ((t - 1) / (maxTeams - 1)) * spanW;
      ctx.strokeStyle = C.border;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(tx, 34);
      ctx.lineTo(tx, 148);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = C.muted;
      ctx.font = '9.5px ' + C.sans;
      ctx.fillText(t === 15 ? '15+' : String(t), tx, 157, 22);
    });

    var ranges = cfg.ranges || [];
    ranges.forEach(function (rg, i) {
      var ry = 44 + i * 28;
      var xStart = spanX + ((rg.min - 1) / (maxTeams - 1)) * spanW;
      var xEnd = spanX + ((rg.max - 1) / (maxTeams - 1)) * spanW;
      var bw = Math.max(12, xEnd - xStart);
      var col = toneColor(rg.tone);

      ctx.textAlign = 'left';
      ctx.fillStyle = C.ink;
      ctx.font = 'bold 10.5px ' + C.sans;
      ctx.fillText(rg.label, pad, ry + 7, lblW);

      rRect(ctx, spanX, ry + 1, spanW, 13, 3);
      ctx.fillStyle = C.paperDeep;
      ctx.fill();

      rRect(ctx, xStart, ry + 1, bw, 13, 3);
      ctx.fillStyle = col;
      ctx.fill();

      if (bw > 34) {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 9px ' + C.sans;
        ctx.fillText(rg.rangeText || '', xStart + bw / 2, ry + 7.5, bw - 4);
      }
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

  // Interactive Canvas 2: Team-Count & Coordination Overhead Simulator
  var currentSimMode = 'mid';

  function applySimMode(modeKey) {
    if (!D.simModes || !D.simModes[modeKey]) return;
    currentSimMode = String(modeKey);
    document.querySelectorAll('[data-sc-mode]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-sc-mode') === currentSimMode ? 'true' : 'false');
    });
    var info = D.simModes[currentSimMode];
    if (info && info.kpis) {
      info.kpis.forEach(function (pair, idx) {
        var vEl = document.getElementById('sc-k' + (idx + 1) + '-val');
        var sEl = document.getElementById('sc-k' + (idx + 1) + '-sub');
        if (vEl) vEl.textContent = pair[0];
        if (sEl) sEl.textContent = pair[1];
      });
    }
    draw2();
  }

  function draw2() {
    var s = setupCanvas('c6_2', 540, 260);
    if (!s || !D.c6_2 || !D.simModes) return;
    var ctx = s.ctx, w = s.w;
    var cfg = D.c6_2;
    var modeData = D.simModes[currentSimMode] || D.simModes.mid;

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
    ctx.fillStyle = C.muted;
    ctx.font = 'bold 11px ' + C.sans;
    ctx.fillText(modeData.badge || '', w - 26, 29, Math.round(w * 0.38));

    // Left panel: Alignment Fit vs Overhead Bars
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
    ctx.fillText(cfg.legFit || 'ALIGNMENT FIT', leftX + 12, boxY + 17, 130);

    rRect(ctx, leftX + leftW - 140, boxY + 12, 9, 9, 2);
    ctx.fillStyle = C.green;
    ctx.fill();
    ctx.fillStyle = C.muted;
    ctx.font = '9.5px ' + C.sans;
    ctx.fillText(cfg.legGreen || 'Fit', leftX + leftW - 127, boxY + 17, 50);

    rRect(ctx, leftX + leftW - 78, boxY + 12, 9, 9, 2);
    ctx.fillStyle = C.red;
    ctx.fill();
    ctx.fillStyle = C.muted;
    ctx.fillText(cfg.legRed || 'Overhead', leftX + leftW - 65, boxY + 17, 56);

    var options = modeData.options || [];
    var barX = leftX + 12;
    var barMaxW = leftW - 64;
    options.forEach(function (op, i) {
      var y = boxY + 38 + i * 36;
      ctx.textAlign = 'left';
      ctx.fillStyle = C.ink;
      ctx.font = 'bold 10.5px ' + C.sans;
      ctx.fillText(op.name, barX, y, leftW - 24);

      // Fit bar (green/navy)
      var fy = y + 9;
      rRect(ctx, barX, fy, barMaxW, 8, 2);
      ctx.fillStyle = C.paperDeep;
      ctx.fill();
      rRect(ctx, barX, fy, Math.max(8, Math.round(barMaxW * (op.fit / 100))), 8, 2);
      ctx.fillStyle = op.best ? C.green : C.navyLight;
      ctx.fill();
      ctx.fillStyle = op.best ? C.green : C.navyLight;
      ctx.font = 'bold 9.5px ' + C.sans;
      ctx.fillText(op.fit + '%', barX + barMaxW + 6, fy + 4, 34);

      // Overhead bar (red/muted)
      var oy = fy + 10;
      rRect(ctx, barX, oy, barMaxW, 6, 2);
      ctx.fillStyle = C.paperDeep;
      ctx.fill();
      rRect(ctx, barX, oy, Math.max(6, Math.round(barMaxW * (op.overhead / 100))), 6, 2);
      ctx.fillStyle = op.overhead >= 60 ? C.red : C.gold;
      ctx.fill();
      ctx.fillStyle = op.overhead >= 60 ? C.red : C.muted;
      ctx.font = '9px ' + C.sans;
      ctx.fillText(op.overhead + '%', barX + barMaxW + 6, oy + 3, 34);
    });

    // Right panel: Recommended Architecture
    var rightX = leftX + leftW + 12;
    var rightW = w - rightX - 14;
    rRect(ctx, rightX, boxY, rightW, boxH, 4);
    ctx.fillStyle = C.card;
    ctx.fill();
    ctx.strokeStyle = C.navy;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 10.5px ' + C.sans;
    ctx.fillText(cfg.rightTag || 'RECOMMENDATION', rightX + 12, boxY + 17, rightW - 24);

    ctx.fillStyle = C.navy;
    ctx.font = 'bold 13.5px ' + C.serif;
    ctx.fillText(modeData.recTitle || '', rightX + 12, boxY + 42, rightW - 24);

    ctx.fillStyle = C.muted;
    ctx.font = '10.5px ' + C.sans;
    ctx.fillText(modeData.recSub || '', rightX + 12, boxY + 60, rightW - 24);

    var barRX = rightX + 12;
    var barRW = rightW - 24;
    var bullets = modeData.bullets || [];
    bullets.forEach(function (line, idx) {
      var by = boxY + 86 + idx * 21;
      rRect(ctx, barRX, by - 3.5, 6, 6, 1.5);
      ctx.fillStyle = idx === 0 ? C.green : C.gold;
      ctx.fill();
      ctx.fillStyle = C.ink;
      ctx.font = '10.5px ' + C.sans;
      ctx.fillText(line, barRX + 11, by - 0.5, barRW - 12);
    });

    rRect(ctx, barRX, boxY + 150, barRW, 26, 4);
    ctx.fillStyle = C.navy;
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10.5px ' + C.sans;
    ctx.fillText(modeData.verdict || '', barRX + barRW / 2, boxY + 163, barRW - 10);
  }

  // Animated Canvas 3: Nexus/LeSS (1 Backlog + Integration Ring) vs SAFe 6.0 (ART + PI Planning)
  var flowMode = 'light';
  var flowPaused = prefersReduced;
  var flowClock = 0;
  var flowLastTs = 0;

  function drawFlow(ts) {
    var s = setupCanvas('c6_3', 640, 290);
    if (!s || !D.c6_3) return;
    var ctx = s.ctx, w = s.w;
    var f = D.c6_3[flowMode] || D.c6_3.light;

    if (!flowPaused) {
      if (flowLastTs) flowClock += Math.min(0.05, (ts - flowLastTs) / 1000);
      flowLastTs = ts;
    } else {
      flowLastTs = 0;
    }

    var pad = 16;
    var innerW = w - pad * 2;
    ctx.textBaseline = 'middle';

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

    if (flowMode === 'light') {
      // 3-column Nexus/LeSS pattern: 1 Shared Backlog -> 3 Teams + Sync -> 1 Integrated Increment
      var g = 20;
      var cw = Math.floor((innerW - g * 2) / 3);
      var cx = [pad, pad + cw + g, pad + (cw + g) * 2];

      // Col 1: One Product Backlog + PO
      rRect(ctx, cx[0], 56, cw, 166, 5);
      ctx.fillStyle = C.navy;
      ctx.fill();
      ctx.fillStyle = '#F2C97D';
      ctx.font = 'bold 10px ' + C.sans;
      ctx.fillText(f.c1Tag || 'ONE PRODUCT', cx[0] + 12, 74, cw - 24);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 12.5px ' + C.serif;
      ctx.fillText(f.c1Title || '', cx[0] + 12, 95, cw - 24);
      (f.c1Items || []).forEach(function (it, i) {
        rRect(ctx, cx[0] + 12, 114 + i * 24, cw - 24, 18, 3);
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '10px ' + C.sans;
        ctx.fillText(it, cx[0] + 18, 123 + i * 24, cw - 36);
      });

      // Col 2: Parallel Teams + thin Integration Team footer
      rRect(ctx, cx[1], 56, cw, 120, 5);
      ctx.fillStyle = C.paper;
      ctx.fill();
      ctx.strokeStyle = C.navyLight;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = C.navyLight;
      ctx.font = 'bold 10px ' + C.sans;
      ctx.fillText(f.c2Tag || '2-9 TEAMS', cx[1] + 12, 72, cw - 24);
      (f.teams || ['Marketing', 'Sales Ops', 'Supply / Legal']).forEach(function (tm, i) {
        rRect(ctx, cx[1] + 12, 86 + i * 28, cw - 24, 21, 3);
        ctx.fillStyle = C.navySoft;
        ctx.fill();
        ctx.strokeStyle = C.navyLight;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = C.navy;
        ctx.font = 'bold 10.5px ' + C.sans;
        ctx.fillText(tm, cx[1] + 18, 96.5 + i * 28, cw - 36);
      });

      rRect(ctx, cx[1], 184, cw, 38, 4);
      ctx.fillStyle = C.goldBg;
      ctx.fill();
      ctx.strokeStyle = C.gold;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = C.gold;
      ctx.font = 'bold 10px ' + C.sans;
      ctx.fillText(f.syncLbl || 'NIT / Cross-Team Sync', cx[1] + cw / 2, 203, cw - 12);
      ctx.textAlign = 'left';

      // Col 3: One Integrated Increment
      rRect(ctx, cx[2], 56, cw, 166, 5);
      ctx.fillStyle = C.navySoft;
      ctx.fill();
      ctx.strokeStyle = C.green;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = C.green;
      ctx.font = 'bold 10px ' + C.sans;
      ctx.fillText(f.c3Tag || 'JOINT LAUNCH', cx[2] + 12, 74, cw - 24);
      ctx.fillStyle = C.navy;
      ctx.font = 'bold 12.5px ' + C.serif;
      ctx.fillText(f.c3Title || '', cx[2] + 12, 95, cw - 24);
      (f.c3Lines || []).forEach(function (ln, i) {
        ctx.fillStyle = i === 0 ? C.green : C.ink;
        ctx.font = (i === 0 ? 'bold ' : '') + '10.5px ' + C.sans;
        ctx.fillText(ln, cx[2] + 12, 126 + i * 22, cw - 24);
      });

      drawArrow(ctx, cx[0] + cw + 2, 118, cx[1] - 2, 118, C.navy);
      drawArrow(ctx, cx[1] + cw + 2, 118, cx[2] - 2, 118, C.green);

      var p = (flowClock * 0.34) % 1;
      for (var t = 0; t < 3; t++) {
        var ph = (p + t * 0.33) % 1;
        var dx = cx[0] + cw + 2 + ph * (g - 4);
        ctx.beginPath();
        ctx.arc(dx, 96 + t * 28, 4, 0, Math.PI * 2);
        ctx.fillStyle = C.gold;
        ctx.fill();
      }
      var p2 = (flowClock * 0.34 + 0.5) % 1;
      ctx.beginPath();
      ctx.arc(cx[1] + cw + 2 + p2 * (g - 4), 118, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = C.green;
      ctx.fill();
    } else {
      // SAFe 6.0 ART hierarchy: Portfolio -> 2-Day PI Planning -> ART (5-12 Teams) -> System Demo
      var tierH = 44;
      var ys = [52, 112, 172];
      var bx = pad;
      var bw = innerW;

      // Tier 1: Portfolio / Lean Guardrails
      rRect(ctx, bx, ys[0], bw, tierH, 5);
      ctx.fillStyle = C.navy;
      ctx.fill();
      ctx.fillStyle = '#F2C97D';
      ctx.font = 'bold 10px ' + C.sans;
      ctx.fillText(f.t1Tag || 'PORTFOLIO LAYER', bx + 14, ys[0] + 14, bw * 0.6);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 12px ' + C.serif;
      ctx.fillText(f.t1Title || '', bx + 14, ys[0] + 31, bw * 0.62);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#E5EBF5';
      ctx.font = '10.5px ' + C.sans;
      ctx.fillText(f.t1Sub || '', bx + bw - 14, ys[0] + 22, bw * 0.35);
      ctx.textAlign = 'left';

      // Tier 2: ART + RTE + 2-Day PI Planning
      rRect(ctx, bx, ys[1], bw, tierH, 5);
      ctx.fillStyle = C.goldBg;
      ctx.fill();
      ctx.strokeStyle = C.gold;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = C.gold;
      ctx.font = 'bold 10px ' + C.sans;
      ctx.fillText(f.t2Tag || 'AGILE RELEASE TRAIN (50-125)', bx + 14, ys[1] + 14, bw * 0.6);
      ctx.fillStyle = C.navy;
      ctx.font = 'bold 12px ' + C.serif;
      ctx.fillText(f.t2Title || '', bx + 14, ys[1] + 31, bw * 0.62);
      ctx.textAlign = 'right';
      ctx.fillStyle = C.ink;
      ctx.font = '10.5px ' + C.sans;
      ctx.fillText(f.t2Sub || '', bx + bw - 14, ys[1] + 22, bw * 0.35);
      ctx.textAlign = 'left';

      // Tier 3: 5-12 Teams running synchronized 2w Iterations inside 8-12w PI
      rRect(ctx, bx, ys[2], bw, tierH, 5);
      ctx.fillStyle = C.navySoft;
      ctx.fill();
      ctx.strokeStyle = C.navyLight;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      var pillCount = 5;
      var pg = 8;
      var pw = Math.floor((bw - 28 - pg * (pillCount - 1)) / pillCount);
      var labels = f.piItems || ['Iter 1', 'Iter 2', 'Iter 3', 'Iter 4', 'IP / I&A'];
      for (var k = 0; k < pillCount; k++) {
        var px = bx + 14 + k * (pw + pg);
        rRect(ctx, px, ys[2] + 10, pw, 24, 3);
        ctx.fillStyle = k === pillCount - 1 ? C.gold : C.navy;
        ctx.fill();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 10px ' + C.sans;
        ctx.fillText(labels[k] || ('I' + (k + 1)), px + pw / 2, ys[2] + 22, pw - 6);
      }
      ctx.textAlign = 'left';

      // Clean vertical connectors between tiers
      drawArrow(ctx, bx + bw * 0.25, ys[0] + tierH + 1, bx + bw * 0.25, ys[1] - 1, C.navy);
      drawArrow(ctx, bx + bw * 0.75, ys[1] - 1, bx + bw * 0.75, ys[0] + tierH + 1, C.gold);
      drawArrow(ctx, bx + bw * 0.50, ys[1] + tierH + 1, bx + bw * 0.50, ys[2] - 1, C.gold);

      // Animated pulse scanning across the PI iterations
      var piP = (flowClock * 0.26) % 1;
      var scanX = bx + 20 + piP * (bw - 40);
      ctx.beginPath();
      ctx.arc(scanX, ys[2] + 5, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = C.red;
      ctx.fill();
    }

    rRect(ctx, pad, 238, innerW, 40, 4);
    ctx.fillStyle = flowMode === 'light' ? C.navySoft : C.paperDeep;
    ctx.fill();
    ctx.strokeStyle = flowMode === 'light' ? C.navy : C.gold;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 11.2px ' + C.sans;
    ctx.fillText(f.foot || '', w / 2, 258, innerW - 24);
  }

  // Animated Canvas 4: AI Reality Check (Launch Collision, Summary Flood, Shared Dependency Radar)
  var aiMode = 'collision';
  var aiPaused = prefersReduced;
  var aiClock = 0;
  var aiLastTs = 0;

  function drawAi(ts) {
    var s = setupCanvas('c6_4', 640, 280);
    if (!s || !D.c6_4) return;
    var ctx = s.ctx, w = s.w;
    var f = D.c6_4;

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

    rRect(ctx, pad, 12, w - pad * 2, 32, 4);
    ctx.fillStyle = isWarn ? C.redSoft : C.navySoft;
    ctx.fill();
    ctx.strokeStyle = isWarn ? C.red : C.navy;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = isWarn ? C.red : C.navy;
    ctx.font = 'bold 12px ' + C.sans;
    var headTxt = aiMode === 'collision' ? f.headCollision : (aiMode === 'noise' ? f.headNoise : f.headGuard);
    ctx.fillText(headTxt || '', w / 2, 28, w - pad * 2 - 20);

    // Node 1
    rRect(ctx, x1, 64, nW, 124, 5);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = C.gold;
    ctx.font = 'bold 11px ' + C.sans;
    ctx.fillText(f.inTag || '1. AI IN 6 TEAMS', x1 + 10, 84, nW - 20);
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

    // Node 2
    rRect(ctx, x2, 64, nW, 124, 5);
    ctx.fillStyle = isWarn ? C.redSoft : C.navy;
    ctx.fill();
    ctx.strokeStyle = isWarn ? C.red : C.navy;
    ctx.lineWidth = 2;
    ctx.stroke();

    var midTag = aiMode === 'collision' ? f.coMidTag : (aiMode === 'noise' ? f.noMidTag : f.gdMidTag);
    var midTitle = aiMode === 'collision' ? f.coMidTitle : (aiMode === 'noise' ? f.noMidTitle : f.gdMidTitle);
    var mid1 = aiMode === 'collision' ? f.co1 : (aiMode === 'noise' ? f.no1 : f.gd1);
    var mid2 = aiMode === 'collision' ? f.co2 : (aiMode === 'noise' ? f.no2 : f.gd2);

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

    // Node 3
    rRect(ctx, x3, 64, nW, 124, 5);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.strokeStyle = isWarn ? C.border : C.navy;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    var outTitle = aiMode === 'collision' ? f.coOutTitle : (aiMode === 'noise' ? f.noOutTitle : f.gdOutTitle);
    var out1 = aiMode === 'collision' ? f.coOut1 : (aiMode === 'noise' ? f.noOut1 : f.gdOut1);
    var out2 = aiMode === 'collision' ? f.coOut2 : (aiMode === 'noise' ? f.noOut2 : f.gdOut2);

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

    var footTxt = aiMode === 'collision' ? f.footCollision : (aiMode === 'noise' ? f.footNoise : f.footGuard);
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

  document.querySelectorAll('[data-sc-mode]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      applySimMode(btn.getAttribute('data-sc-mode'));
    });
  });

  var flowLtBtn = document.getElementById('sc-flow-light');
  var flowSfBtn = document.getElementById('sc-flow-safe');
  var flowPauseBtn = document.getElementById('sc-flow-pause');

  if (flowLtBtn && flowSfBtn) {
    flowLtBtn.addEventListener('click', function () {
      flowMode = 'light';
      flowLtBtn.setAttribute('aria-pressed', 'true');
      flowSfBtn.setAttribute('aria-pressed', 'false');
      drawFlow(performance.now());
    });
    flowSfBtn.addEventListener('click', function () {
      flowMode = 'safe';
      flowLtBtn.setAttribute('aria-pressed', 'false');
      flowSfBtn.setAttribute('aria-pressed', 'true');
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

  var aiCoBtn = document.getElementById('sc-ai-collision');
  var aiNoBtn = document.getElementById('sc-ai-noise');
  var aiGdBtn = document.getElementById('sc-ai-guard');
  var aiPauseBtn = document.getElementById('sc-ai-pause');

  function setAiMode(mode) {
    aiMode = mode;
    if (aiCoBtn) aiCoBtn.setAttribute('aria-pressed', mode === 'collision' ? 'true' : 'false');
    if (aiNoBtn) aiNoBtn.setAttribute('aria-pressed', mode === 'noise' ? 'true' : 'false');
    if (aiGdBtn) aiGdBtn.setAttribute('aria-pressed', mode === 'guard' ? 'true' : 'false');
    drawAi(performance.now());
  }

  if (aiCoBtn) aiCoBtn.addEventListener('click', function () { setAiMode('collision'); });
  if (aiNoBtn) aiNoBtn.addEventListener('click', function () { setAiMode('noise'); });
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
