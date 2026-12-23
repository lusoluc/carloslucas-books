(function () {
  'use strict';

  var dataEl = document.getElementById('ms-day4-data');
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

  function draw1A() {
    var s = setupCanvas('c4_1a', 240, 236);
    if (!s || !D.c4_1a) return;
    var ctx = s.ctx, w = s.w;
    var pad = w < 320 ? 12 : 16;
    var maxBarW = w - pad * 2 - 48;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    D.c4_1a.forEach(function (r, idx) {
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
    var s = setupCanvas('c4_1b', 240, 236);
    if (!s || !D.c4_1b) return;
    var ctx = s.ctx, w = s.w;
    var cfg = D.c4_1b;
    var pad = w < 320 ? 12 : 14;
    var trackW = w - pad * 2;
    var unitW = trackW / 8;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    // Top row: Shape Up (6w Bet + 2w Cool-Down = 8w)
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 11.5px ' + C.sans;
    ctx.fillText(cfg.suTitle || 'Shape Up (6 + 2)', pad, 22, trackW);

    var suY = 34;
    var suH = 30;
    var betW = unitW * 6 - 3;
    var cdW = unitW * 2 - 1;

    rRect(ctx, pad, suY, betW, suH, 4);
    ctx.fillStyle = C.navy;
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 11.5px ' + C.sans;
    ctx.textAlign = 'center';
    ctx.fillText(cfg.suBet || '6w Bet', pad + betW / 2, suY + suH / 2, betW - 8);

    rRect(ctx, pad + unitW * 6 + 1, suY, cdW, suH, 4);
    ctx.fillStyle = C.goldBg;
    ctx.fill();
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = C.gold;
    ctx.font = 'bold 10.5px ' + C.sans;
    ctx.fillText(cfg.suCool || '2w Cool', pad + unitW * 6 + 1 + cdW / 2, suY + suH / 2, cdW - 4);

    // Subtle week tick markers
    ctx.fillStyle = C.muted;
    ctx.font = '10px ' + C.sans;
    for (var wk = 1; wk <= 8; wk++) {
      var tx = pad + (wk - 0.5) * unitW;
      ctx.fillText((cfg.wPrefix || 'W') + wk, tx, suY + suH + 10, unitW);
    }

    // Bottom row: Scrum (4 x 2w Sprints)
    ctx.textAlign = 'left';
    ctx.fillStyle = C.navyLight;
    ctx.font = 'bold 11.5px ' + C.sans;
    ctx.fillText(cfg.scTitle || 'Scrum (4 x 2w Sprints)', pad, 98, trackW);

    var scY = 110;
    var scH = 30;
    for (var i = 0; i < 4; i++) {
      var sx = pad + i * unitW * 2 + (i > 0 ? 1.5 : 0);
      var sw = unitW * 2 - (i > 0 ? 3 : 1.5);
      rRect(ctx, sx, scY, sw, scH, 4);
      ctx.fillStyle = C.navySoft;
      ctx.fill();
      ctx.strokeStyle = C.navyLight;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Ceremony marker bars at sprint boundary (Planning / Review / Retro)
      ctx.fillStyle = C.red;
      ctx.fillRect(sx + 1, scY + 4, 3, scH - 8);
      ctx.fillStyle = C.navyLight;
      ctx.fillRect(sx + sw - 4, scY + 4, 3, scH - 8);

      ctx.fillStyle = C.navy;
      ctx.font = 'bold 10.5px ' + C.sans;
      ctx.textAlign = 'center';
      ctx.fillText((cfg.spPrefix || 'S') + (i + 1), sx + sw / 2, scY + scH / 2, sw - 12);
    }

    // Legend under Scrum strip
    ctx.textAlign = 'left';
    ctx.fillStyle = C.red;
    ctx.fillRect(pad, scY + scH + 8, 6, 8);
    ctx.fillStyle = C.muted;
    ctx.font = '10.5px ' + C.sans;
    ctx.fillText(cfg.legEvents || 'Planning / Review / Retro', pad + 10, scY + scH + 12.5, trackW - 14);

    // Bottom red-bordered callout box
    rRect(ctx, pad, 174, trackW, 50, 4);
    ctx.fillStyle = C.redSoft;
    ctx.fill();
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = C.red;
    ctx.font = 'bold 11.5px ' + C.sans;
    ctx.fillText(cfg.calloutTitle || '', pad + 10, 191, trackW - 20);
    ctx.fillStyle = C.ink;
    ctx.font = '11px ' + C.sans;
    ctx.fillText(cfg.calloutBody || '', pad + 10, 209, trackW - 20);
  }

  var currentSimMode = 'w4';

  function applySimMode(modeKey) {
    if (!D.simModes || !D.simModes[modeKey]) return;
    currentSimMode = String(modeKey);
    document.querySelectorAll('[data-su-mode]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-su-mode') === currentSimMode ? 'true' : 'false');
    });
    var info = D.simModes[currentSimMode];
    if (info && info.kpis) {
      info.kpis.forEach(function (pair, idx) {
        var vEl = document.getElementById('su-k' + (idx + 1) + '-val');
        var sEl = document.getElementById('su-k' + (idx + 1) + '-sub');
        if (vEl) vEl.textContent = pair[0];
        if (sEl) sEl.textContent = pair[1];
      });
    }
    draw2();
  }

  // Bell-curve Hill Chart helper (t in [0, 1])
  function hillY(t, baseY, peakH) {
    var x = (t - 0.5) * 2;
    // Smooth cosine bell curve matching Basecamp Hill Chart shape
    var val = 0.5 * (1 + Math.cos(Math.PI * x));
    return baseY - val * peakH;
  }

  function draw2() {
    var s = setupCanvas('c4_2', 540, 260);
    if (!s || !D.c4_2 || !D.simModes) return;
    var ctx = s.ctx, w = s.w;
    var cfg = D.c4_2;
    var modeData = D.simModes[currentSimMode] || D.simModes.w4;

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
    ctx.fillText(cfg.topTitle || '', 26, 29, Math.round(w * 0.58));

    ctx.textAlign = 'right';
    ctx.fillStyle = modeData.isAlert ? C.red : C.muted;
    ctx.font = 'bold 11px ' + C.sans;
    ctx.fillText(modeData.weekBadge || '', w - 26, 29, Math.round(w * 0.36));

    // Left panel: Hill Chart
    var leftX = 14;
    var leftW = Math.round(w * 0.61);
    var boxY = 58;
    var boxH = 188;

    rRect(ctx, leftX, boxY, leftW, boxH, 4);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.strokeStyle = C.border;
    ctx.lineWidth = 1;
    ctx.stroke();

    var hillPadX = 22;
    var hillL = leftX + hillPadX;
    var hillW = leftW - hillPadX * 2;
    var hillBaseY = boxY + 136;
    var hillPeakH = 88;
    var midX = hillL + hillW / 2;

    // Shaded uphill vs downhill background zones
    ctx.fillStyle = C.navySoft;
    ctx.fillRect(hillL, boxY + 34, hillW / 2, hillBaseY - (boxY + 34));
    ctx.fillStyle = 'rgba(30,95,62,0.06)';
    ctx.fillRect(midX, boxY + 34, hillW / 2, hillBaseY - (boxY + 34));

    // Summit dashed divider
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = C.border;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(midX, boxY + 28);
    ctx.lineTo(midX, hillBaseY + 6);
    ctx.stroke();
    ctx.restore();

    // Uphill / Downhill titles
    ctx.textAlign = 'center';
    ctx.fillStyle = C.navyLight;
    ctx.font = 'bold 10.5px ' + C.sans;
    ctx.fillText(cfg.uphillLabel || 'UPHILL: UNKNOWNS', hillL + hillW * 0.25, boxY + 21, hillW * 0.46);
    ctx.fillStyle = C.green;
    ctx.fillText(cfg.downhillLabel || 'DOWNHILL: EXECUTION', hillL + hillW * 0.75, boxY + 21, hillW * 0.46);

    // Baseline
    ctx.strokeStyle = C.border;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(hillL, hillBaseY);
    ctx.lineTo(hillL + hillW, hillBaseY);
    ctx.stroke();

    // Hill curve
    ctx.beginPath();
    var steps = 64;
    for (var i = 0; i <= steps; i++) {
      var t = i / steps;
      var px = hillL + t * hillW;
      var py = hillY(t, hillBaseY, hillPeakH);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = C.navy;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Scope dots & non-overlapping labels
    var scopes = modeData.scopes || [];
    var dotColors = [C.navy, C.gold, C.green];
    scopes.forEach(function (sc, idx) {
      var sx = hillL + sc.t * hillW;
      var sy = hillY(sc.t, hillBaseY, hillPeakH);
      var col = sc.alert ? C.red : dotColors[idx % dotColors.length];

      // Subtle guide ring if alert
      if (sc.alert) {
        ctx.beginPath();
        ctx.arc(sx, sy, 13, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(155,27,32,0.18)';
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(sx, sy, 9.5, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 9.5px ' + C.sans;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sc.code || ('S' + (idx + 1)), sx, sy + 0.5);
    });

    // Compact legend row at bottom of Hill Chart panel
    var legRowY = boxY + 158;
    ctx.textAlign = 'left';
    scopes.forEach(function (sc, idx) {
      var col = sc.alert ? C.red : dotColors[idx % dotColors.length];
      var colW = (leftW - 24) / 3;
      var lx = leftX + 12 + idx * colW;
      ctx.beginPath();
      ctx.arc(lx + 5, legRowY, 5, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.fillStyle = C.ink;
      ctx.font = 'bold 10.5px ' + C.sans;
      ctx.fillText(sc.shortLabel || sc.code, lx + 14, legRowY - 1, colW - 18);
      ctx.fillStyle = sc.alert ? C.red : C.muted;
      ctx.font = '10px ' + C.sans;
      ctx.fillText(sc.status || '', lx + 14, legRowY + 13, colW - 18);
    });

    // Right panel: Appetite & Circuit Breaker status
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
    ctx.font = 'bold 11px ' + C.sans;
    ctx.fillText(cfg.rightTag || 'APPETITE & CIRCUIT BREAKER', rightX + 12, boxY + 18, rightW - 24);

    // Appetite progress bar (Weeks used / 6)
    var barX = rightX + 12;
    var barW = rightW - 24;
    var barY = boxY + 34;
    var barH = 16;
    var usedPct = Math.min(100, Math.max(0, modeData.usedPct || 33));

    rRect(ctx, barX, barY, barW, barH, 3);
    ctx.fillStyle = C.paperDeep;
    ctx.fill();
    rRect(ctx, barX, barY, Math.max(12, Math.round(barW * (usedPct / 100))), barH, 3);
    ctx.fillStyle = modeData.isAlert ? C.red : C.navy;
    ctx.fill();

    ctx.fillStyle = C.ink;
    ctx.font = 'bold 11.5px ' + C.serif;
    ctx.fillText(modeData.meterLabel || '', barX, barY + 28, barW);

    // Status bullets
    var bullets = modeData.bullets || [];
    bullets.forEach(function (line, i) {
      var by = boxY + 86 + i * 24;
      rRect(ctx, barX, by - 4, 6, 6, 1.5);
      ctx.fillStyle = (i === bullets.length - 1 && modeData.isAlert) ? C.red : C.gold;
      ctx.fill();
      ctx.fillStyle = C.ink;
      ctx.font = '11px ' + C.sans;
      ctx.fillText(line, barX + 11, by - 1, barW - 12);
    });

    // Bottom verdict pill inside right panel
    rRect(ctx, barX, boxY + 150, barW, 26, 4);
    ctx.fillStyle = modeData.isAlert ? C.red : C.navy;
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10.5px ' + C.sans;
    ctx.fillText(modeData.verdict || '', barX + barW / 2, boxY + 163, barW - 10);
  }

  // Animated Canvas 3: Shape Up (2 Tracks) vs Scrum (Backlog + 2w Sprints)
  var flowMode = 'shapeup';
  var flowPaused = prefersReduced;
  var flowClock = 0;
  var flowLastTs = 0;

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

  function drawFlow(ts) {
    var s = setupCanvas('c4_3', 640, 290);
    if (!s || !D.c4_3) return;
    var ctx = s.ctx, w = s.w;
    var f = D.c4_3[flowMode] || D.c4_3.shapeup;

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
    rRect(ctx, pad, 12, innerW, 30, 4);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.strokeStyle = C.border;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 12px ' + C.serif;
    ctx.fillText(f.header || '', pad + 12, 27, innerW - 24);

    if (flowMode === 'shapeup') {
      // Top track: Shaping -> Betting Table -> (Drops unchosen)
      var gap = 14;
      var boxW = Math.floor((innerW - gap * 3) / 4);
      var bx = [pad, pad + boxW + gap, pad + (boxW + gap) * 2, pad + (boxW + gap) * 3];

      // Shaping box (Track 1)
      rRect(ctx, bx[0], 62, boxW, 74, 5);
      ctx.fillStyle = C.goldBg;
      ctx.fill();
      ctx.strokeStyle = C.gold;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = C.gold;
      ctx.font = 'bold 10.5px ' + C.sans;
      ctx.fillText(f.t1Tag || 'TRACK 1', bx[0] + 10, 79, boxW - 20);
      ctx.fillStyle = C.navy;
      ctx.font = 'bold 12.5px ' + C.serif;
      ctx.fillText(f.shapeTitle || 'Shaping', bx[0] + 10, 99, boxW - 20);
      ctx.fillStyle = C.muted;
      ctx.font = '10.5px ' + C.sans;
      ctx.fillText(f.shapeSub || '', bx[0] + 10, 118, boxW - 20);

      // Betting Table
      rRect(ctx, bx[1], 62, boxW, 74, 5);
      ctx.fillStyle = C.navy;
      ctx.fill();
      ctx.fillStyle = '#F2C97D';
      ctx.font = 'bold 10.5px ' + C.sans;
      ctx.fillText(f.betTag || 'NO BACKLOG', bx[1] + 10, 79, boxW - 20);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 12.5px ' + C.serif;
      ctx.fillText(f.betTitle || 'Betting Table', bx[1] + 10, 99, boxW - 20);
      ctx.fillStyle = '#E5EBF5';
      ctx.font = '10.5px ' + C.sans;
      ctx.fillText(f.betSub || '', bx[1] + 10, 118, boxW - 20);

      // 6-Week Build Cycle (Track 2)
      rRect(ctx, bx[2], 62, boxW, 74, 5);
      ctx.fillStyle = C.navySoft;
      ctx.fill();
      ctx.strokeStyle = C.navy;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = C.navy;
      ctx.font = 'bold 10.5px ' + C.sans;
      ctx.fillText(f.buildTag || 'TRACK 2', bx[2] + 10, 79, boxW - 20);
      ctx.font = 'bold 12.5px ' + C.serif;
      ctx.fillText(f.buildTitle || '6-Week Cycle', bx[2] + 10, 99, boxW - 20);
      ctx.fillStyle = C.muted;
      ctx.font = '10.5px ' + C.sans;
      ctx.fillText(f.buildSub || '', bx[2] + 10, 118, boxW - 20);

      // 2-Week Cool-Down
      rRect(ctx, bx[3], 62, boxW, 74, 5);
      ctx.fillStyle = C.paper;
      ctx.fill();
      ctx.strokeStyle = C.green;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = C.green;
      ctx.font = 'bold 10.5px ' + C.sans;
      ctx.fillText(f.coolTag || 'RECOVERY', bx[3] + 10, 79, boxW - 20);
      ctx.fillStyle = C.navy;
      ctx.font = 'bold 12.5px ' + C.serif;
      ctx.fillText(f.coolTitle || '2w Cool-Down', bx[3] + 10, 99, boxW - 20);
      ctx.fillStyle = C.muted;
      ctx.font = '10.5px ' + C.sans;
      ctx.fillText(f.coolSub || '', bx[3] + 10, 118, boxW - 20);

      drawArrow(ctx, bx[0] + boxW + 2, 99, bx[1] - 2, 99, C.navy);
      drawArrow(ctx, bx[1] + boxW + 2, 99, bx[2] - 2, 99, C.navy);
      drawArrow(ctx, bx[2] + boxW + 2, 99, bx[3] - 2, 99, C.green);

      // Lower branch: Dropped unchosen pitches & Circuit Breaker guard
      rRect(ctx, bx[1], 162, boxW, 56, 4);
      ctx.fillStyle = C.paper;
      ctx.fill();
      ctx.strokeStyle = C.mutedBar;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = C.muted;
      ctx.font = 'bold 10.5px ' + C.sans;
      ctx.fillText(f.dropTitle || 'Unchosen = Dropped', bx[1] + 10, 182, boxW - 20);
      ctx.font = '10px ' + C.sans;
      ctx.fillText(f.dropSub || 'No backlog pile-up', bx[1] + 10, 200, boxW - 20);
      drawArrow(ctx, bx[1] + boxW / 2, 136, bx[1] + boxW / 2, 160, C.mutedBar);

      rRect(ctx, bx[2], 162, boxW, 56, 4);
      ctx.fillStyle = C.redSoft;
      ctx.fill();
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = C.red;
      ctx.font = 'bold 10.5px ' + C.sans;
      ctx.fillText(f.cbTitle || 'Circuit Breaker', bx[2] + 10, 182, boxW - 20);
      ctx.fillStyle = C.ink;
      ctx.font = '10px ' + C.sans;
      ctx.fillText(f.cbSub || 'Missed = Stops by default', bx[2] + 10, 200, boxW - 20);
      drawArrow(ctx, bx[2] + boxW / 2, 136, bx[2] + boxW / 2, 160, C.red);

      // Return loop indicator pill card below cool-down (symmetrical with Dropped & Circuit Breaker)
      drawArrow(ctx, bx[3] + boxW / 2, 136, bx[3] + boxW / 2, 160, C.green);
      rRect(ctx, bx[3], 162, boxW, 56, 4);
      ctx.fillStyle = C.card;
      ctx.fill();
      ctx.strokeStyle = C.green;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = C.green;
      ctx.font = 'bold 10.5px ' + C.sans;
      ctx.textAlign = 'center';
      ctx.fillText(f.nextCycle || '-> Next Bet', bx[3] + boxW / 2, 190, boxW - 16);
      ctx.textAlign = 'left';

      // Animated moving Pitch token across the 4 stages
      var p = (flowClock * 0.28) % 1;
      var tokX = bx[0] + 16 + p * (bx[3] + boxW - bx[0] - 32);
      var tokY = 54;
      ctx.beginPath();
      ctx.arc(tokX, tokY, 6, 0, Math.PI * 2);
      ctx.fillStyle = p < 0.25 ? C.gold : (p < 0.5 ? C.navy : (p < 0.78 ? C.red : C.green));
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Secondary dropped pitch token drifting down
      var dP = (flowClock * 0.45) % 1;
      if (dP > 0.35) {
        ctx.beginPath();
        ctx.arc(bx[1] + boxW / 2, 138 + (dP - 0.35) * 34, 4, 0, Math.PI * 2);
        ctx.fillStyle = C.mutedBar;
        ctx.fill();
      }
    } else {
      // Scrum mode: Central Backlog -> 2-Week Sprints -> Increment + Feedback loop
      var sg = 16;
      var sw = Math.floor((innerW - sg * 2) / 3);
      var sx = [pad, pad + sw + sg, pad + (sw + sg) * 2];

      rRect(ctx, sx[0], 66, sw, 142, 5);
      ctx.fillStyle = C.paper;
      ctx.fill();
      ctx.strokeStyle = C.navyLight;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = C.navy;
      ctx.font = 'bold 11px ' + C.sans;
      ctx.fillText(f.blTag || 'CENTRAL LIST', sx[0] + 12, 84, sw - 24);
      ctx.font = 'bold 13px ' + C.serif;
      ctx.fillText(f.blTitle || 'Product Backlog', sx[0] + 12, 105, sw - 24);

      // Stacked backlog cards visually showing growth
      for (var c = 0; c < 4; c++) {
        rRect(ctx, sx[0] + 12, 122 + c * 19, sw - 24, 15, 3);
        ctx.fillStyle = c === 0 ? C.navySoft : C.paperDeep;
        ctx.fill();
        ctx.strokeStyle = C.border;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = C.muted;
        ctx.font = '9.5px ' + C.sans;
        ctx.fillText((f.blItems && f.blItems[c]) || ('Item #' + (c + 1)), sx[0] + 18, 129.5 + c * 19, sw - 36);
      }

      // 2-Week Sprint box
      rRect(ctx, sx[1], 66, sw, 142, 5);
      ctx.fillStyle = C.navy;
      ctx.fill();
      ctx.fillStyle = '#F2C97D';
      ctx.font = 'bold 11px ' + C.sans;
      ctx.fillText(f.spTag || 'FIXED CADENCE', sx[1] + 12, 84, sw - 24);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 13px ' + C.serif;
      ctx.fillText(f.spTitle || '2-Week Sprint', sx[1] + 12, 105, sw - 24);

      var evs = f.events || ['Planning', 'Daily (15 min)', 'Review', 'Retro'];
      evs.forEach(function (ev, ei) {
        rRect(ctx, sx[1] + 12, 122 + ei * 19, sw - 24, 15, 3);
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '10px ' + C.sans;
        ctx.fillText(ev, sx[1] + 18, 129.5 + ei * 19, sw - 36);
      });

      // Increment & Feedback
      rRect(ctx, sx[2], 66, sw, 142, 5);
      ctx.fillStyle = C.navySoft;
      ctx.fill();
      ctx.strokeStyle = C.green;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = C.green;
      ctx.font = 'bold 11px ' + C.sans;
      ctx.fillText(f.incTag || 'ITERATIVE VALUE', sx[2] + 12, 84, sw - 24);
      ctx.fillStyle = C.navy;
      ctx.font = 'bold 13px ' + C.serif;
      ctx.fillText(f.incTitle || 'Usable Increment', sx[2] + 12, 105, sw - 24);
      ctx.fillStyle = C.ink;
      ctx.font = '11px ' + C.sans;
      ctx.fillText(f.incSub1 || '', sx[2] + 12, 134, sw - 24);
      ctx.fillText(f.incSub2 || '', sx[2] + 12, 154, sw - 24);
      ctx.fillStyle = C.muted;
      ctx.font = '10.5px ' + C.sans;
      ctx.fillText(f.incSub3 || '', sx[2] + 12, 180, sw - 24);

      drawArrow(ctx, sx[0] + sw + 2, 137, sx[1] - 2, 137, C.navy);
      drawArrow(ctx, sx[1] + sw + 2, 137, sx[2] - 2, 137, C.green);

      // Animated sprint cards flowing through
      var sp = (flowClock * 0.34) % 1;
      var cardX = sx[0] + sw * 0.5 + sp * (sx[2] - sx[0]);
      rRect(ctx, cardX - 8, 52, 16, 10, 2);
      ctx.fillStyle = C.gold;
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // Bottom caption strip
    rRect(ctx, pad, 232, innerW, 44, 4);
    ctx.fillStyle = flowMode === 'shapeup' ? C.navySoft : C.paperDeep;
    ctx.fill();
    ctx.strokeStyle = flowMode === 'shapeup' ? C.navy : C.border;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 11.5px ' + C.sans;
    ctx.fillText(f.foot || '', w / 2, 254, innerW - 24);
  }

  // Animated Canvas 4: AI Reality Check (Over-Shaping, Shadow Backlog, Guarded Betting Table)
  var aiMode = 'overshape';
  var aiPaused = prefersReduced;
  var aiClock = 0;
  var aiLastTs = 0;

  function drawAi(ts) {
    var s = setupCanvas('c4_4', 640, 280);
    if (!s || !D.c4_4) return;
    var ctx = s.ctx, w = s.w;
    var f = D.c4_4;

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
    var headTxt = aiMode === 'overshape' ? f.headOvershape : (aiMode === 'backlog' ? f.headBacklog : f.headGuard);
    ctx.fillText(headTxt || '', w / 2, 28, w - pad * 2 - 20);

    // Node 1: AI Input
    rRect(ctx, x1, 64, nW, 124, 5);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = C.gold;
    ctx.font = 'bold 11px ' + C.sans;
    ctx.fillText(f.inTag || '1. AI INPUT', x1 + 10, 84, nW - 20);
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 13px ' + C.serif;
    ctx.fillText(f.inTitle || '', x1 + 10, 108, nW - 20);
    ctx.fillStyle = C.muted;
    ctx.font = '11px ' + C.sans;
    ctx.fillText(f.in1 || '', x1 + 10, 134, nW - 20);
    ctx.fillText(f.in2 || '', x1 + 10, 154, nW - 20);

    // Animated tokens moving x1 -> x2 -> x3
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

    var midTag = aiMode === 'overshape' ? f.osMidTag : (aiMode === 'backlog' ? f.blMidTag : f.gdMidTag);
    var midTitle = aiMode === 'overshape' ? f.osMidTitle : (aiMode === 'backlog' ? f.blMidTitle : f.gdMidTitle);
    var mid1 = aiMode === 'overshape' ? f.os1 : (aiMode === 'backlog' ? f.bl1 : f.gd1);
    var mid2 = aiMode === 'overshape' ? f.os2 : (aiMode === 'backlog' ? f.bl2 : f.gd2);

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

    var outTitle = aiMode === 'overshape' ? f.osOutTitle : (aiMode === 'backlog' ? f.blOutTitle : f.gdOutTitle);
    var out1 = aiMode === 'overshape' ? f.osOut1 : (aiMode === 'backlog' ? f.blOut1 : f.gdOut1);
    var out2 = aiMode === 'overshape' ? f.osOut2 : (aiMode === 'backlog' ? f.blOut2 : f.gdOut2);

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

    // Bottom footer sentence
    var footTxt = aiMode === 'overshape' ? f.footOvershape : (aiMode === 'backlog' ? f.footBacklog : f.footGuard);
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

  document.querySelectorAll('[data-su-mode]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      applySimMode(btn.getAttribute('data-su-mode'));
    });
  });

  var flowSuBtn = document.getElementById('su-flow-shapeup');
  var flowScBtn = document.getElementById('su-flow-scrum');
  var flowPauseBtn = document.getElementById('su-flow-pause');

  if (flowSuBtn && flowScBtn) {
    flowSuBtn.addEventListener('click', function () {
      flowMode = 'shapeup';
      flowSuBtn.setAttribute('aria-pressed', 'true');
      flowScBtn.setAttribute('aria-pressed', 'false');
      drawFlow(performance.now());
    });
    flowScBtn.addEventListener('click', function () {
      flowMode = 'scrum';
      flowSuBtn.setAttribute('aria-pressed', 'false');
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

  var aiOsBtn = document.getElementById('su-ai-overshape');
  var aiBlBtn = document.getElementById('su-ai-backlog');
  var aiGdBtn = document.getElementById('su-ai-guard');
  var aiPauseBtn = document.getElementById('su-ai-pause');

  function setAiMode(mode) {
    aiMode = mode;
    if (aiOsBtn) aiOsBtn.setAttribute('aria-pressed', mode === 'overshape' ? 'true' : 'false');
    if (aiBlBtn) aiBlBtn.setAttribute('aria-pressed', mode === 'backlog' ? 'true' : 'false');
    if (aiGdBtn) aiGdBtn.setAttribute('aria-pressed', mode === 'guard' ? 'true' : 'false');
    drawAi(performance.now());
  }

  if (aiOsBtn) aiOsBtn.addEventListener('click', function () { setAiMode('overshape'); });
  if (aiBlBtn) aiBlBtn.addEventListener('click', function () { setAiMode('backlog'); });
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
