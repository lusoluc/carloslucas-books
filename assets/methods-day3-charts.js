(function () {
  'use strict';

  var dataEl = document.getElementById('ms-day3-data');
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
    navySoft: '#EDF1F8',
    red: '#9B1B20',
    redSoft: '#FBECEE',
    gold: '#9A6B16',
    goldBg: '#FDF6E7',
    ink: '#2B2B2B',
    muted: '#5A5A5A',
    mutedBar: '#9A9285',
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
    var s = setupCanvas('c3_1a', 240, 236);
    if (!s || !D.c3_1a) return;
    var ctx = s.ctx, w = s.w;
    var pad = w < 320 ? 12 : 16;
    var maxBarW = w - pad * 2 - 48;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    D.c3_1a.forEach(function (r, idx) {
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
    var s = setupCanvas('c3_1b', 240, 236);
    if (!s || !D.c3_1b) return;
    var ctx = s.ctx, w = s.w;
    var cfg = D.c3_1b;
    var pad = w < 320 ? 12 : 14;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = C.navy;
    rRect(ctx, pad, 12, 10, 10, 2);
    ctx.fill();
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 11.5px ' + C.sans;
    ctx.fillText(cfg.legFull || '', pad + 15, 17, 108);

    var legX2 = Math.max(pad + 124, Math.round(w * 0.52));
    ctx.fillStyle = C.mutedBar;
    rRect(ctx, legX2, 12, 10, 10, 2);
    ctx.fill();
    ctx.fillStyle = C.muted;
    ctx.fillText(cfg.legPartial || '', legX2 + 15, 17, w - legX2 - pad - 15);

    var barMax = Math.max(84, w - pad * 2 - 42);
    (cfg.rows || []).forEach(function (r, idx) {
      var y = 40 + idx * 45;
      ctx.fillStyle = C.ink;
      ctx.font = 'bold 11.5px ' + C.sans;
      ctx.fillText(r.label, pad, y, w - pad * 2);

      var yA = y + 9;
      rRect(ctx, pad, yA, barMax, 9, 2);
      ctx.fillStyle = C.paperDeep;
      ctx.fill();
      rRect(ctx, pad, yA, Math.max(8, Math.round(barMax * (r.full / 100))), 9, 2);
      ctx.fillStyle = C.navy;
      ctx.fill();
      ctx.fillStyle = C.navy;
      ctx.font = 'bold 11px ' + C.sans;
      ctx.fillText(r.fFull, pad + barMax + 6, yA + 4.5, 38);

      var yN = y + 21;
      rRect(ctx, pad, yN, barMax, 9, 2);
      ctx.fillStyle = C.paperDeep;
      ctx.fill();
      rRect(ctx, pad, yN, Math.max(8, Math.round(barMax * (r.partial / 100))), 9, 2);
      ctx.fillStyle = C.mutedBar;
      ctx.fill();
      ctx.fillStyle = C.muted;
      ctx.font = 'bold 11px ' + C.sans;
      ctx.fillText(r.fPartial, pad + barMax + 6, yN + 4.5, 38);
    });

    rRect(ctx, pad, 179, w - pad * 2, 46, 4);
    ctx.fillStyle = C.redSoft;
    ctx.fill();
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = C.red;
    ctx.font = 'bold 11.5px ' + C.sans;
    ctx.fillText(cfg.calloutTitle || '', pad + 10, 195, w - pad * 2 - 20);
    ctx.fillStyle = C.ink;
    ctx.font = '11.5px ' + C.sans;
    ctx.fillText(cfg.calloutBody || '', pad + 10, 212, w - pad * 2 - 20);
  }

  var currentSimMode = '7030';

  function applySimMode(modeKey) {
    if (!D.simModes || !D.simModes[modeKey]) return;
    currentSimMode = String(modeKey);
    document.querySelectorAll('[data-sb-mode]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-sb-mode') === currentSimMode ? 'true' : 'false');
    });
    var info = D.simModes[currentSimMode];
    if (info && info.kpis) {
      info.kpis.forEach(function (pair, idx) {
        var vEl = document.getElementById('sb-k' + (idx + 1) + '-val');
        var sEl = document.getElementById('sb-k' + (idx + 1) + '-sub');
        if (vEl) vEl.textContent = pair[0];
        if (sEl) sEl.textContent = pair[1];
      });
    }
    draw2();
  }

  function draw2() {
    var s = setupCanvas('c3_2', 540, 260);
    if (!s || !D.c3_2 || !D.simModes) return;
    var ctx = s.ctx, w = s.w;
    var cfg = D.c3_2;
    var modeData = D.simModes[currentSimMode] || D.simModes['7030'];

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
    ctx.font = 'bold 11.5px ' + C.sans;
    ctx.fillText(cfg.topNote || '', w - 26, 29, Math.round(w * 0.36));

    var leftX = 14;
    var leftW = Math.round(w * 0.48);
    var boxY = 58;
    var boxH = 188;

    rRect(ctx, leftX, boxY, leftW, boxH, 4);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.strokeStyle = C.border;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = currentSimMode === 'chaos' ? C.red : C.navy;
    ctx.font = 'bold 12px ' + C.sans;
    ctx.fillText(modeData.leftTitle || '', leftX + 12, boxY + 18, leftW - 24);

    var barX = leftX + 12;
    var barW = leftW - 24;
    var barY = boxY + 34;
    var barH = 26;
    var pPct = modeData.projPct || 70;
    var ePct = modeData.expPct || 30;
    var wPct = modeData.wastePct || 0;

    rRect(ctx, barX, barY, barW, barH, 4);
    ctx.fillStyle = C.card;
    ctx.fill();
    ctx.strokeStyle = C.border;
    ctx.stroke();

    var curX = barX;
    var pW = Math.round(barW * (pPct / 100));
    var eW = Math.round(barW * (ePct / 100));
    var wW = barW - pW - eW;

    if (pW > 0) {
      ctx.fillStyle = C.navy;
      ctx.fillRect(curX, barY, pW, barH);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 11px ' + C.sans;
      ctx.textAlign = 'center';
      if (pW > 42) ctx.fillText(pPct + '%', curX + pW / 2, barY + barH / 2, pW - 6);
      curX += pW;
    }
    if (eW > 0) {
      ctx.fillStyle = C.gold;
      ctx.fillRect(curX, barY, eW, barH);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 11px ' + C.sans;
      ctx.textAlign = 'center';
      if (eW > 36) ctx.fillText(ePct + '%', curX + eW / 2, barY + barH / 2, eW - 6);
      curX += eW;
    }
    if (wW > 0) {
      ctx.fillStyle = C.red;
      ctx.fillRect(curX, barY, wW, barH);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 11px ' + C.sans;
      ctx.textAlign = 'center';
      if (wW > 36) ctx.fillText(wPct + '%', curX + wW / 2, barY + barH / 2, wW - 6);
    }

    var legY = boxY + 72;
    ctx.textAlign = 'left';
    var legends = [
      { col: C.navy, lbl: modeData.legProj || '' },
      { col: C.gold, lbl: modeData.legExp || '' },
      { col: C.red, lbl: modeData.legWaste || '' }
    ];
    legends.forEach(function (lg, i) {
      if (!lg.lbl) return;
      var ly = legY + i * 20;
      rRect(ctx, barX, ly - 5, 10, 10, 2);
      ctx.fillStyle = lg.col;
      ctx.fill();
      ctx.fillStyle = C.ink;
      ctx.font = '11.5px ' + C.sans;
      ctx.fillText(lg.lbl, barX + 16, ly, barW - 18);
    });

    rRect(ctx, barX, boxY + 136, barW, 40, 4);
    ctx.fillStyle = currentSimMode === 'chaos' ? C.redSoft : C.navySoft;
    ctx.fill();
    ctx.strokeStyle = currentSimMode === 'chaos' ? C.red : C.navyLight;
    ctx.stroke();
    ctx.fillStyle = currentSimMode === 'chaos' ? C.red : C.navy;
    ctx.font = 'bold 11.5px ' + C.sans;
    ctx.fillText(modeData.laneRuleTitle || '', barX + 10, boxY + 150, barW - 20);
    ctx.fillStyle = C.ink;
    ctx.font = '11px ' + C.sans;
    ctx.fillText(modeData.laneRuleSub || '', barX + 10, boxY + 166, barW - 20);

    var rightX = leftX + leftW + 14;
    var rightW = w - rightX - 14;
    rRect(ctx, rightX, boxY, rightW, boxH, 4);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.strokeStyle = C.border;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 12px ' + C.sans;
    ctx.fillText(cfg.orderTitle || '', rightX + 12, boxY + 18, rightW - 24);

    var maxSlots = 6;
    var readyCount = modeData.readyCards || 3;
    var slotGap = 6;
    var qX = rightX + 12;
    var qW = rightW - 24;
    var sW = Math.floor((qW - slotGap * (maxSlots - 1)) / maxSlots);
    var sY = boxY + 38;
    var sH = 44;

    for (var i = 0; i < maxSlots; i++) {
      var sx = qX + i * (sW + slotGap);
      var filled = i < readyCount;
      rRect(ctx, sx, sY, sW, sH, 3);
      if (filled) {
        ctx.fillStyle = currentSimMode === 'chaos' ? C.red : (i < 3 ? C.navy : C.navyLight);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.fillRect(sx + 4, sY + 7, sW - 8, 5);
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.font = 'bold 11px ' + C.sans;
        ctx.fillText(String(i + 1), sx + sW / 2, sY + 29);
      } else {
        ctx.fillStyle = C.card;
        ctx.fill();
        ctx.strokeStyle = C.border;
        ctx.setLineDash([3, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    var threshX = qX + 3 * sW + 2.5 * slotGap;
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(threshX, sY - 6);
    ctx.lineTo(threshX, sY + sH + 18);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.textAlign = 'center';
    ctx.fillStyle = C.red;
    ctx.font = 'bold 11px ' + C.sans;
    ctx.fillText(cfg.triggerTag || 'Order Point <= 3', threshX, sY + sH + 28, qW - 8);

    rRect(ctx, qX, boxY + 124, qW, 52, 4);
    ctx.fillStyle = currentSimMode === 'chaos' ? C.redSoft : C.goldBg;
    ctx.fill();
    ctx.strokeStyle = currentSimMode === 'chaos' ? C.red : C.gold;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = currentSimMode === 'chaos' ? C.red : C.gold;
    ctx.font = 'bold 11.5px ' + C.sans;
    ctx.fillText(modeData.orderHead || '', qX + 10, boxY + 141, qW - 20);
    ctx.fillStyle = C.ink;
    ctx.font = '11px ' + C.sans;
    ctx.fillText(modeData.orderLine || '', qX + 10, boxY + 159, qW - 20);
  }

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var flowMode = 'scrumban';
  var flowPaused = !!reduceMotion;
  var flowT = 0;
  var flowLastTs = 0;

  function drawFlow(ts) {
    if (!flowLastTs) flowLastTs = ts;
    var dt = Math.min(0.05, Math.max(0, (ts - flowLastTs) / 1000));
    flowLastTs = ts;
    if (!flowPaused) {
      flowT = (flowT + dt * 0.24) % 1;
    }

    var s = setupCanvas('c3_3', 640, 286);
    if (!s || !D.c3_3) return;
    var ctx = s.ctx, w = s.w;
    var cfg = D.c3_3;

    if (flowMode === 'scrumban' && cfg.scrumban) {
      var sb = cfg.scrumban;
      var m = 14;
      var gap = 10;
      var col1W = Math.round((w - m * 2 - gap * 3) * 0.22);
      var col2W = Math.round((w - m * 2 - gap * 3) * 0.22);
      var col3W = Math.round((w - m * 2 - gap * 3) * 0.37);
      var col4W = w - m * 2 - gap * 3 - col1W - col2W - col3W;

      var x1 = m;
      var x2 = x1 + col1W + gap;
      var x3 = x2 + col2W + gap;
      var x4 = x3 + col3W + gap;
      var topY = 16;
      var colH = 224;

      var cols = [
        { x: x1, w: col1W, title: sb.col1Title || '', sub: sb.col1Sub || '', bg: C.paper, border: C.border },
        { x: x2, w: col2W, title: sb.col2Title || '', sub: sb.col2Sub || '', bg: C.paper, border: C.gold },
        { x: x3, w: col3W, title: sb.col3Title || '', sub: sb.col3Sub || '', bg: C.card, border: C.navy },
        { x: x4, w: col4W, title: sb.col4Title || '', sub: sb.col4Sub || '', bg: C.navySoft, border: C.navy }
      ];

      cols.forEach(function (c, i) {
        rRect(ctx, c.x, topY, c.w, colH, 5);
        ctx.fillStyle = c.bg;
        ctx.fill();
        ctx.strokeStyle = c.border;
        ctx.lineWidth = i >= 1 ? 1.5 : 1;
        ctx.stroke();

        rRect(ctx, c.x, topY, c.w, 32, 5);
        ctx.fillStyle = i === 1 ? C.gold : C.navy;
        ctx.fill();
        ctx.fillRect(c.x, topY + 24, c.w, 8);

        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 11.5px ' + C.sans;
        ctx.fillText(c.title, c.x + 8, topY + 12, c.w - 16);
        ctx.fillStyle = 'rgba(255,255,255,0.84)';
        ctx.font = '10px ' + C.sans;
        ctx.fillText(c.sub, c.x + 8, topY + 24, c.w - 16);
      });

      var buckets = [
        { lbl: sb.b1 || '1-Jahr-Eimer', sub: sb.b1Sub || '', col: C.mutedBar },
        { lbl: sb.b2 || '6-Monate-Eimer', sub: sb.b2Sub || '', col: C.navyLight },
        { lbl: sb.b3 || '3-Monate-Eimer', sub: sb.b3Sub || '', col: C.navy }
      ];
      buckets.forEach(function (bk, i) {
        var bw = col1W - 18 - i * 0;
        var by = topY + 46 + i * 56;
        rRect(ctx, x1 + 9, by, bw, 44, 4);
        ctx.fillStyle = i === 2 ? C.navySoft : C.card;
        ctx.fill();
        ctx.strokeStyle = bk.col;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.textAlign = 'left';
        ctx.fillStyle = bk.col;
        ctx.font = 'bold 11px ' + C.sans;
        ctx.fillText(bk.lbl, x1 + 16, by + 15, bw - 14);
        ctx.fillStyle = C.muted;
        ctx.font = '10.5px ' + C.sans;
        ctx.fillText(bk.sub, x1 + 16, by + 31, bw - 14);
      });

      var pulse = flowPaused ? 0 : Math.sin(flowT * Math.PI * 2);
      var readyCards = [
        { lbl: sb.r1 || 'Launch-Plan', ai: false },
        { lbl: sb.r2 || 'KI-Sortierung', ai: true },
        { lbl: sb.r3 || 'Freigabe #3', ai: false }
      ];
      readyCards.forEach(function (rc, idx) {
        var ry = topY + 46 + idx * 42;
        var shift = (!flowPaused && idx === 2) ? pulse * 2 : 0;
        rRect(ctx, x2 + 9, ry + shift, col2W - 18, 34, 4);
        ctx.fillStyle = rc.ai ? C.goldBg : C.card;
        ctx.fill();
        ctx.strokeStyle = rc.ai ? C.gold : C.navy;
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.textAlign = 'left';
        ctx.fillStyle = rc.ai ? C.gold : C.navy;
        ctx.font = 'bold 11px ' + C.sans;
        ctx.fillText(rc.lbl, x2 + 15, ry + 17 + shift, col2W - (rc.ai ? 52 : 30));
        if (rc.ai) {
          rRect(ctx, x2 + col2W - 35, ry + 8 + shift, 22, 17, 3);
          ctx.fillStyle = C.gold;
          ctx.fill();
          ctx.textAlign = 'center';
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 9.5px ' + C.sans;
          ctx.fillText(sb.aiBadge || 'KI', x2 + col2W - 24, ry + 16.5 + shift);
        }
      });

      rRect(ctx, x2 + 9, topY + 174, col2W - 18, 38, 4);
      ctx.fillStyle = pulse > 0.3 ? C.redSoft : C.goldBg;
      ctx.fill();
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = C.red;
      ctx.font = 'bold 10.5px ' + C.sans;
      ctx.fillText(sb.triggerPill || 'Trigger <= 3', x2 + col2W / 2, topY + 188, col2W - 24);
      ctx.fillStyle = C.ink;
      ctx.font = '10px ' + C.sans;
      ctx.fillText(sb.triggerAct || 'Nachfüllen!', x2 + col2W / 2, topY + 202, col2W - 24);

      var laneTop1 = topY + 42;
      var laneH1 = 84;
      rRect(ctx, x3 + 8, laneTop1, col3W - 16, laneH1, 4);
      ctx.fillStyle = C.navySoft;
      ctx.fill();
      ctx.strokeStyle = C.navyLight;
      ctx.stroke();
      ctx.textAlign = 'left';
      ctx.fillStyle = C.navy;
      ctx.font = 'bold 11px ' + C.sans;
      ctx.fillText(sb.lane1Title || '', x3 + 15, laneTop1 + 14, col3W - 76);

      rRect(ctx, x3 + col3W - 60, laneTop1 + 6, 46, 16, 3);
      ctx.fillStyle = C.navy;
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 10px ' + C.sans;
      ctx.fillText(sb.lane1Limit || 'WIP 3', x3 + col3W - 37, laneTop1 + 14, 42);

      var pCards = [sb.p1 || 'Messe', sb.p2 || 'Seite', sb.p3 || 'Texte'];
      var pCardW = Math.floor((col3W - 36 - 12) / 3);
      pCards.forEach(function (pl, i) {
        var gx = flowPaused ? 0 : Math.sin((flowT + i * 0.25) * Math.PI * 2) * 3;
        var px = x3 + 14 + i * (pCardW + 6) + gx;
        rRect(ctx, px, laneTop1 + 30, pCardW, 40, 3);
        ctx.fillStyle = C.card;
        ctx.fill();
        ctx.strokeStyle = C.navy;
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = C.navy;
        ctx.font = 'bold 10.5px ' + C.sans;
        ctx.fillText(pl, px + pCardW / 2, laneTop1 + 50, pCardW - 8);
      });

      var laneTop2 = laneTop1 + laneH1 + 10;
      var laneH2 = 76;
      rRect(ctx, x3 + 8, laneTop2, col3W - 16, laneH2, 4);
      ctx.fillStyle = C.redSoft;
      ctx.fill();
      ctx.strokeStyle = C.red;
      ctx.stroke();
      ctx.textAlign = 'left';
      ctx.fillStyle = C.red;
      ctx.font = 'bold 11px ' + C.sans;
      ctx.fillText(sb.lane2Title || '', x3 + 15, laneTop2 + 14, col3W - 76);

      rRect(ctx, x3 + col3W - 60, laneTop2 + 6, 46, 16, 3);
      ctx.fillStyle = C.red;
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 10px ' + C.sans;
      ctx.fillText(sb.lane2Limit || 'WIP 2', x3 + col3W - 37, laneTop2 + 14, 42);

      var eCards = [sb.e1 || 'Presse', sb.e2 || 'Vertrieb'];
      var eCardW = Math.floor((col3W - 36 - 8) / 2);
      eCards.forEach(function (elbl, i) {
        var gx = flowPaused ? 0 : Math.cos((flowT + i * 0.3) * Math.PI * 2) * 3;
        var ex = x3 + 14 + i * (eCardW + 8) + gx;
        rRect(ctx, ex, laneTop2 + 30, eCardW, 34, 3);
        ctx.fillStyle = C.card;
        ctx.fill();
        ctx.strokeStyle = C.red;
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = C.red;
        ctx.font = 'bold 10.5px ' + C.sans;
        ctx.fillText(elbl, ex + eCardW / 2, laneTop2 + 47, eCardW - 8);
      });

      var dItems = [sb.d1 || 'Live ✓', sb.d2 || 'Gelöst ✓', sb.d3 || 'Fertig ✓'];
      dItems.forEach(function (dl, i) {
        var dy = topY + 48 + i * 52;
        rRect(ctx, x4 + 8, dy, col4W - 16, 38, 4);
        ctx.fillStyle = C.card;
        ctx.fill();
        ctx.strokeStyle = C.navy;
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = C.navy;
        ctx.font = 'bold 10.5px ' + C.sans;
        ctx.fillText(dl, x4 + col4W / 2, dy + 19, col4W - 22);
      });

      [x1 + col1W, x2 + col2W, x3 + col3W].forEach(function (ax) {
        ctx.fillStyle = C.red;
        ctx.textAlign = 'center';
        ctx.font = 'bold 13px ' + C.sans;
        ctx.fillText('\u2192', ax + gap / 2, topY + 120);
      });

      ctx.textAlign = 'center';
      ctx.fillStyle = C.muted;
      ctx.font = 'bold 11.5px ' + C.sans;
      ctx.fillText(sb.footNote || '', w / 2, 264, w - 28);
    } else if (cfg.scrum) {
      var sc = cfg.scrum;
      var sx1 = 16;
      var sw1 = Math.round(w * 0.24);
      var sx2 = sx1 + sw1 + 16;
      var sw2 = Math.round(w * 0.48);
      var sx3 = sx2 + sw2 + 16;
      var sw3 = w - sx3 - 16;

      rRect(ctx, sx1, 20, sw1, 214, 5);
      ctx.fillStyle = C.paper;
      ctx.fill();
      ctx.strokeStyle = C.border;
      ctx.stroke();
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = C.navy;
      ctx.font = 'bold 12px ' + C.serif;
      ctx.fillText(sc.col1Title || '', sx1 + 10, 40, sw1 - 20);
      ctx.fillStyle = C.muted;
      ctx.font = '11px ' + C.sans;
      ctx.fillText(sc.col1Sub || '', sx1 + 10, 58, sw1 - 20);

      for (var b = 0; b < 3; b++) {
        var bY = 78 + b * 44;
        rRect(ctx, sx1 + 10, bY, sw1 - 20, 34, 4);
        ctx.fillStyle = C.card;
        ctx.fill();
        ctx.strokeStyle = C.border;
        ctx.stroke();
        ctx.fillStyle = C.navy;
        ctx.font = 'bold 11px ' + C.sans;
        ctx.fillText((sc.backlogItem || 'Projekt') + ' #' + (b + 1), sx1 + 18, bY + 17, sw1 - 36);
      }

      rRect(ctx, sx2, 20, sw2, 146, 5);
      ctx.fillStyle = C.redSoft;
      ctx.fill();
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = C.red;
      ctx.font = 'bold 11px ' + C.sans;
      ctx.fillText(sc.boxTag || '', sx2 + 12, 38, sw2 - 24);
      ctx.fillStyle = C.navy;
      ctx.font = 'bold 13px ' + C.serif;
      ctx.fillText(sc.boxTitle || '', sx2 + 12, 58, sw2 - 24);
      ctx.fillStyle = C.muted;
      ctx.font = '11px ' + C.sans;
      ctx.fillText(sc.boxSub || '', sx2 + 12, 76, sw2 - 24);

      for (var u = 0; u < 3; u++) {
        var uy = 94 + u * 21;
        var shiftU = flowPaused ? 0 : Math.sin((flowT * 2 + u) * Math.PI) * 4;
        rRect(ctx, sx2 + 12 + shiftU, uy, sw2 - 24, 17, 3);
        ctx.fillStyle = u === 1 ? C.red : C.navy;
        ctx.fill();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 10px ' + C.sans;
        ctx.fillText(u === 1 ? (sc.intruder || 'Eil-Eskalation!') : (sc.sprintTask || 'Sprint-Arbeit'), sx2 + sw2 / 2 + shiftU, uy + 8.5, sw2 - 36);
      }

      rRect(ctx, sx2, 178, sw2, 56, 4);
      ctx.fillStyle = C.goldBg;
      ctx.fill();
      ctx.strokeStyle = C.gold;
      ctx.stroke();
      ctx.textAlign = 'left';
      ctx.fillStyle = C.gold;
      ctx.font = 'bold 11.5px ' + C.sans;
      ctx.fillText(sc.warnTitle || '', sx2 + 10, 197, sw2 - 20);
      ctx.fillStyle = C.ink;
      ctx.font = '11px ' + C.sans;
      ctx.fillText(sc.warnBody || '', sx2 + 10, 215, sw2 - 20);

      rRect(ctx, sx3, 20, sw3, 214, 5);
      ctx.fillStyle = C.paper;
      ctx.fill();
      ctx.strokeStyle = C.border;
      ctx.stroke();
      ctx.fillStyle = C.navy;
      ctx.font = 'bold 12px ' + C.serif;
      ctx.fillText(sc.col3Title || '', sx3 + 10, 40, sw3 - 20);
      ctx.fillStyle = C.red;
      ctx.font = '11px ' + C.sans;
      ctx.fillText(sc.col3Sub || '', sx3 + 10, 58, sw3 - 20);

      [sc.outHalf || 'Halbfertig', sc.outWait || 'Verschoben'].forEach(function (ol, idx) {
        var oy = 84 + idx * 54;
        rRect(ctx, sx3 + 10, oy, sw3 - 20, 40, 4);
        ctx.fillStyle = C.card;
        ctx.fill();
        ctx.strokeStyle = C.red;
        ctx.setLineDash([4, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = C.red;
        ctx.font = 'bold 11px ' + C.sans;
        ctx.fillText(ol, sx3 + 16, oy + 20, sw3 - 32);
      });

      ctx.textAlign = 'center';
      ctx.fillStyle = C.red;
      ctx.font = 'bold 11.5px ' + C.sans;
      ctx.fillText(sc.footNote || '', w / 2, 264, w - 28);
    }
  }

  var aiMode = 'trigger';
  var aiPaused = !!reduceMotion;
  var aiLastTs = 0;
  var aiParticles = [];
  for (var i = 0; i < 16; i++) {
    aiParticles.push({
      t: (i / 16) + ((i % 3) * 0.02),
      lane: i % 3,
      speed: 0.21 + (i % 4) * 0.025
    });
  }

  function drawAi(ts) {
    if (!aiLastTs) aiLastTs = ts;
    var dt = Math.min(0.05, Math.max(0, (ts - aiLastTs) / 1000));
    aiLastTs = ts;
    if (!aiPaused) {
      aiParticles.forEach(function (p) {
        var mult = 1;
        if (aiMode === 'trigger' || aiMode === 'cherry') {
          if (p.t < 0.35) mult = 1.6;
          else if (p.t >= 0.35 && p.t < 0.68) mult = 0.26;
          else mult = 0.72;
        } else {
          mult = (p.lane === 2 && p.t > 0.42) ? 1.2 : 0.92;
        }
        p.t = (p.t + p.speed * mult * dt) % 1;
      });
    }

    var s = setupCanvas('c3_4', 640, 264);
    if (!s || !D.c3_4) return;
    var ctx = s.ctx, w = s.w;
    var f = D.c3_4;

    var nW = Math.round(w * 0.24);
    var x1 = 16;
    var x2 = Math.round(w * 0.38);
    var x3 = w - nW - 16;
    var isWarn = aiMode !== 'guard';

    [86, 120, 154].forEach(function (ly, lIdx) {
      ctx.beginPath();
      ctx.moveTo(x1 + nW, ly);
      ctx.bezierCurveTo(x1 + nW + 30, ly, x2 - 30, 120, x2, 120);
      ctx.strokeStyle = isWarn ? 'rgba(155, 27, 32, 0.24)' : 'rgba(27, 42, 74, 0.22)';
      ctx.lineWidth = isWarn ? 3 : 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x2 + nW, 120);
      ctx.bezierCurveTo(x2 + nW + 30, 120, x3 - 30, ly, x3, ly);
      ctx.strokeStyle = (isWarn && lIdx === 1) ? 'rgba(155, 27, 32, 0.3)' : 'rgba(27, 42, 74, 0.22)';
      ctx.lineWidth = isWarn ? 1.5 : 2.5;
      ctx.stroke();
    });

    aiParticles.forEach(function (p) {
      var laneY = p.lane === 0 ? 86 : (p.lane === 1 ? 120 : 154);
      if (aiMode === 'guard' && p.lane === 2 && p.t > 0.38) {
        var ft = (p.t - 0.38) / 0.25;
        if (ft <= 1) {
          ctx.beginPath();
          ctx.arc(x2 + nW * 0.5, 164 + ft * 42, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = C.muted;
          ctx.fill();
        }
        return;
      }

      var px, py;
      if (p.t < 0.38) {
        var u = p.t / 0.38;
        px = (x1 + nW) + u * (x2 - (x1 + nW));
        py = laneY + (120 - laneY) * u;
      } else if (p.t < 0.62) {
        var m = (p.t - 0.38) / 0.24;
        px = x2 + m * nW;
        py = 120 + Math.sin(m * Math.PI * 2 + p.lane) * (isWarn ? 11 : 4);
      } else {
        var r = (p.t - 0.62) / 0.38;
        px = (x2 + nW) + r * (x3 - (x2 + nW));
        py = 120 + (laneY - 120) * r;
      }

      ctx.beginPath();
      ctx.arc(px, py, isWarn ? 3.8 : 3.4, 0, Math.PI * 2);
      ctx.fillStyle = isWarn ? C.red : (p.lane === 0 ? C.navy : C.gold);
      ctx.fill();
    });

    rRect(ctx, x1, 62, nW, 114, 5);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = C.gold;
    ctx.font = 'bold 11.5px ' + C.sans;
    ctx.fillText(f.srcTag, x1 + 10, 82, nW - 20);
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 13px ' + C.serif;
    ctx.fillText(f.srcTitle, x1 + 10, 106, nW - 20);
    ctx.fillStyle = C.muted;
    ctx.font = '11.5px ' + C.sans;
    ctx.fillText(isWarn ? f.srcWarn1 : f.srcSafe1, x1 + 10, 130, nW - 20);
    ctx.fillText(isWarn ? f.srcWarn2 : f.srcSafe2, x1 + 10, 150, nW - 20);

    var midTag = aiMode === 'trigger' ? f.trMidTag : (aiMode === 'cherry' ? f.chMidTag : f.gdMidTag);
    var midTitle = aiMode === 'trigger' ? f.trMidTitle : (aiMode === 'cherry' ? f.chMidTitle : f.gdMidTitle);
    var mid1 = aiMode === 'trigger' ? f.trMid1 : (aiMode === 'cherry' ? f.chMid1 : f.gd1);
    var mid2 = aiMode === 'trigger' ? f.trMid2 : (aiMode === 'cherry' ? f.chMid2 : f.gd2);
    var footTxt = aiMode === 'trigger' ? f.footTrigger : (aiMode === 'cherry' ? f.footCherry : f.footGuard);

    rRect(ctx, x2, 58, nW, 122, 5);
    ctx.fillStyle = isWarn ? C.redSoft : C.navy;
    ctx.fill();
    ctx.strokeStyle = isWarn ? C.red : C.navy;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = isWarn ? C.red : '#F2C97D';
    ctx.font = 'bold 11.5px ' + C.sans;
    ctx.fillText(midTag, x2 + 10, 79, nW - 20);
    ctx.fillStyle = isWarn ? C.red : '#FFFFFF';
    ctx.font = 'bold 13px ' + C.serif;
    ctx.fillText(midTitle, x2 + 10, 104, nW - 20);
    ctx.fillStyle = isWarn ? C.ink : '#E5EBF5';
    ctx.font = '11.5px ' + C.sans;
    ctx.fillText(mid1, x2 + 10, 129, nW - 20);
    ctx.fillText(mid2, x2 + 10, 149, nW - 20);

    ctx.textAlign = 'center';
    ctx.fillStyle = isWarn ? C.red : C.muted;
    ctx.font = 'bold 11.5px ' + C.sans;
    ctx.fillText(footTxt, w / 2, 232, w - 32);

    var outTitle = aiMode === 'trigger' ? f.trOutTitle : (aiMode === 'cherry' ? f.chOutTitle : f.gdOutTitle);
    var out1 = aiMode === 'trigger' ? f.trOut1 : (aiMode === 'cherry' ? f.chOut1 : f.gdOut1);
    var out2 = aiMode === 'trigger' ? f.trOut2 : (aiMode === 'cherry' ? f.chOut2 : f.gdOut2);

    rRect(ctx, x3, 62, nW, 114, 5);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.strokeStyle = isWarn ? C.border : C.navy;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = isWarn ? C.muted : C.navy;
    ctx.font = 'bold 11.5px ' + C.sans;
    ctx.fillText(f.outTag, x3 + 10, 82, nW - 20);
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 13px ' + C.serif;
    ctx.fillText(outTitle, x3 + 10, 106, nW - 20);
    ctx.fillStyle = C.muted;
    ctx.font = '11.5px ' + C.sans;
    ctx.fillText(out1, x3 + 10, 130, nW - 20);
    ctx.fillText(out2, x3 + 10, 150, nW - 20);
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

  document.querySelectorAll('[data-sb-mode]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      applySimMode(btn.getAttribute('data-sb-mode'));
    });
  });

  var flowSbBtn = document.getElementById('sb-flow-scrumban');
  var flowScBtn = document.getElementById('sb-flow-scrum');
  var flowPauseBtn = document.getElementById('sb-flow-pause');

  if (flowSbBtn && flowScBtn) {
    flowSbBtn.addEventListener('click', function () {
      flowMode = 'scrumban';
      flowSbBtn.setAttribute('aria-pressed', 'true');
      flowScBtn.setAttribute('aria-pressed', 'false');
      drawFlow(performance.now());
    });
    flowScBtn.addEventListener('click', function () {
      flowMode = 'scrum';
      flowSbBtn.setAttribute('aria-pressed', 'false');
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

  var aiTriggerBtn = document.getElementById('sb-ai-trigger');
  var aiCherryBtn = document.getElementById('sb-ai-cherry');
  var aiGuardBtn = document.getElementById('sb-ai-guard');
  var aiPauseBtn = document.getElementById('sb-ai-pause');

  function setAiMode(mode) {
    aiMode = mode;
    if (aiTriggerBtn) aiTriggerBtn.setAttribute('aria-pressed', mode === 'trigger' ? 'true' : 'false');
    if (aiCherryBtn) aiCherryBtn.setAttribute('aria-pressed', mode === 'cherry' ? 'true' : 'false');
    if (aiGuardBtn) aiGuardBtn.setAttribute('aria-pressed', mode === 'guard' ? 'true' : 'false');
    drawAi(performance.now());
  }

  if (aiTriggerBtn) aiTriggerBtn.addEventListener('click', function () { setAiMode('trigger'); });
  if (aiCherryBtn) aiCherryBtn.addEventListener('click', function () { setAiMode('cherry'); });
  if (aiGuardBtn) aiGuardBtn.addEventListener('click', function () { setAiMode('guard'); });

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
