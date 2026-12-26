(function () {
  'use strict';

  var dataEl = document.getElementById('ms-day7-data');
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
    var s = setupCanvas('c7_1a', 240, 236);
    if (!s || !D.c7_1a) return;
    var ctx = s.ctx, w = s.w;
    var pad = w < 320 ? 12 : 16;
    var maxBarW = w - pad * 2 - 48;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    D.c7_1a.forEach(function (r, idx) {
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
    var s = setupCanvas('c7_1b', 240, 236);
    if (!s || !D.c7_1b) return;
    var ctx = s.ctx, w = s.w;
    var cfg = D.c7_1b;
    var pad = w < 320 ? 10 : 14;
    var trackW = w - pad * 2;

    // 2x2 Quadrant box (y: 20..150)
    var qx = pad + 18;
    var qy = 24;
    var qw = trackW - 22;
    var qh = 122;
    var midX = qx + qw / 2;
    var midY = qy + qh / 2;

    // Background quadrant tints
    ctx.fillStyle = C.navySoft;
    ctx.fillRect(qx, qy, qw / 2, qh / 2);
    ctx.fillStyle = C.redSoft;
    ctx.fillRect(midX, qy, qw / 2, qh / 2);
    ctx.fillStyle = C.paper;
    ctx.fillRect(qx, midY, qw / 2, qh / 2);
    ctx.fillStyle = C.goldBg;
    ctx.fillRect(midX, midY, qw / 2, qh / 2);

    ctx.strokeStyle = C.border;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(qx, qy, qw, qh);

    ctx.beginPath();
    ctx.moveTo(midX, qy);
    ctx.lineTo(midX, qy + qh);
    ctx.moveTo(qx, midY);
    ctx.lineTo(qx + qw, midY);
    ctx.stroke();

    // Axis labels
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = C.muted;
    ctx.font = 'bold 9.5px ' + C.sans;
    ctx.fillText(cfg.xLow || 'Low Ad-Hoc', qx, qy + qh + 11, qw * 0.48);
    ctx.textAlign = 'right';
    ctx.fillText(cfg.xHigh || 'High Ad-Hoc', qx + qw, qy + qh + 11, qw * 0.48);

    ctx.save();
    ctx.translate(pad + 6, qy + qh / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 9.5px ' + C.sans;
    ctx.fillText(cfg.yAxis || 'Governance / Scale', 0, 0, qh);
    ctx.restore();

    // Plot 6 clean pill badges inside quadrants (well spaced, zero overlap)
    var pills = [
      { label: cfg.pP2 || 'PRINCE2 Agile', x: qx + qw * 0.25, y: qy + qh * 0.24, col: C.navy },
      { label: cfg.pScale || 'Nexus / SAFe', x: qx + qw * 0.75, y: qy + qh * 0.24, col: C.red },
      { label: cfg.pScrum || 'Scrum', x: qx + qw * 0.25, y: qy + qh * 0.65, col: C.green },
      { label: cfg.pShape || 'Shape Up', x: qx + qw * 0.25, y: qy + qh * 0.87, col: C.navyLight },
      { label: cfg.pScrumban || 'Scrumban', x: qx + qw * 0.75, y: qy + qh * 0.65, col: C.gold },
      { label: cfg.pKanban || 'Kanban', x: qx + qw * 0.75, y: qy + qh * 0.87, col: C.muted }
    ];
    var pillW = Math.min(118, Math.floor(qw * 0.45));
    var pillH = 20;
    pills.forEach(function (pl) {
      rRect(ctx, pl.x - pillW / 2, pl.y - pillH / 2, pillW, pillH, 4);
      ctx.fillStyle = pl.col;
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 9.5px ' + C.sans;
      ctx.fillText(pl.label, pl.x, pl.y + 0.5, pillW - 8);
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

  // Interactive 5-Question Method Finder State
  var state = {
    q1: 'mix',
    q2: 'mid',
    q3: 'light',
    q4: '1',
    q5: 'drafts'
  };

  function computeScores() {
    var s = {
      scrum: 30,
      kanban: 30,
      scrumban: 30,
      shapeup: 20,
      prince2: 15,
      scaling: 10
    };

    // Q1: Work pattern
    if (state.q1 === 'project') {
      s.scrum += 35;
      s.shapeup += 30;
      s.prince2 += 12;
      s.scrumban += 8;
    } else if (state.q1 === 'stream') {
      s.kanban += 42;
      s.scrumban += 24;
      s.shapeup -= 10;
    } else {
      s.scrumban += 40;
      s.scrum += 16;
      s.kanban += 16;
    }

    // Q2: Ad-hoc interruptions
    if (state.q2 === 'low') {
      s.shapeup += 34;
      s.scrum += 24;
      s.prince2 += 10;
    } else if (state.q2 === 'mid') {
      s.scrumban += 22;
      s.scrum += 18;
      s.kanban += 12;
    } else {
      s.kanban += 36;
      s.scrumban += 26;
      s.shapeup -= 18;
      s.scrum -= 10;
    }

    // Q3: Governance / Audits
    if (state.q3 === 'strict') {
      s.prince2 += 85;
      s.scaling += 10;
      s.shapeup -= 16;
    } else if (state.q3 === 'light') {
      s.scrum += 10;
      s.scrumban += 8;
      s.prince2 += 18;
    } else {
      s.shapeup += 14;
      s.kanban += 8;
      s.scrum += 6;
    }

    // Q4: Team count
    if (state.q4 === '1') {
      s.scrum += 12;
      s.kanban += 8;
      s.shapeup += 12;
      s.scaling = Math.max(5, s.scaling - 10);
    } else if (state.q4 === 'mid') {
      s.scaling += 102;
      s.scrumban += 6;
    } else {
      s.scaling += 130;
      s.prince2 += 8;
      s.shapeup -= 12;
    }

    // Q5: AI pressure slightly nudges guardrails (never overrides real operating model)
    if (state.q5 === 'backlog') {
      s.shapeup += 8;
      s.kanban += 6;
    } else if (state.q5 === 'audit') {
      s.prince2 += 10;
    } else if (state.q5 === 'sync') {
      s.scaling += 8;
    }

    var keys = ['scrum', 'kanban', 'scrumban', 'shapeup', 'prince2', 'scaling'];
    var list = keys.map(function (k) {
      return { key: k, raw: Math.max(5, s[k]) };
    });
    var maxRaw = Math.max.apply(null, list.map(function (x) { return x.raw; })) || 1;
    list.forEach(function (x) {
      x.score = Math.min(98, Math.max(12, Math.round((x.raw / maxRaw) * 95)));
    });
    list.sort(function (a, b) { return b.score - a.score; });
    return list;
  }

  function applyFinderUI() {
    document.querySelectorAll('[data-q][data-val]').forEach(function (btn) {
      var q = btn.getAttribute('data-q');
      var v = btn.getAttribute('data-val');
      btn.setAttribute('aria-pressed', state[q] === v ? 'true' : 'false');
    });

    var ranked = computeScores();
    var mInfo = (D.methods || {});
    var aiMap = (D.aiRules || {});
    var top = ranked[0];
    var second = ranked[1];
    var topMeta = mInfo[top.key] || { name: top.key, note: '', badge: '' };
    var secMeta = mInfo[second.key] || { name: second.key, note: '' };
    var aiMeta = aiMap[state.q5] || { title: '', sub: '' };

    var v1 = document.getElementById('mx-k1-val');
    var s1 = document.getElementById('mx-k1-sub');
    var v2 = document.getElementById('mx-k2-val');
    var s2 = document.getElementById('mx-k2-sub');
    var v3 = document.getElementById('mx-k3-val');
    var s3 = document.getElementById('mx-k3-sub');

    if (v1) v1.textContent = topMeta.name + ' (' + top.score + '%)';
    if (s1) s1.textContent = topMeta.note || '';
    if (v2) v2.textContent = secMeta.name + ' (' + second.score + '%)';
    if (s2) s2.textContent = secMeta.note || '';
    if (v3) v3.textContent = aiMeta.title || '';
    if (s3) s3.textContent = aiMeta.sub || '';

    latestShareSummary = buildFinderShareText(topMeta.name, top.score, secMeta.name, second.score, aiMeta.title);

    draw2(ranked, topMeta, secMeta, aiMeta);
  }

  var langCode = (document.documentElement.lang || 'en').slice(0, 2).toLowerCase();
  var SHARE_L = {
    en: {
      prompt: 'Take this result to your team or manager:',
      shareBtn: 'Share my result',
      copyBtn: 'Copy summary',
      copied: 'Summary copied \u2713',
      fmt: 'Our 10-min Non-IT Method Finder match: {top} ({s1}%), alternative {sec} ({s2}%). AI guardrail: {ai}. Test your team:'
    },
    de: {
      prompt: 'Teile euer Ergebnis direkt mit Team oder Leitung:',
      shareBtn: 'Mein Ergebnis teilen',
      copyBtn: 'Zusammenfassung kopieren',
      copied: 'Kopiert \u2713',
      fmt: 'Unser Ergebnis im 10-Min-Methoden-Finder: {top} ({s1} %), Alternative {sec} ({s2} %). KI-Leitplanke: {ai}. Selbst testen:'
    },
    es: {
      prompt: 'Comparte este resultado con tu equipo o dirección:',
      shareBtn: 'Compartir mi resultado',
      copyBtn: 'Copiar resumen',
      copied: 'Copiado \u2713',
      fmt: 'Nuestro resultado en el selector de métodos (10 min): {top} ({s1} %), alternativa {sec} ({s2} %). Regla IA: {ai}. Pruébalo:'
    },
    pt: {
      prompt: 'Partilha este resultado com a tua equipa ou chefia:',
      shareBtn: 'Partilhar o meu resultado',
      copyBtn: 'Copiar resumo',
      copied: 'Copiado \u2713',
      fmt: 'O nosso resultado no seletor de métodos (10 min): {top} ({s1} %), alternativa {sec} ({s2} %). Regra IA: {ai}. Testa aqui:'
    },
    lt: {
      prompt: 'Pasidalinkite šiuo rezultatu su komanda ar vadovu:',
      shareBtn: 'Dalintis rezultatu',
      copyBtn: 'Kopijuoti santrauką',
      copied: 'Nukopijuota \u2713',
      fmt: 'Mūsų 10 min. metodų parinkiklio rezultatas: {top} ({s1} %), alternatyva {sec} ({s2} %). DI taisyklė: {ai}. Išbandykite:'
    }
  };
  var SL = SHARE_L[langCode] || SHARE_L.en;
  var latestShareSummary = '';

  function getCanonicalUrl() {
    var c = document.querySelector('link[rel="canonical"]');
    return ((c && c.getAttribute('href')) || window.location.href).split('#')[0];
  }

  function buildFinderShareText(topName, s1, secName, s2, aiTitle) {
    return SL.fmt
      .replace('{top}', topName || '')
      .replace('{s1}', String(s1 || 0))
      .replace('{sec}', secName || '')
      .replace('{s2}', String(s2 || 0))
      .replace('{ai}', aiTitle || '');
  }

  function copyFinderText(text, statusEl) {
    function showDone() {
      if (!statusEl) return;
      statusEl.textContent = SL.copied;
      window.setTimeout(function () { statusEl.textContent = ''; }, 2200);
    }
    if (window.clShare && typeof window.clShare.copy === 'function') {
      try {
        window.clShare.copy(text, statusEl);
        showDone();
        return;
      } catch (_) {}
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showDone).catch(function () { fallbackFinderCopy(text, showDone); });
    } else {
      fallbackFinderCopy(text, showDone);
    }
  }

  function fallbackFinderCopy(text, cb) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (_) {}
    document.body.removeChild(ta);
    if (cb) cb();
  }

  function mountFinderShareBar() {
    var kpis = document.getElementById('mx-kpis');
    if (!kpis || !kpis.parentNode || document.getElementById('mx-share-bar')) return;

    var bar = document.createElement('div');
    bar.id = 'mx-share-bar';
    bar.className = 'aux-result-share-bar';

    var prompt = document.createElement('span');
    prompt.className = 'aux-result-share-prompt';
    prompt.textContent = SL.prompt;
    bar.appendChild(prompt);

    var actions = document.createElement('div');
    actions.className = 'aux-result-share-actions';

    var shareBtn = document.createElement('button');
    shareBtn.type = 'button';
    shareBtn.className = 'aux-share-action-btn is-primary';
    shareBtn.textContent = SL.shareBtn;

    var copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'aux-share-action-btn';
    copyBtn.textContent = SL.copyBtn;

    var statusEl = document.createElement('span');
    statusEl.className = 'aux-share-status';
    statusEl.setAttribute('aria-live', 'polite');

    shareBtn.addEventListener('click', function () {
      var url = getCanonicalUrl();
      var title = (document.querySelector('h1') && document.querySelector('h1').textContent.trim()) || document.title;
      var payloadText = latestShareSummary || title;
      if (window.clShare && typeof window.clShare.open === 'function') {
        window.clShare.open({ title: title, text: payloadText, url: url, lang: langCode });
      } else if (navigator.share) {
        navigator.share({ title: title, text: payloadText, url: url }).catch(function () {});
      } else {
        copyFinderText(payloadText + ' ' + url, statusEl);
      }
    });

    copyBtn.addEventListener('click', function () {
      var url = getCanonicalUrl();
      copyFinderText((latestShareSummary || document.title) + ' ' + url, statusEl);
    });

    actions.appendChild(shareBtn);
    actions.appendChild(copyBtn);
    actions.appendChild(statusEl);
    bar.appendChild(actions);
    kpis.parentNode.insertBefore(bar, kpis.nextSibling);
  }
  mountFinderShareBar();

  function draw2(ranked, topMeta, secMeta, aiMeta) {
    var s = setupCanvas('c7_2', 540, 260);
    if (!s || !D.c7_2) return;
    var ctx = s.ctx, w = s.w;
    var cfg = D.c7_2;
    var mInfo = D.methods || {};

    if (!ranked) {
      ranked = computeScores();
      topMeta = mInfo[ranked[0].key] || {};
      secMeta = mInfo[ranked[1].key] || {};
      aiMeta = (D.aiRules || {})[state.q5] || {};
    }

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
    ctx.fillStyle = C.green;
    ctx.font = 'bold 11px ' + C.sans;
    ctx.fillText((cfg.matchPrefix || 'Top: ') + (topMeta.name || ''), w - 26, 29, Math.round(w * 0.36));

    // Left panel: Ranked scoreboard bars for all 6 methods
    var leftX = 14;
    var leftW = Math.round(w * 0.59);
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
    ctx.fillText(cfg.boardHead || 'LIVE FIT SCORE (6 METHODS)', leftX + 12, boxY + 17, leftW - 24);

    var barX = leftX + 12;
    var labelW = Math.min(116, Math.round(leftW * 0.38));
    var bStart = barX + labelW + 6;
    var bMax = leftX + leftW - 44 - bStart;

    ranked.forEach(function (item, idx) {
      var meta = mInfo[item.key] || { name: item.key };
      var ry = boxY + 41 + idx * 24;
      var col = idx === 0 ? C.green : (idx === 1 ? C.navy : C.mutedBar);

      ctx.textAlign = 'left';
      ctx.fillStyle = idx === 0 ? C.green : C.ink;
      ctx.font = (idx <= 1 ? 'bold ' : '') + '10.5px ' + C.sans;
      ctx.fillText((idx + 1) + '. ' + meta.name, barX, ry, labelW);

      rRect(ctx, bStart, ry - 5, bMax, 10, 3);
      ctx.fillStyle = C.paperDeep;
      ctx.fill();
      rRect(ctx, bStart, ry - 5, Math.max(8, Math.round(bMax * (item.score / 100))), 10, 3);
      ctx.fillStyle = col;
      ctx.fill();

      ctx.textAlign = 'right';
      ctx.fillStyle = idx === 0 ? C.green : C.muted;
      ctx.font = 'bold 10px ' + C.sans;
      ctx.fillText(item.score + '%', leftX + leftW - 12, ry, 32);
    });

    // Right panel: Recommendation summary card
    var rightX = leftX + leftW + 12;
    var rightW = w - rightX - 14;
    rRect(ctx, rightX, boxY, rightW, boxH, 4);
    ctx.fillStyle = C.card;
    ctx.fill();
    ctx.strokeStyle = C.green;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    var rx = rightX + 12;
    var rw = rightW - 24;

    ctx.textAlign = 'left';
    ctx.fillStyle = C.green;
    ctx.font = 'bold 10px ' + C.sans;
    ctx.fillText(cfg.rightTag || 'YOUR MATCH', rx, boxY + 17, rw);

    ctx.fillStyle = C.navy;
    ctx.font = 'bold 14px ' + C.serif;
    ctx.fillText(topMeta.name || '', rx, boxY + 42, rw);

    ctx.fillStyle = C.muted;
    ctx.font = '10.5px ' + C.sans;
    ctx.fillText((cfg.altPrefix || 'Alt: ') + (secMeta.name || ''), rx, boxY + 62, rw);

    // Subtle divider
    ctx.strokeStyle = C.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rx, boxY + 76);
    ctx.lineTo(rx + rw, boxY + 76);
    ctx.stroke();

    ctx.fillStyle = C.red;
    ctx.font = 'bold 9.5px ' + C.sans;
    ctx.fillText(cfg.aiTag || 'AI GUARDRAIL', rx, boxY + 94, rw);

    ctx.fillStyle = C.ink;
    ctx.font = 'bold 11px ' + C.sans;
    ctx.fillText(aiMeta.title || '', rx, boxY + 112, rw);

    ctx.fillStyle = C.muted;
    ctx.font = '10px ' + C.sans;
    ctx.fillText(aiMeta.short || '', rx, boxY + 130, rw);

    rRect(ctx, rx, boxY + 150, rw, 26, 4);
    ctx.fillStyle = C.green;
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10.5px ' + C.sans;
    ctx.fillText(topMeta.badge || cfg.verdictFallback || 'Best Fit', rx + rw / 2, boxY + 163, rw - 10);
  }

  // Animated Canvas 3: 10-Minute Selection Flow (1-2 Teams vs 3-15+ Teams)
  var flowMode = 'single';
  var flowPaused = prefersReduced;
  var flowClock = 0;
  var flowLastTs = 0;

  function drawFlow(ts) {
    var s = setupCanvas('c7_3', 640, 290);
    if (!s || !D.c7_3) return;
    var ctx = s.ctx, w = s.w;
    var f = D.c7_3[flowMode] || D.c7_3.single;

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

    // 4 clean horizontal decision cards connected left -> right + bottom recommendation cards
    var gap = 14;
    var cw = Math.floor((innerW - gap * 3) / 4);
    var bx = [pad, pad + cw + gap, pad + (cw + gap) * 2, pad + (cw + gap) * 3];
    var steps = f.steps || [];

    steps.forEach(function (st, i) {
      var topCol = i === 0 ? C.navy : (i === 1 ? C.gold : (i === 2 ? C.navyLight : C.green));
      rRect(ctx, bx[i], 58, cw, 74, 5);
      ctx.fillStyle = i === 0 ? C.navy : C.paper;
      ctx.fill();
      ctx.strokeStyle = topCol;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = i === 0 ? '#F2C97D' : topCol;
      ctx.font = 'bold 9.5px ' + C.sans;
      ctx.fillText(st.tag || ('STEP ' + (i + 1)), bx[i] + 10, 75, cw - 20);
      ctx.fillStyle = i === 0 ? '#FFFFFF' : C.navy;
      ctx.font = 'bold 11.5px ' + C.serif;
      ctx.fillText(st.q || '', bx[i] + 10, 96, cw - 20);
      ctx.fillStyle = i === 0 ? '#E5EBF5' : C.muted;
      ctx.font = '9.5px ' + C.sans;
      ctx.fillText(st.sub || '', bx[i] + 10, 115, cw - 20);

      if (i < 3) {
        drawArrow(ctx, bx[i] + cw + 2, 95, bx[i + 1] - 2, 95, C.navy);
      }

      // Outcome pill card directly underneath each step
      drawArrow(ctx, bx[i] + cw / 2, 133, bx[i] + cw / 2, 158, st.outTone === 'red' ? C.red : (st.outTone === 'gold' ? C.gold : C.green));
      rRect(ctx, bx[i], 160, cw, 60, 4);
      ctx.fillStyle = st.outTone === 'red' ? C.redSoft : (st.outTone === 'gold' ? C.goldBg : C.navySoft);
      ctx.fill();
      ctx.strokeStyle = st.outTone === 'red' ? C.red : (st.outTone === 'gold' ? C.gold : C.navy);
      ctx.lineWidth = 1.3;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = st.outTone === 'red' ? C.red : C.navy;
      ctx.font = 'bold 11px ' + C.sans;
      ctx.fillText(st.out || '', bx[i] + cw / 2, 182, cw - 12);
      ctx.fillStyle = C.muted;
      ctx.font = '9.5px ' + C.sans;
      ctx.fillText(st.outSub || '', bx[i] + cw / 2, 202, cw - 12);
    });

    // Moving pulse travelling across the 4-step path
    var p = (flowClock * 0.25) % 1;
    var tokX = bx[0] + 14 + p * (bx[3] + cw - bx[0] - 28);
    ctx.beginPath();
    ctx.arc(tokX, 50, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = C.red;
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    rRect(ctx, pad, 238, innerW, 40, 4);
    ctx.fillStyle = C.navySoft;
    ctx.fill();
    ctx.strokeStyle = C.navy;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = C.navy;
    ctx.font = 'bold 11.2px ' + C.sans;
    ctx.fillText(f.foot || '', w / 2, 258, innerW - 24);
  }

  // Animated Canvas 4: AI Governance Synthesis
  var aiMode = 'flood';
  var aiPaused = prefersReduced;
  var aiClock = 0;
  var aiLastTs = 0;

  function drawAi(ts) {
    var s = setupCanvas('c7_4', 640, 280);
    if (!s || !D.c7_4) return;
    var ctx = s.ctx, w = s.w;
    var f = D.c7_4;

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
    var headTxt = aiMode === 'flood' ? f.headFlood : (aiMode === 'theatre' ? f.headTheatre : f.headGuard);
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
    ctx.fillText(f.inTag || '1. AI SPEED', x1 + 10, 84, nW - 20);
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

    var midTag = aiMode === 'flood' ? f.flMidTag : (aiMode === 'theatre' ? f.thMidTag : f.gdMidTag);
    var midTitle = aiMode === 'flood' ? f.flMidTitle : (aiMode === 'theatre' ? f.thMidTitle : f.gdMidTitle);
    var mid1 = aiMode === 'flood' ? f.fl1 : (aiMode === 'theatre' ? f.th1 : f.gd1);
    var mid2 = aiMode === 'flood' ? f.fl2 : (aiMode === 'theatre' ? f.th2 : f.gd2);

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

    var outTitle = aiMode === 'flood' ? f.flOutTitle : (aiMode === 'theatre' ? f.thOutTitle : f.gdOutTitle);
    var out1 = aiMode === 'flood' ? f.flOut1 : (aiMode === 'theatre' ? f.thOut1 : f.gdOut1);
    var out2 = aiMode === 'flood' ? f.flOut2 : (aiMode === 'theatre' ? f.thOut2 : f.gdOut2);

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

    var footTxt = aiMode === 'flood' ? f.footFlood : (aiMode === 'theatre' ? f.footTheatre : f.footGuard);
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

  document.querySelectorAll('[data-q][data-val]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state[btn.getAttribute('data-q')] = btn.getAttribute('data-val');
      applyFinderUI();
    });
  });

  var printBtn = document.getElementById('mx-print-btn');
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      window.print();
    });
  }

  var flowSBtn = document.getElementById('mx-flow-single');
  var flowMBtn = document.getElementById('mx-flow-multi');
  var flowPauseBtn = document.getElementById('mx-flow-pause');

  if (flowSBtn && flowMBtn) {
    flowSBtn.addEventListener('click', function () {
      flowMode = 'single';
      flowSBtn.setAttribute('aria-pressed', 'true');
      flowMBtn.setAttribute('aria-pressed', 'false');
      drawFlow(performance.now());
    });
    flowMBtn.addEventListener('click', function () {
      flowMode = 'multi';
      flowSBtn.setAttribute('aria-pressed', 'false');
      flowMBtn.setAttribute('aria-pressed', 'true');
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

  var aiFlBtn = document.getElementById('mx-ai-flood');
  var aiThBtn = document.getElementById('mx-ai-theatre');
  var aiGdBtn = document.getElementById('mx-ai-guard');
  var aiPauseBtn = document.getElementById('mx-ai-pause');

  function setAiMode(mode) {
    aiMode = mode;
    if (aiFlBtn) aiFlBtn.setAttribute('aria-pressed', mode === 'flood' ? 'true' : 'false');
    if (aiThBtn) aiThBtn.setAttribute('aria-pressed', mode === 'theatre' ? 'true' : 'false');
    if (aiGdBtn) aiGdBtn.setAttribute('aria-pressed', mode === 'guard' ? 'true' : 'false');
    drawAi(performance.now());
  }

  if (aiFlBtn) aiFlBtn.addEventListener('click', function () { setAiMode('flood'); });
  if (aiThBtn) aiThBtn.addEventListener('click', function () { setAiMode('theatre'); });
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

  applyFinderUI();
  redrawStatic();
  ensureAnimLoop();
})();
