(function () {
  'use strict';

  var dataEl = document.getElementById('ms-day2-data');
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
    var s = setupCanvas('c2_1a', 240, 236);
    if (!s || !D.c2_1a) return;
    var ctx = s.ctx, w = s.w;
    var pad = w < 320 ? 12 : 16;
    var maxBarW = w - pad * 2 - 48;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    D.c2_1a.forEach(function (r, idx) {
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
    var s = setupCanvas('c2_1b', 240, 236);
    if (!s || !D.c2_1b) return;
    var ctx = s.ctx, w = s.w;
    var cfg = D.c2_1b;
    var pad = w < 320 ? 12 : 14;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = C.navy;
    rRect(ctx, pad, 12, 10, 10, 2);
    ctx.fill();
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 11.5px ' + C.sans;
    ctx.fillText(cfg.legAgile || '', pad + 15, 17, 102);

    var legX2 = Math.max(pad + 118, Math.round(w * 0.50));
    ctx.fillStyle = C.mutedBar;
    rRect(ctx, legX2, 12, 10, 10, 2);
    ctx.fill();
    ctx.fillStyle = C.muted;
    ctx.fillText(cfg.legNon || '', legX2 + 15, 17, w - legX2 - pad - 15);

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
      rRect(ctx, pad, yA, Math.max(8, Math.round(barMax * (r.agile / 100))), 9, 2);
      ctx.fillStyle = C.navy;
      ctx.fill();
      ctx.fillStyle = C.navy;
      ctx.font = 'bold 11px ' + C.sans;
      ctx.fillText(r.fAgile, pad + barMax + 6, yA + 4.5, 38);

      var yN = y + 21;
      rRect(ctx, pad, yN, barMax, 9, 2);
      ctx.fillStyle = C.paperDeep;
      ctx.fill();
      rRect(ctx, pad, yN, Math.max(8, Math.round(barMax * (r.non / 100))), 9, 2);
      ctx.fillStyle = C.mutedBar;
      ctx.fill();
      ctx.fillStyle = C.muted;
      ctx.font = 'bold 11px ' + C.sans;
      ctx.fillText(r.fNon, pad + barMax + 6, yN + 4.5, 38);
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

  var currentWip = '18';

  function applyWip(wipKey) {
    if (!D.littlesLaw || !D.littlesLaw[wipKey]) return;
    currentWip = String(wipKey);
    document.querySelectorAll('[data-wip]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-wip') === currentWip ? 'true' : 'false');
    });
    var info = D.littlesLaw[currentWip];
    if (info && info.kpis) {
      info.kpis.forEach(function (pair, idx) {
        var vEl = document.getElementById('ll-k' + (idx + 1) + '-val');
        var sEl = document.getElementById('ll-k' + (idx + 1) + '-sub');
        if (vEl) vEl.textContent = pair[0];
        if (sEl) sEl.textContent = pair[1];
      });
    }
    draw2();
  }

  function draw2() {
    var s = setupCanvas('c2_2', 560, 256);
    if (!s || !D.c2_2) return;
    var ctx = s.ctx, w = s.w;
    var cfg = D.c2_2;
    var wipNum = parseInt(currentWip, 10) || 18;

    rRect(ctx, 14, 12, w - 28, 34, 4);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.strokeStyle = C.border;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 13px ' + C.serif;
    ctx.fillText(cfg.formula || '', 26, 29, Math.round(w * 0.56));

    ctx.textAlign = 'right';
    ctx.fillStyle = C.muted;
    ctx.font = 'bold 11.5px ' + C.sans;
    ctx.fillText(cfg.throughputNote || '', w - 26, 29, Math.round(w * 0.36));

    var leftX = 14;
    var leftW = Math.round(w * 0.43);
    var leftY = 58;
    var leftH = 184;

    rRect(ctx, leftX, leftY, leftW, leftH, 4);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.strokeStyle = C.border;
    ctx.stroke();

    var activeTone = wipNum === 18 ? C.red : (wipNum === 12 ? C.gold : C.navy);
    ctx.textAlign = 'left';
    ctx.fillStyle = activeTone;
    ctx.font = 'bold 12px ' + C.sans;
    ctx.fillText((cfg.leftTitleFmt || 'WIP: {n}').replace('{n}', String(wipNum)), leftX + 12, leftY + 18, leftW - 24);

    var cols = 6;
    var rows = 3;
    var padIn = 12;
    var gap = 6;
    var cardW = Math.floor((leftW - padIn * 2 - gap * (cols - 1)) / cols);
    var cardH = 32;
    var startY = leftY + 34;

    for (var i = 0; i < 18; i++) {
      var colIdx = i % cols;
      var rowIdx = Math.floor(i / cols);
      var cx = leftX + padIn + colIdx * (cardW + gap);
      var cy = startY + rowIdx * (cardH + gap);
      var isFilled = i < wipNum;

      rRect(ctx, cx, cy, cardW, cardH, 3);
      if (isFilled) {
        ctx.fillStyle = activeTone;
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.fillRect(cx + 3, cy + 5, cardW - 6, 4);
      } else {
        ctx.fillStyle = C.card;
        ctx.fill();
        ctx.strokeStyle = C.border;
        ctx.setLineDash([3, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    ctx.fillStyle = C.muted;
    ctx.font = '11.5px ' + C.sans;
    ctx.fillText(cfg.queueCaption || '', leftX + 12, leftY + leftH - 16, leftW - 24);

    var rightX = leftX + leftW + 18;
    var rightW = w - rightX - 14;
    ctx.textAlign = 'left';
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 12px ' + C.sans;
    ctx.fillText(cfg.rightTitle || '', rightX, leftY + 10, rightW);

    (cfg.rows || []).forEach(function (row, idx) {
      var ry = leftY + 26 + idx * 53;
      var isActive = row.wip === wipNum;
      var rCol = toneColor(row.tone);

      rRect(ctx, rightX, ry, rightW, 46, 4);
      ctx.fillStyle = isActive ? (row.tone === 'red' ? C.redSoft : (row.tone === 'gold' ? C.goldBg : '#EDF1F8')) : C.paper;
      ctx.fill();
      ctx.strokeStyle = isActive ? rCol : C.border;
      ctx.lineWidth = isActive ? 2 : 1;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = isActive ? rCol : C.ink;
      ctx.font = 'bold 12px ' + C.sans;
      ctx.fillText(row.label, rightX + 10, ry + 15, rightW - 108);

      ctx.textAlign = 'right';
      ctx.fillStyle = rCol;
      ctx.font = 'bold 13.5px ' + C.serif;
      ctx.fillText(row.fmt, rightX + rightW - 10, ry + 15, 92);

      var bMax = rightW - 20;
      var by = ry + 28;
      rRect(ctx, rightX + 10, by, bMax, 9, 2);
      ctx.fillStyle = C.card;
      ctx.fill();
      rRect(ctx, rightX + 10, by, Math.max(12, Math.round(bMax * (row.cycle / 3.2))), 9, 2);
      ctx.fillStyle = rCol;
      ctx.fill();
    });
  }

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var flowMode = 'kanban';
  var flowPaused = !!reduceMotion;
  var flowT = 0;
  var flowRaf = null;
  var flowLastTs = 0;

  function drawFlow(ts) {
    if (!flowLastTs) flowLastTs = ts;
    var dt = Math.min(0.05, Math.max(0, (ts - flowLastTs) / 1000));
    flowLastTs = ts;
    if (!flowPaused) {
      flowT = (flowT + dt * 0.28) % 1;
    }

    var s = setupCanvas('c2_3', 640, 276);
    if (!s || !D.c2_3) return;
    var ctx = s.ctx, w = s.w;
    var cfg = D.c2_3;

    if (flowMode === 'kanban' && cfg.kanban) {
      var kb = cfg.kanban;
      var colGap = 12;
      var margin = 16;
      var colW = Math.floor((w - margin * 2 - colGap * 3) / 4);
      var colTop = 18;
      var colH = 212;

      (kb.cols || []).forEach(function (title, i) {
        var cx = margin + i * (colW + colGap);
        rRect(ctx, cx, colTop, colW, colH, 5);
        ctx.fillStyle = i === 3 ? '#EDF1F8' : C.paper;
        ctx.fill();
        ctx.strokeStyle = i === 1 || i === 2 ? C.navy : C.border;
        ctx.lineWidth = i === 1 || i === 2 ? 1.6 : 1;
        ctx.stroke();

        rRect(ctx, cx, colTop, colW, 30, 5);
        ctx.fillStyle = i === 0 ? C.navyLight : (i === 3 ? C.navy : C.navy);
        ctx.fill();
        ctx.fillRect(cx, colTop + 22, colW, 8);

        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 11.5px ' + C.sans;
        var hasLim = kb.limits && kb.limits[i];
        ctx.fillText(title, cx + 9, colTop + 15, colW - (hasLim ? 58 : 16));

        if (hasLim) {
          rRect(ctx, cx + colW - 50, colTop + 6, 43, 18, 3);
          ctx.fillStyle = '#F2C97D';
          ctx.fill();
          ctx.textAlign = 'center';
          ctx.fillStyle = C.navy;
          ctx.font = 'bold 10.5px ' + C.sans;
          ctx.fillText(kb.limits[i], cx + colW - 28.5, colTop + 15, 39);
        }
      });

      var cardSpecs = [
        { col: 0, slot: 0, label: kb.card1 || 'Kampagne A', tone: C.navy, ai: false },
        { col: 0, slot: 1, label: kb.aiCard || 'KI-Entwurf', tone: C.gold, ai: true },
        { col: 1, slot: 0, label: kb.card2 || 'Messe-Plan', tone: C.navy, ai: false },
        { col: 1, slot: 1, label: kb.card3 || 'Briefing', tone: C.navy, ai: false },
        { col: 1, slot: 2, label: kb.urgentTag || 'Eilauftrag', tone: C.red, urgent: true },
        { col: 2, slot: 0, label: kb.card4 || 'Freigabe', tone: C.navyLight, ai: false },
        { col: 2, slot: 1, label: kb.card5 || 'Check', tone: C.navyLight, ai: true },
        { col: 3, slot: 0, label: kb.done1 || 'Live ✓', tone: C.navy, done: true },
        { col: 3, slot: 1, label: kb.done2 || 'Live ✓', tone: C.navy, done: true }
      ];

      cardSpecs.forEach(function (c, idx) {
        var cx = margin + c.col * (colW + colGap) + 10;
        var baseY = colTop + 44 + c.slot * 46;
        var glideX = 0;
        var glideY = 0;
        if (!flowPaused) {
          var phase = (flowT + idx * 0.14) % 1;
          if (c.col === 1 && c.slot === 2 && phase < 0.35) {
            glideX = -(1 - phase / 0.35) * 14;
          } else {
            glideX = Math.sin(phase * Math.PI * 2) * 3;
          }
        }
        var cw = colW - 20;
        var ch = 36;
        rRect(ctx, cx + glideX, baseY + glideY, cw, ch, 4);
        ctx.fillStyle = c.urgent ? C.redSoft : (c.ai ? C.goldBg : C.card);
        ctx.fill();
        ctx.strokeStyle = c.urgent ? C.red : (c.ai ? C.gold : C.border);
        ctx.lineWidth = c.urgent || c.ai ? 1.5 : 1;
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.fillStyle = c.urgent ? C.red : (c.ai ? C.gold : C.navy);
        ctx.font = 'bold 11.5px ' + C.sans;
        ctx.fillText(c.label, cx + glideX + 8, baseY + 18, cw - (c.ai ? 34 : 16));

        if (c.ai) {
          rRect(ctx, cx + glideX + cw - 28, baseY + 9, 22, 17, 3);
          ctx.fillStyle = C.gold;
          ctx.fill();
          ctx.textAlign = 'center';
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 10px ' + C.sans;
          ctx.fillText(kb.aiBadge || 'KI', cx + glideX + cw - 17, baseY + 18);
        }
      });

      for (var ar = 0; ar < 3; ar++) {
        var ax = margin + (ar + 1) * colW + ar * colGap + 2;
        ctx.fillStyle = C.red;
        ctx.textAlign = 'center';
        ctx.font = 'bold 13px ' + C.sans;
        ctx.fillText('\u2192', ax + 4, colTop + 110);
      }

      ctx.textAlign = 'center';
      ctx.fillStyle = C.muted;
      ctx.font = 'bold 11.5px ' + C.sans;
      ctx.fillText(kb.footNote || '', w / 2, 254, w - 32);
    } else if (cfg.scrum) {
      var sc = cfg.scrum;
      var x1 = 16;
      var w1 = Math.round(w * 0.23);
      var x2 = x1 + w1 + 18;
      var w2 = Math.round(w * 0.46);
      var x3 = x2 + w2 + 18;
      var w3 = w - x3 - 16;

      rRect(ctx, x1, 24, w1, 200, 5);
      ctx.fillStyle = C.paper;
      ctx.fill();
      ctx.strokeStyle = C.border;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = C.navy;
      ctx.font = 'bold 12px ' + C.serif;
      ctx.fillText(sc.col1Title || '', x1 + 10, 44, w1 - 20);
      ctx.fillStyle = C.muted;
      ctx.font = '11px ' + C.sans;
      ctx.fillText(sc.col1Sub || '', x1 + 10, 62, w1 - 20);

      for (var b = 0; b < 3; b++) {
        var by = 82 + b * 40;
        rRect(ctx, x1 + 10, by, w1 - 20, 30, 3);
        ctx.fillStyle = b === 0 ? C.goldBg : C.card;
        ctx.fill();
        ctx.strokeStyle = b === 0 ? C.gold : C.border;
        ctx.stroke();
        ctx.fillStyle = b === 0 ? C.gold : C.navy;
        ctx.font = 'bold 11px ' + C.sans;
        ctx.fillText(b === 0 ? (sc.aiItem || 'KI-Vorschlag') : (sc.backlogItem || 'Thema #' + b), x1 + 17, by + 15, w1 - 34);
      }

      rRect(ctx, x2, 18, w2, 152, 6);
      ctx.fillStyle = '#EDF1F8';
      ctx.fill();
      ctx.strokeStyle = C.navy;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = C.red;
      ctx.font = 'bold 11px ' + C.sans;
      ctx.fillText(sc.shieldTag || '', x2 + 12, 36, w2 - 24);
      ctx.fillStyle = C.navy;
      ctx.font = 'bold 13.5px ' + C.serif;
      ctx.fillText(sc.shieldTitle || '', x2 + 12, 56, w2 - 24);
      ctx.fillStyle = C.muted;
      ctx.font = '11px ' + C.sans;
      ctx.fillText(sc.shieldSub || '', x2 + 12, 74, w2 - 24);

      for (var k = 0; k < 3; k++) {
        var kx = x2 + 14 + Math.round(((flowT + k * 0.33) % 1) * (w2 - 92));
        var ky = 96 + (k % 2) * 32;
        rRect(ctx, kx, ky, 64, 24, 4);
        ctx.fillStyle = C.navy;
        ctx.fill();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 10.5px ' + C.sans;
        ctx.fillText((sc.sprintCard || 'Ziel') + ' ' + (k + 1), kx + 32, ky + 12, 56);
      }

      var adT = flowPaused ? 0.45 : ((flowT * 1.4) % 1);
      var axStart = x2 + w2 * 0.5;
      var adX = axStart - (adT > 0.45 ? ((adT - 0.45) / 0.55) * (axStart - (x1 + w1 * 0.5)) : 0);
      var adY = adT <= 0.45 ? (224 - (adT / 0.45) * 44) : (180 + Math.sin(((adT - 0.45) / 0.55) * Math.PI) * 26);

      ctx.strokeStyle = C.red;
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(axStart, 224);
      ctx.lineTo(axStart, 174);
      ctx.quadraticCurveTo(axStart - 30, 198, x1 + w1 * 0.5, 214);
      ctx.stroke();
      ctx.setLineDash([]);

      rRect(ctx, x2, 184, w2, 42, 4);
      ctx.fillStyle = C.redSoft;
      ctx.fill();
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = C.red;
      ctx.font = 'bold 11.5px ' + C.sans;
      ctx.fillText(sc.blockerLabel || '', x2 + 10, 199, w2 - 20);
      ctx.fillStyle = C.ink;
      ctx.font = '11px ' + C.sans;
      ctx.fillText(sc.blockerRule || '', x2 + 10, 214, w2 - 20);

      ctx.beginPath();
      ctx.arc(adX, adY, 5, 0, Math.PI * 2);
      ctx.fillStyle = C.red;
      ctx.fill();

      rRect(ctx, x3, 24, w3, 200, 5);
      ctx.fillStyle = C.paper;
      ctx.fill();
      ctx.strokeStyle = C.navy;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = C.navy;
      ctx.font = 'bold 12px ' + C.serif;
      ctx.fillText(sc.col3Title || '', x3 + 10, 44, w3 - 20);
      ctx.fillStyle = C.muted;
      ctx.font = '11px ' + C.sans;
      ctx.fillText(sc.col3Sub || '', x3 + 10, 62, w3 - 20);

      for (var d = 0; d < 2; d++) {
        var dy = 88 + d * 46;
        rRect(ctx, x3 + 10, dy, w3 - 20, 34, 4);
        ctx.fillStyle = C.card;
        ctx.fill();
        ctx.strokeStyle = C.navy;
        ctx.stroke();
        ctx.fillStyle = C.navy;
        ctx.font = 'bold 11px ' + C.sans;
        ctx.fillText((sc.outLabel || 'Demo ✓') + ' ' + (d + 1), x3 + 18, dy + 17, w3 - 34);
      }

      ctx.textAlign = 'center';
      ctx.fillStyle = C.muted;
      ctx.font = 'bold 11.5px ' + C.sans;
      ctx.fillText(sc.footNote || '', w / 2, 254, w - 32);
    }
  }

  var aiMode = 'kanban';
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
        if (aiMode === 'kanban' || aiMode === 'scrum') {
          if (p.t < 0.35) mult = 1.6;
          else if (p.t >= 0.35 && p.t < 0.68) mult = 0.25;
          else mult = 0.72;
        } else {
          mult = (p.lane === 2 && p.t > 0.42) ? 1.25 : 0.92;
        }
        p.t = (p.t + p.speed * mult * dt) % 1;
      });
    }

    var s = setupCanvas('c2_4', 640, 258);
    if (!s || !D.c2_4) return;
    var ctx = s.ctx, w = s.w;
    var f = D.c2_4;

    var nW = Math.round(w * 0.23);
    var x1 = 16;
    var x2 = Math.round(w * 0.385);
    var x3 = w - nW - 16;
    var isFlood = aiMode !== 'gate';

    [84, 118, 152].forEach(function (ly, lIdx) {
      ctx.beginPath();
      ctx.moveTo(x1 + nW, ly);
      ctx.bezierCurveTo(x1 + nW + 30, ly, x2 - 30, 118, x2, 118);
      ctx.strokeStyle = isFlood ? 'rgba(155, 27, 32, 0.24)' : 'rgba(27, 42, 74, 0.22)';
      ctx.lineWidth = isFlood ? 3 : 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x2 + nW, 118);
      ctx.bezierCurveTo(x2 + nW + 30, 118, x3 - 30, ly, x3, ly);
      ctx.strokeStyle = (isFlood && lIdx === 1) ? 'rgba(155, 27, 32, 0.3)' : 'rgba(27, 42, 74, 0.22)';
      ctx.lineWidth = isFlood ? 1.5 : 2.5;
      ctx.stroke();
    });

    aiParticles.forEach(function (p) {
      var laneY = p.lane === 0 ? 84 : (p.lane === 1 ? 118 : 152);
      if (aiMode === 'gate' && p.lane === 2 && p.t > 0.38) {
        var ft = (p.t - 0.38) / 0.25;
        if (ft <= 1) {
          ctx.beginPath();
          ctx.arc(x2 + nW * 0.5, 160 + ft * 42, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = C.muted;
          ctx.fill();
        }
        return;
      }

      var px, py;
      if (p.t < 0.38) {
        var u = p.t / 0.38;
        px = (x1 + nW) + u * (x2 - (x1 + nW));
        py = laneY + (118 - laneY) * u;
      } else if (p.t < 0.62) {
        var m = (p.t - 0.38) / 0.24;
        px = x2 + m * nW;
        py = 118 + Math.sin(m * Math.PI * 2 + p.lane) * (isFlood ? 11 : 4);
      } else {
        var r = (p.t - 0.62) / 0.38;
        px = (x2 + nW) + r * (x3 - (x2 + nW));
        py = 118 + (laneY - 118) * r;
      }

      ctx.beginPath();
      ctx.arc(px, py, isFlood ? 3.8 : 3.4, 0, Math.PI * 2);
      ctx.fillStyle = isFlood ? C.red : (p.lane === 0 ? C.navy : C.gold);
      ctx.fill();
    });

    rRect(ctx, x1, 60, nW, 114, 5);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = C.gold;
    ctx.font = 'bold 11.5px ' + C.sans;
    ctx.fillText(f.srcTag, x1 + 10, 80, nW - 20);
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 13px ' + C.serif;
    ctx.fillText(f.srcTitle, x1 + 10, 104, nW - 20);
    ctx.fillStyle = C.muted;
    ctx.font = '11.5px ' + C.sans;
    ctx.fillText(isFlood ? f.srcFlood1 : f.srcGate1, x1 + 10, 128, nW - 20);
    ctx.fillText(isFlood ? f.srcFlood2 : f.srcGate2, x1 + 10, 148, nW - 20);

    var midTag = aiMode === 'kanban' ? f.kbMidTag : (aiMode === 'scrum' ? f.scMidTag : f.gateTag);
    var midTitle = aiMode === 'kanban' ? f.kbMidTitle : (aiMode === 'scrum' ? f.scMidTitle : f.gateTitle);
    var mid1 = aiMode === 'kanban' ? f.kbMid1 : (aiMode === 'scrum' ? f.scMid1 : f.gate1);
    var mid2 = aiMode === 'kanban' ? f.kbMid2 : (aiMode === 'scrum' ? f.scMid2 : f.gate2);
    var footTxt = aiMode === 'kanban' ? f.footKanban : (aiMode === 'scrum' ? f.footScrum : f.footGate);

    rRect(ctx, x2, 56, nW, 122, 5);
    ctx.fillStyle = isFlood ? C.redSoft : C.navy;
    ctx.fill();
    ctx.strokeStyle = isFlood ? C.red : C.navy;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = isFlood ? C.red : '#F2C97D';
    ctx.font = 'bold 11.5px ' + C.sans;
    ctx.fillText(midTag, x2 + 10, 77, nW - 20);
    ctx.fillStyle = isFlood ? C.red : '#FFFFFF';
    ctx.font = 'bold 13px ' + C.serif;
    ctx.fillText(midTitle, x2 + 10, 102, nW - 20);
    ctx.fillStyle = isFlood ? C.ink : '#E5EBF5';
    ctx.font = '11.5px ' + C.sans;
    ctx.fillText(mid1, x2 + 10, 127, nW - 20);
    ctx.fillText(mid2, x2 + 10, 147, nW - 20);

    ctx.textAlign = 'center';
    ctx.fillStyle = isFlood ? C.red : C.muted;
    ctx.font = 'bold 11.5px ' + C.sans;
    ctx.fillText(footTxt, w / 2, 224, w - 32);

    var outTitle = aiMode === 'kanban' ? f.kbOutTitle : (aiMode === 'scrum' ? f.scOutTitle : f.gateOutTitle);
    var out1 = aiMode === 'kanban' ? f.kbOut1 : (aiMode === 'scrum' ? f.scOut1 : f.gateOut1);
    var out2 = aiMode === 'kanban' ? f.kbOut2 : (aiMode === 'scrum' ? f.scOut2 : f.gateOut2);

    rRect(ctx, x3, 60, nW, 114, 5);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.strokeStyle = isFlood ? C.border : C.navy;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = isFlood ? C.muted : C.navy;
    ctx.font = 'bold 11.5px ' + C.sans;
    ctx.fillText(f.outTag, x3 + 10, 80, nW - 20);
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 13px ' + C.serif;
    ctx.fillText(outTitle, x3 + 10, 104, nW - 20);
    ctx.fillStyle = C.muted;
    ctx.font = '11.5px ' + C.sans;
    ctx.fillText(out1, x3 + 10, 128, nW - 20);
    ctx.fillText(out2, x3 + 10, 148, nW - 20);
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

  document.querySelectorAll('[data-wip]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyWip(btn.getAttribute('data-wip'));
    });
  });

  var flowKanbanBtn = document.getElementById('flow-kanban-btn');
  var flowScrumBtn = document.getElementById('flow-scrum-btn');
  var flowPauseBtn = document.getElementById('flow-pause-btn');

  if (flowKanbanBtn && flowScrumBtn) {
    flowKanbanBtn.addEventListener('click', function () {
      flowMode = 'kanban';
      flowKanbanBtn.setAttribute('aria-pressed', 'true');
      flowScrumBtn.setAttribute('aria-pressed', 'false');
      drawFlow(performance.now());
    });
    flowScrumBtn.addEventListener('click', function () {
      flowMode = 'scrum';
      flowKanbanBtn.setAttribute('aria-pressed', 'false');
      flowScrumBtn.setAttribute('aria-pressed', 'true');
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

  var aiKanbanBtn = document.getElementById('ai-kanban-btn');
  var aiScrumBtn = document.getElementById('ai-scrum-btn');
  var aiGateBtn = document.getElementById('ai-gate-btn');
  var aiPauseBtn = document.getElementById('ai-pause-btn');

  function setAiMode(mode) {
    aiMode = mode;
    if (aiKanbanBtn) aiKanbanBtn.setAttribute('aria-pressed', mode === 'kanban' ? 'true' : 'false');
    if (aiScrumBtn) aiScrumBtn.setAttribute('aria-pressed', mode === 'scrum' ? 'true' : 'false');
    if (aiGateBtn) aiGateBtn.setAttribute('aria-pressed', mode === 'gate' ? 'true' : 'false');
    drawAi(performance.now());
  }

  if (aiKanbanBtn) aiKanbanBtn.addEventListener('click', function () { setAiMode('kanban'); });
  if (aiScrumBtn) aiScrumBtn.addEventListener('click', function () { setAiMode('scrum'); });
  if (aiGateBtn) aiGateBtn.addEventListener('click', function () { setAiMode('gate'); });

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

  applyWip(currentWip);
  redrawStatic();
  ensureAnimLoop();
})();
