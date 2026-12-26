(function (ns) {
  'use strict';

  var M = ns.Model;
  var F = ns.Filters;
  var E = ns.Exporter;
  var DG = ns.DemoGenerator;
  var I18N = ns.I18n;

  var EXTRA = {
    en: {
      bookHref: '/',
      newsHref: '/scrum-news/',
      certsHref: '/scrum-certifications/',
      sheetHref: '/#scrum-cheatsheet',
      toolsHref: '/scrum-tools/',
      backTools: 'All Free Tools',
      licensePrefix: 'Open-source browser components (mp4-muxer, webm-muxer, mp4box.js) are documented under ',
      specDefault: '100% Local · MP4 / MOV / WebM',
      segKeptTag: 'Keep',
      segCutTag: 'Cut Out',
      aspectLabel: 'Aspect fit mode',
      resOpts: ['Keep Original Size', '1080p', '720p', '480p'],
      fileSaved: 'Saved: ',
      errorPrefix: 'Notice: '
    },
    de: {
      bookHref: '/de/',
      newsHref: '/de/scrum-news/',
      certsHref: '/de/scrum-zertifikate/',
      sheetHref: '/de/#scrum-cheatsheet',
      toolsHref: '/scrum-tools/#lang=de',
      backTools: 'Alle kostenlosen Tools',
      licensePrefix: 'Open-Source-Browserkomponenten (mp4-muxer, webm-muxer, mp4box.js) findest du unter ',
      specDefault: '100 % Lokal · MP4 / MOV / WebM',
      segKeptTag: 'Behalten',
      segCutTag: 'Entfernt',
      aspectLabel: 'Einpassung',
      resOpts: ['Originalgröße behalten', '1080p', '720p', '480p'],
      fileSaved: 'Gespeichert: ',
      errorPrefix: 'Hinweis: '
    },
    es: {
      bookHref: '/es/',
      newsHref: '/es/scrum-news/',
      certsHref: '/es/certificaciones-scrum/',
      sheetHref: '/es/#scrum-cheatsheet',
      toolsHref: '/scrum-tools/#lang=es',
      backTools: 'Todas las herramientas gratuitas',
      licensePrefix: 'Los componentes locales de código abierto (mp4-muxer, webm-muxer, mp4box.js) figuran en ',
      specDefault: '100 % Local · MP4 / MOV / WebM',
      segKeptTag: 'Mantener',
      segCutTag: 'Cortado',
      aspectLabel: 'Ajuste de proporción',
      resOpts: ['Mantener tamaño original', '1080p', '720p', '480p'],
      fileSaved: 'Guardado: ',
      errorPrefix: 'Aviso: '
    },
    pt: {
      bookHref: '/pt/',
      newsHref: '/pt/scrum-news/',
      certsHref: '/pt/certificacoes-scrum/',
      sheetHref: '/pt/#scrum-cheatsheet',
      toolsHref: '/scrum-tools/#lang=pt',
      backTools: 'Todas as ferramentas gratuitas',
      licensePrefix: 'Os componentes locais de código aberto (mp4-muxer, webm-muxer, mp4box.js) estão listados em ',
      specDefault: '100 % Local · MP4 / MOV / WebM',
      segKeptTag: 'Manter',
      segCutTag: 'Cortado',
      aspectLabel: 'Modo de enquadramento',
      resOpts: ['Manter tamanho original', '1080p', '720p', '480p'],
      fileSaved: 'Guardado: ',
      errorPrefix: 'Aviso: '
    },
    lt: {
      bookHref: '/lt/',
      newsHref: '/lt/scrum-news/',
      certsHref: '/lt/scrum-sertifikatai/',
      sheetHref: '/lt/#scrum-cheatsheet',
      toolsHref: '/scrum-tools/#lang=lt',
      backTools: 'Visi nemokami įrankiai',
      licensePrefix: 'Atvirojo kodo naršyklės komponentai (mp4-muxer, webm-muxer, mp4box.js) nurodyti skiltyje ',
      specDefault: '100 % lokaliai · MP4 / MOV / WebM',
      segKeptTag: 'Palikti',
      segCutTag: 'Iškirpta',
      aspectLabel: 'Kraštinių pritaikymas',
      resOpts: ['Išlaikyti pradinį dydį', '1080p', '720p', '480p'],
      fileSaved: 'Išsaugota: ',
      errorPrefix: 'Pastaba: '
    }
  };

  function $(id) {
    return document.getElementById(id);
  }

  function dict() {
    return I18N.DICT[state.lang] || I18N.DICT.en;
  }

  function extra() {
    return EXTRA[state.lang] || EXTRA.en;
  }

  var state = {
    lang: 'en',
    clips: [],
    selectedClipId: null,
    selectedSegmentIndex: 0,
    enhancement: M.defaultEnhancements(),
    undoStack: new M.UndoStack(50),
    pendingBoundaryUndo: null,
    isPlaying: false,
    isScrubbing: false,
    resumeAfterScrub: false,
    splitPreviewActive: false,
    splitRatio: 0.5,
    isDraggingSplit: false,
    stageDownX: 0,
    stageDownY: 0,
    stagePointerMoved: false,
    stageRect: null,
    playbackRate: 1.0,
    volume: 1.0,
    lastNonZeroVolume: 1.0,
    muted: false,
    skipCuts: true,
    playAllClips: true,
    snapEnabled: true,
    activeTab: 'image',
    activeStudio: 'cut',
    audioPanelOpen: false,
    textPanelOpen: false,
    enhanceOpen: false,
    exportOpen: false,
    shortcutsOpen: false,
    helpMode: false,
    tlOptsOpen: false,
    preflightExpanded: false,
    audioTrack: null,
    audioMix: M.defaultAudioMix(),
    textOverlays: [],
    selectedTextId: null,
    activeHelpBtn: null,
    activeHelpKey: null,
    exportInProgress: false,
    exportCancelRequested: false,
    lastResultUrl: null,
    toastTimer: null,
    clipSeq: 0,
    textSeq: 0,
    loadSessionId: 0,
    rafId: 0,
    draggingClipIdx: -1
  };

  var videoEl = $('master-video');
  var extraAudioEl = $('extra-audio');
  var stageCanvas = $('stage-canvas');
  var stageCtx = stageCanvas.getContext('2d');
  var stageFrame = $('stage-drop-area');
  var dropOverlay = $('drop-overlay');
  var timelineCanvas = $('timeline-canvas');
  var timelineScroll = $('timeline-scroll');
  var liveAudio = new F.LiveAudioChain(videoEl);
  var timeline = null;

  function activeClip() {
    if (!state.selectedClipId) return null;
    for (var i = 0; i < state.clips.length; i++) {
      if (state.clips[i].id === state.selectedClipId) return state.clips[i];
    }
    return null;
  }

  function activeClipIndex() {
    if (!state.selectedClipId) return -1;
    for (var i = 0; i < state.clips.length; i++) {
      if (state.clips[i].id === state.selectedClipId) return i;
    }
    return -1;
  }

  function currentOutputTime() {
    var clip = activeClip();
    if (!clip) return 0;
    return M.computeOutputTime(state.clips, clip.id, videoEl.currentTime || 0, state.playAllClips);
  }

  function totalOutputDuration() {
    if (!state.clips.length) return 0;
    if (!state.playAllClips) {
      var clip = activeClip();
      return clip ? clip.effectiveDuration() : 0;
    }
    var sum = 0;
    for (var i = 0; i < state.clips.length; i++) {
      sum += state.clips[i].effectiveDuration();
    }
    return sum;
  }

  function timelineOverlaysForActiveClip() {
    var clip = activeClip();
    if (!clip || !state.textOverlays.length) return [];
    var clipBase = M.computeOutputTime(state.clips, clip.id, 0, state.playAllClips);
    var out = [];
    var acc = clipBase;
    var kr = clip.keptRanges();
    for (var ri = 0; ri < kr.length; ri++) {
      var r = kr[ri];
      var rDur = r.end - r.start;
      var rOutStart = acc;
      var rOutEnd = acc + rDur;
      acc = rOutEnd;
      for (var oi = 0; oi < state.textOverlays.length; oi++) {
        var ov = state.textOverlays[oi];
        var sOut = Math.max(rOutStart, ov.start);
        var eOut = Math.min(rOutEnd, ov.end);
        if (eOut > sOut) {
          out.push({ start: r.start + (sOut - rOutStart), end: r.start + (eOut - rOutStart) });
        }
      }
    }
    return out;
  }

  function captureCurrentSnapshot() {
    return M.UndoStack.capture(
      state.clips,
      state.selectedClipId,
      state.selectedSegmentIndex,
      state.enhancement,
      state.audioMix,
      state.textOverlays
    );
  }

  function showToast(msg, durationMs) {
    var el = $('stage-status-toast');
    if (!el) return;
    if (state.toastTimer) clearTimeout(state.toastTimer);
    if (!msg) {
      el.classList.add('is-hidden');
      return;
    }
    el.textContent = msg;
    el.classList.remove('is-hidden');
    if (durationMs !== 0) {
      state.toastTimer = setTimeout(function () {
        el.classList.add('is-hidden');
      }, durationMs || 3200);
    }
  }

  function setCanvasDimensions() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var rect = stageFrame.getBoundingClientRect();
    var w = Math.max(240, Math.round(rect.width));
    var h = Math.max(180, Math.round(rect.height));
    var targetW = Math.round(w * dpr);
    var targetH = Math.round(h * dpr);
    if (stageCanvas.width !== targetW || stageCanvas.height !== targetH) {
      stageCanvas.width = targetW;
      stageCanvas.height = targetH;
      stageCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    stageCanvas._cssW = w;
    stageCanvas._cssH = h;
    renderCurrentFrame();
  }

  function renderCurrentFrame() {
    var viewW = stageCanvas._cssW || stageFrame.clientWidth || 640;
    var viewH = stageCanvas._cssH || stageFrame.clientHeight || 360;
    var clip = activeClip();
    if (!clip || videoEl.readyState < 2 || !videoEl.videoWidth) {
      stageCtx.fillStyle = '#11151E';
      stageCtx.fillRect(0, 0, viewW, viewH);
      state.stageRect = null;
      return;
    }
    var d = dict();
    var res = F.renderStageFrame({
      source: videoEl,
      srcW: videoEl.videoWidth || clip.info.width,
      srcH: videoEl.videoHeight || clip.info.height,
      ctx: stageCtx,
      viewW: viewW,
      viewH: viewH,
      settings: state.enhancement,
      splitActive: state.splitPreviewActive,
      splitRatio: state.splitRatio,
      origLabel: d.origBadge,
      enhLabel: d.enhBadge,
      fadeAlpha: 1,
      overlays: state.textOverlays,
      overlayTimeSec: currentOutputTime()
    });
    state.stageRect = res || null;
  }

  function syncVolumeUI() {
    var effMuted = Boolean(state.muted || state.volume <= 0);
    var volOn = $('icon-vol-on');
    var volMuted = $('icon-vol-muted');
    var volBtn = $('btn-vol-icon');
    if (volOn) volOn.classList.toggle('is-hidden', effMuted);
    if (volMuted) volMuted.classList.toggle('is-hidden', !effMuted);
    if (volBtn) volBtn.setAttribute('aria-pressed', effMuted ? 'true' : 'false');
  }

  function applyAudioSettings() {
    var hasExtra = Boolean(state.audioTrack);
    var mixMode = hasExtra ? (state.audioMix.mode || 'video') : 'video';
    var baseMute = Boolean(state.muted || state.enhancement.audioMute || state.volume <= 0);
    var vidFactor = mixMode === 'extra' ? 0 : (mixMode === 'mix' ? M.clamp(state.audioMix.videoVolume, 0, 1.5) : 1.0);
    var videoEffectiveMute = baseMute || vidFactor <= 0.001;
    var videoVol = M.clamp(state.volume * vidFactor, 0, 1.5);

    videoEl.muted = videoEffectiveMute;
    if (liveAudio.bound) {
      videoEl.volume = 1;
      liveAudio.update(state.enhancement, videoVol, videoEffectiveMute);
    } else {
      videoEl.volume = videoEffectiveMute ? 0 : M.clamp(videoVol, 0, 1);
    }
    syncVolumeUI();
    syncExtraAudioPlayback(false);
  }

  function updateContextualVisibility() {
    var clip = activeClip();
    var hasActive = Boolean(clip);
    var strip = $('clips-strip-card');
    if (strip) strip.classList.toggle('is-hidden', state.clips.length < 2);
    var singleRem = $('btn-remove-single-clip');
    if (singleRem) singleRem.classList.toggle('is-hidden', state.clips.length !== 1);

    var showSplit = Boolean(
      hasActive &&
      (M.isEnhancementActive(state.enhancement) || state.textOverlays.length > 0 || state.splitPreviewActive)
    );
    var splitBtn = $('btn-split-preview');
    if (splitBtn) splitBtn.classList.toggle('is-hidden', !showSplit);

    var hasCuts = Boolean(
      clip &&
      (clip.segments.length > 1 || (clip.segments[0] && !clip.segments[0].kept))
    );
    var resetBtn = $('btn-reset-cuts');
    if (resetBtn) resetBtn.classList.toggle('is-hidden', !hasCuts);
  }

  function updateTimecodeAndCutButton() {
    var clip = activeClip();
    var pos = clip ? (videoEl.currentTime || 0) : 0;
    var dur = clip ? (clip.info.duration || 0) : 0;
    $('timecode-readout').textContent = M.formatTime(pos, true) + ' / ' + M.formatTime(dur, true);
    if (timeline) timeline.setPosition(pos);

    var d = dict();
    var st = d.studio || I18N.DICT.en.studio;
    var segBtn = $('btn-toggle-seg');
    if (clip && clip.segments.length) {
      var idx = M.clamp(state.selectedSegmentIndex, 0, clip.segments.length - 1);
      var seg = clip.segments[idx];
      segBtn.textContent = seg && !seg.kept ? st.cutKeep : st.cutRemove;
    } else {
      segBtn.textContent = st.cutRemove;
    }
    updateContextualVisibility();
  }

  function updateButtonsEnabled() {
    var hasClips = state.clips.length > 0;
    var clip = activeClip();
    var hasActive = Boolean(clip);
    var busy = state.exportInProgress;
    var d = dict();
    var st = d.studio || I18N.DICT.en.studio;

    $('btn-open-add').disabled = busy;
    $('lbl-btn-open-add').textContent = hasClips ? st.btnAddShort : st.btnOpenShort;
    $('btn-undo').disabled = busy || !state.undoStack.canUndo();
    $('btn-redo').disabled = busy || !state.undoStack.canRedo();
    $('btn-remove-single-clip').disabled = busy || !hasActive;

    $('tab-studio-audio').disabled = !hasClips;
    $('tab-studio-text').disabled = !hasActive;
    $('tab-studio-enhance').disabled = !hasActive;
    $('btn-toggle-export').disabled = !hasClips;
    $('btn-split-preview').disabled = !hasActive;

    $('btn-audio-load').disabled = busy;
    $('btn-audio-demo').disabled = busy;
    $('btn-audio-remove').disabled = busy || !state.audioTrack;
    $('btn-text-add').disabled = busy || !hasActive;
    $('btn-text-del').disabled = busy || !selectedTextOverlay();

    var trBtns = [
      'btn-play', 'btn-tr-start', 'btn-frame-prev', 'btn-frame-next',
      'btn-speed', 'btn-vol-icon', 'range-volume'
    ];
    for (var i = 0; i < trBtns.length; i++) {
      $(trBtns[i]).disabled = !hasActive;
    }

    var cutBtns = [
      'btn-trim-start', 'btn-trim-end', 'btn-split',
      'btn-toggle-seg', 'btn-reset-cuts',
      'btn-zoom-out', 'btn-zoom-fit', 'btn-zoom-in'
    ];
    for (var j = 0; j < cutBtns.length; j++) {
      $(cutBtns[j]).disabled = busy || !hasActive;
    }
    if (hasActive && clip && clip.segments.length <= 1 && clip.segments[0] && clip.segments[0].kept) {
      $('btn-toggle-seg').disabled = true;
    }

    $('btn-exp-start').disabled = busy || !hasClips;
    $('btn-exp-test').disabled = busy || !hasClips;
    $('btn-exp-wav').disabled = busy || !hasClips;
    $('btn-exp-png').disabled = busy || !hasActive;
    $('btn-exp-jpg').disabled = busy || !hasActive;
    $('btn-drop-demo').disabled = busy;

    if (!hasClips && state.activeStudio !== 'cut') {
      setStudioMode('cut');
    }
    updateContextualVisibility();
  }

  function updateSummaryAndSpecs() {
    var d = dict();
    var st = d.studio || I18N.DICT.en.studio;
    var x = extra();
    var clip = activeClip();
    var keptPill = $('stage-kept-pill');

    if (!state.clips.length) {
      $('summary-kept').textContent = '-';
      $('summary-saved').textContent = '-';
      $('stage-spec-pill').textContent = x.specDefault;
      if (keptPill) keptPill.classList.add('is-hidden');
      updatePreflightUI(false);
      updateContextualVisibility();
      return;
    }

    var totalKept = 0;
    var totalDur = 0;
    var keptParts = 0;
    for (var i = 0; i < state.clips.length; i++) {
      var c = state.clips[i];
      totalKept += c.effectiveDuration();
      totalDur += c.info.duration || 0;
      keptParts += c.keptRanges().length;
    }
    var saved = Math.max(0, totalDur - totalKept);
    $('summary-kept').textContent = d.keptSummaryFmt
      .replace('{kept}', M.formatTime(totalKept, true))
      .replace('{total}', M.formatTime(totalDur, true))
      .replace('{segs}', String(keptParts));
    $('summary-saved').textContent = d.cutSavedFmt.replace('{saved}', M.formatTime(saved, true));

    if (keptPill) {
      var hasDiff = saved > 0.05 || (clip && clip.segments.length > 1);
      if (hasDiff) {
        keptPill.textContent = st.keptBadgeFmt
          .replace('{kept}', M.formatTime(totalKept, true))
          .replace('{total}', M.formatTime(totalDur, true));
        keptPill.classList.remove('is-hidden');
      } else {
        keptPill.classList.add('is-hidden');
      }
    }

    if (clip) {
      var fpsTxt = clip.info.fps ? (Math.round(clip.info.fps) + ' fps') : '';
      $('stage-spec-pill').textContent =
        clip.name + ' · ' + clip.info.width + '×' + clip.info.height +
        (fpsTxt ? ' · ' + fpsTxt : '') +
        ' · ' + M.formatBytes(clip.sizeBytes);
    } else {
      $('stage-spec-pill').textContent = x.specDefault;
    }
    updatePreflightUI(false);
    updateContextualVisibility();
  }

  function detectRuntimeEnv(envOverride) {
    var ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
    var isSmallScreen = typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(max-width: 760px)').matches
      : false;
    var base = {
      deviceMemory: (typeof navigator !== 'undefined' && Number(navigator.deviceMemory)) || 0,
      cores: (typeof navigator !== 'undefined' && Number(navigator.hardwareConcurrency)) || 0,
      hasWebCodecs: typeof VideoEncoder === 'function' && typeof VideoFrame === 'function',
      isMobile: /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || isSmallScreen
    };
    if (envOverride && typeof envOverride === 'object') {
      return Object.assign(base, envOverride);
    }
    return base;
  }

  function evaluatePreflight(clips, enhancement, envOverride) {
    var list = clips || [];
    var d = dict();
    var pf = d.preflight || I18N.DICT.en.preflight;
    var env = detectRuntimeEnv(envOverride);

    if (!list.length) {
      return { level: 'ok', badge: pf.badgeOk, title: pf.titleOk, specsText: '', notes: [], autoExpand: false };
    }

    var totalBytes = 0;
    var maxClipBytes = 0;
    var totalKeptSec = 0;
    var maxW = 0;
    var maxH = 0;
    var maxFps = 0;

    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      var sb = Number(c.sizeBytes) || (c.file && Number(c.file.size)) || 0;
      totalBytes += sb;
      if (sb > maxClipBytes) maxClipBytes = sb;
      var eff = typeof c.effectiveDuration === 'function'
        ? c.effectiveDuration()
        : (c.info ? Number(c.info.duration) || 0 : 0);
      totalKeptSec += eff;
      if (c.info) {
        if ((c.info.width || 0) > maxW) maxW = c.info.width || 0;
        if ((c.info.height || 0) > maxH) maxH = c.info.height || 0;
        if ((c.info.fps || 0) > maxFps) maxFps = c.info.fps || 0;
      }
    }

    var totalMb = totalBytes / (1024 * 1024);
    var maxClipMb = maxClipBytes / (1024 * 1024);
    var enh = enhancement || state.enhancement;
    var hasHeavyFilters = Boolean(
      enh && (
        enh.deinterlace !== 'off' ||
        enh.denoise !== 'off' ||
        enh.sharpen !== 'off' ||
        enh.stabilization !== 'off'
      )
    );

    var ramLabel = env.deviceMemory >= 8
      ? pf.ramHighFmt
      : (env.deviceMemory > 0 ? pf.ramKnownFmt.replace('{gb}', String(env.deviceMemory)) : pf.ramUnknown);
    var engineLabel = env.hasWebCodecs ? pf.engineFast : pf.engineFallback;

    var level = 'ok';
    var rank = { ok: 0, warn: 1, danger: 2 };
    function raise(next) {
      if (rank[next] > rank[level]) level = next;
    }

    var notes = [];
    if (maxClipMb >= 1100 || totalMb >= 1100) {
      raise('danger');
      notes.push(pf.msgOver1100.replace('{size}', M.formatBytes(totalBytes)));
    } else if (maxClipMb >= 400 || totalMb >= 400) {
      raise('warn');
      notes.push(pf.msg400To1100.replace('{size}', M.formatBytes(totalBytes)));
    }

    if (maxClipMb > 240) {
      notes.push(pf.msgNoWaveform);
    }

    if ((env.deviceMemory > 0 && env.deviceMemory <= 4) || env.isMobile) {
      notes.push(pf.msgLowRam.replace('{ram}', ramLabel));
      raise(totalMb >= 400 ? 'danger' : 'warn');
    }

    if (totalKeptSec >= 1800) {
      raise('warn');
      notes.push(pf.msgLongDur.replace('{dur}', M.formatTime(totalKeptSec, false)));
    } else if (totalKeptSec >= 900 && hasHeavyFilters) {
      raise('warn');
      notes.push(pf.msgHeavyFiltersLong.replace('{dur}', M.formatTime(totalKeptSec, false)));
    }

    if (Math.max(maxW, maxH) >= 3200 || maxH >= 2160) {
      notes.push(pf.msg4k.replace('{res}', maxW + '×' + maxH));
    }

    if (maxFps > 35) {
      notes.push(pf.msgHighFps.replace(/\{fps\}/g, String(Math.round(maxFps))));
    }

    if (!env.hasWebCodecs) {
      raise('warn');
      notes.push(pf.msgNoWebCodecs);
    }

    if (totalMb >= 150 || totalKeptSec >= 300) {
      try {
        var compat = E.checkLosslessCompatibility(list, {
          scope: 'all',
          enhancement: M.defaultEnhancements(),
          clipTransition: 'cut',
          introOutroFade: false,
          resolution: 'original'
        });
        if (compat && compat.ok) {
          notes.push(pf.msgLosslessTip);
        }
      } catch (_) {}
    }

    if (!notes.length) {
      notes.push(
        pf.msgAllGood
          .replace('{engine}', engineLabel)
          .replace('{ram}', ramLabel)
      );
    }

    var specsParts = [
      M.formatBytes(totalBytes),
      M.formatTime(totalKeptSec, false)
    ];
    if (maxW && maxH) specsParts.push(maxW + '×' + maxH);
    if (maxFps) specsParts.push(Math.round(maxFps) + ' fps');
    specsParts.push(ramLabel);
    specsParts.push(engineLabel);

    var badge = level === 'danger' ? pf.badgeDanger : (level === 'warn' ? pf.badgeWarn : pf.badgeOk);
    var title = level === 'danger' ? pf.titleDanger : (level === 'warn' ? pf.titleWarn : pf.titleOk);

    return {
      level: level,
      badge: badge,
      title: title,
      specsText: specsParts.join(' · '),
      notes: notes,
      autoExpand: level !== 'ok'
    };
  }

  function updatePreflightUI(forceAutoExpand, overrideResult) {
    var bar = $('ve-preflight-bar');
    var chip = $('stage-preflight-chip');
    var chipDot = $('pf-chip-dot');
    var chipStatus = $('pf-chip-status');
    if (!bar) return;

    var res = overrideResult || evaluatePreflight(state.clips, state.enhancement);
    var d = dict();
    var st = d.studio || I18N.DICT.en.studio;

    if (!overrideResult && !state.clips.length) {
      bar.classList.add('is-hidden');
      state.preflightExpanded = false;
      if (chip) {
        chip.classList.remove('is-ok', 'is-warn', 'is-danger');
        chip.setAttribute('aria-expanded', 'false');
      }
      if (chipDot) {
        chipDot.classList.remove('is-warn', 'is-danger');
        chipDot.classList.add('is-ok');
      }
      if (chipStatus) {
        chipStatus.textContent = '';
        chipStatus.classList.add('is-hidden');
      }
      return res;
    }

    if (chip) {
      chip.classList.remove('is-ok', 'is-warn', 'is-danger');
      chip.classList.add('is-' + res.level);
    }
    if (chipDot) {
      chipDot.classList.remove('is-ok', 'is-warn', 'is-danger');
      chipDot.classList.add('is-' + res.level);
    }
    if (chipStatus) {
      var shortLbl = res.level === 'danger' ? st.pfWarning : (res.level === 'warn' ? st.pfNotice : st.pfReady);
      chipStatus.textContent = shortLbl + ' \u25BE';
      chipStatus.classList.remove('is-hidden');
    }

    bar.classList.remove('is-ok', 'is-warn', 'is-danger');
    bar.classList.add('is-' + res.level);

    $('pf-badge').textContent = res.badge;
    $('pf-title').textContent = res.title;
    $('pf-specs').textContent = res.specsText;

    var listEl = $('pf-list');
    while (listEl.firstChild) listEl.removeChild(listEl.firstChild);
    for (var i = 0; i < res.notes.length; i++) {
      var li = document.createElement('li');
      li.textContent = res.notes[i];
      listEl.appendChild(li);
    }

    if (forceAutoExpand) {
      state.preflightExpanded = res.autoExpand;
    }

    bar.classList.toggle('is-hidden', !state.preflightExpanded);
    if (chip) {
      chip.setAttribute('aria-expanded', state.preflightExpanded ? 'true' : 'false');
    }
    return res;
  }

  ns.Preflight = {
    evaluate: evaluatePreflight,
    refresh: updatePreflightUI
  };

  function renderClipList() {
    var listEl = $('clip-list');
    var d = dict();
    while (listEl.firstChild) listEl.removeChild(listEl.firstChild);

    if (!state.clips.length) {
      var empty = document.createElement('li');
      empty.className = 've-clip-empty';
      empty.id = 'clip-empty-note';
      empty.textContent = d.clipsEmpty;
      listEl.appendChild(empty);
      dropOverlay.classList.remove('is-hidden');
      updateSummaryAndSpecs();
      return;
    }

    dropOverlay.classList.add('is-hidden');

    state.clips.forEach(function (clip, idx) {
      var li = document.createElement('li');
      li.className = 've-clip-item' + (clip.id === state.selectedClipId ? ' is-selected' : '');
      li.setAttribute('draggable', 'true');
      li.dataset.clipId = clip.id;

      li.addEventListener('click', function (ev) {
        if (ev.target && ev.target.tagName === 'BUTTON') return;
        selectClip(clip.id, 0, false);
      });

      li.addEventListener('dragstart', function (ev) {
        state.draggingClipIdx = idx;
        li.classList.add('is-dragging');
        if (ev.dataTransfer) {
          ev.dataTransfer.effectAllowed = 'move';
          ev.dataTransfer.setData('text/plain', clip.id);
        }
      });
      li.addEventListener('dragend', function () {
        state.draggingClipIdx = -1;
        li.classList.remove('is-dragging');
      });
      li.addEventListener('dragover', function (ev) {
        ev.preventDefault();
        if (ev.dataTransfer) ev.dataTransfer.dropEffect = 'move';
      });
      li.addEventListener('drop', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        var from = state.draggingClipIdx;
        var to = idx;
        if (from >= 0 && to >= 0 && from !== to) {
          reorderClips(from, to);
        }
      });

      var top = document.createElement('div');
      top.className = 've-clip-top';
      var nameSpan = document.createElement('span');
      nameSpan.className = 've-clip-name';
      nameSpan.textContent = (idx + 1) + '. ' + clip.name;
      top.appendChild(nameSpan);

      var meta = document.createElement('div');
      meta.className = 've-clip-meta';
      meta.textContent =
        M.formatTime(clip.effectiveDuration(), true) + ' / ' +
        M.formatTime(clip.info.duration, true) + ' · ' +
        clip.info.width + '×' + clip.info.height;

      var actions = document.createElement('div');
      actions.className = 've-clip-actions';

      var btnUp = document.createElement('button');
      btnUp.type = 'button';
      btnUp.className = 've-btn is-xs';
      btnUp.textContent = '\u25C0';
      btnUp.title = d.moveUp;
      btnUp.setAttribute('aria-label', d.moveUp);
      btnUp.disabled = idx === 0 || state.exportInProgress;
      btnUp.addEventListener('click', function () {
        reorderClips(idx, idx - 1);
      });

      var btnDown = document.createElement('button');
      btnDown.type = 'button';
      btnDown.className = 've-btn is-xs';
      btnDown.textContent = '\u25B6';
      btnDown.title = d.moveDown;
      btnDown.setAttribute('aria-label', d.moveDown);
      btnDown.disabled = idx === state.clips.length - 1 || state.exportInProgress;
      btnDown.addEventListener('click', function () {
        reorderClips(idx, idx + 1);
      });

      var btnRem = document.createElement('button');
      btnRem.type = 'button';
      btnRem.className = 've-btn is-xs is-danger';
      btnRem.textContent = '\u00D7';
      btnRem.title = d.removeClip;
      btnRem.setAttribute('aria-label', d.removeClip);
      btnRem.disabled = state.exportInProgress;
      btnRem.addEventListener('click', function () {
        removeClipById(clip.id);
      });

      actions.appendChild(btnUp);
      actions.appendChild(btnDown);
      actions.appendChild(btnRem);

      li.appendChild(top);
      li.appendChild(meta);
      li.appendChild(actions);
      listEl.appendChild(li);
    });

    updateSummaryAndSpecs();
  }

  function pushUndoSnapshot() {
    state.undoStack.push(captureCurrentSnapshot());
    updateButtonsEnabled();
  }

  function syncExtraAudioPlayback(forceSeek) {
    if (!state.audioTrack || state.audioMix.mode === 'video') {
      try { if (!extraAudioEl.paused) extraAudioEl.pause(); } catch (_) {}
      extraAudioEl.muted = true;
      return;
    }

    var outT = currentOutputTime();
    var offset = Math.max(0, Number(state.audioMix.startOffset) || 0);
    var extDur = Math.max(0.05, state.audioTrack.duration || extraAudioEl.duration || 0);
    var relT = outT - offset;
    var totalDur = Math.max(0.1, totalOutputDuration());

    if (relT < 0 || (!state.audioMix.loop && relT >= extDur)) {
      try { if (!extraAudioEl.paused) extraAudioEl.pause(); } catch (_) {}
      extraAudioEl.muted = true;
      return;
    }

    var trackT = state.audioMix.loop ? (relT % extDur) : relT;
    var winDur = state.audioMix.loop
      ? Math.max(0.05, totalDur - offset)
      : Math.min(extDur, Math.max(0.05, totalDur - offset));
    var fIn = Math.min(Math.max(0, Number(state.audioMix.fadeIn) || 0), winDur * 0.4);
    var fOut = Math.min(Math.max(0, Number(state.audioMix.fadeOut) || 0), winDur * 0.4);
    var fadeMul = 1;
    if (fIn > 0.01 && relT < fIn) fadeMul *= M.clamp(relT / fIn, 0, 1);
    if (fOut > 0.01 && relT > winDur - fOut) fadeMul *= M.clamp((winDur - relT) / fOut, 0, 1);

    var baseMute = Boolean(state.muted || state.enhancement.audioMute || state.volume <= 0);
    var extraFactor = M.clamp(state.audioMix.extraVolume, 0, 1.5);
    extraAudioEl.muted = baseMute || extraFactor <= 0.001;
    extraAudioEl.volume = extraAudioEl.muted ? 0 : M.clamp(state.volume * extraFactor * fadeMul, 0, 1);
    extraAudioEl.playbackRate = state.playbackRate;
    extraAudioEl.loop = Boolean(state.audioMix.loop);

    if (extraAudioEl.readyState >= 1) {
      if (forceSeek || Math.abs((extraAudioEl.currentTime || 0) - trackT) > 0.18) {
        try { extraAudioEl.currentTime = M.clamp(trackT, 0, Math.max(0, extDur - 0.02)); } catch (_) {}
      }
    }

    if (state.isPlaying) {
      if (extraAudioEl.paused) {
        var ep = extraAudioEl.play();
        if (ep && typeof ep.catch === 'function') ep.catch(function () {});
      }
    } else if (!extraAudioEl.paused) {
      try { extraAudioEl.pause(); } catch (_) {}
    }
  }

  function syncAudioTrackUI() {
    var d = dict();
    var au = d.audioStudio || I18N.DICT.en.audioStudio;
    var hasExtra = Boolean(state.audioTrack);
    var mode = hasExtra ? (state.audioMix.mode || 'video') : 'video';

    var qSwitch = $('stage-sound-switch');
    if (qSwitch) {
      qSwitch.classList.toggle('is-hidden', !hasExtra || !state.clips.length);
    }

    var pill = $('audio-track-pill');
    if (pill) {
      if (hasExtra) {
        pill.textContent = au.loadedFmt
          .replace('{name}', state.audioTrack.name)
          .replace('{dur}', M.formatTime(state.audioTrack.duration, true));
        pill.classList.remove('is-hidden');
      } else {
        pill.textContent = '';
        pill.classList.add('is-hidden');
      }
    }

    var modeBtns = [
      ['btn-snd-video', 'video'],
      ['btn-snd-extra', 'extra'],
      ['btn-snd-mix', 'mix'],
      ['btn-q-snd-video', 'video'],
      ['btn-q-snd-extra', 'extra'],
      ['btn-q-snd-mix', 'mix']
    ];
    modeBtns.forEach(function (pair) {
      var b = $(pair[0]);
      if (!b) return;
      var active = mode === pair[1];
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
      b.classList.toggle('is-active', active);
      if (pair[1] !== 'video') b.disabled = !hasExtra || state.exportInProgress;
      else b.disabled = state.exportInProgress;
    });

    $('btn-audio-remove').disabled = !hasExtra || state.exportInProgress;
    $('rng-mix-video').disabled = !hasExtra || mode === 'extra';
    $('rng-mix-extra').disabled = !hasExtra || mode === 'video';
    $('num-audio-offset').disabled = !hasExtra;
    $('btn-audio-offset-now').disabled = !hasExtra || !activeClip();
    $('num-audio-fi').disabled = !hasExtra;
    $('num-audio-fo').disabled = !hasExtra;
    $('chk-audio-loop').disabled = !hasExtra;

    var vPct = Math.round(M.clamp(state.audioMix.videoVolume, 0, 1.5) * 100);
    var ePct = Math.round(M.clamp(state.audioMix.extraVolume, 0, 1.5) * 100);
    $('rng-mix-video').value = String(vPct);
    $('val-mix-video').textContent = vPct + '%';
    $('rng-mix-extra').value = String(ePct);
    $('val-mix-extra').textContent = ePct + '%';
    $('num-audio-offset').value = String(state.audioMix.startOffset || 0);
    $('num-audio-fi').value = String(state.audioMix.fadeIn !== undefined ? state.audioMix.fadeIn : 0.3);
    $('num-audio-fo').value = String(state.audioMix.fadeOut !== undefined ? state.audioMix.fadeOut : 0.5);
    $('chk-audio-loop').checked = Boolean(state.audioMix.loop);

    $('badge-audio-active').classList.toggle('is-hidden', !(hasExtra && mode !== 'video'));
    applyAudioSettings();
    updateExportUI();
  }

  function setAudioMode(mode) {
    if ((mode === 'extra' || mode === 'mix') && !state.audioTrack) return;
    if (state.audioMix.mode === mode) return;
    pushUndoSnapshot();
    state.audioMix.mode = mode;
    syncAudioTrackUI();
    syncExtraAudioPlayback(true);
  }

  async function loadExtraAudioFile(file) {
    if (!file || state.exportInProgress) return;
    var d = dict();
    var au = d.audioStudio || I18N.DICT.en.audioStudio;
    try {
      var res = await E.probeAudioFile(file);
      if (state.audioTrack && state.audioTrack.objectUrl && state.audioTrack.objectUrl.indexOf('blob:') === 0) {
        try { URL.revokeObjectURL(state.audioTrack.objectUrl); } catch (_) {}
      }
      state.audioTrack = {
        file: file,
        objectUrl: res.objectUrl,
        name: res.name || file.name,
        duration: res.duration,
        sizeBytes: res.sizeBytes || file.size || 0
      };
      extraAudioEl.setAttribute('src', res.objectUrl);
      extraAudioEl.load();
      if (state.audioMix.mode === 'video') {
        pushUndoSnapshot();
        state.audioMix.mode = 'mix';
      }
      syncAudioTrackUI();
      syncExtraAudioPlayback(true);
      updateButtonsEnabled();
      showToast(state.audioTrack.name + ' (' + M.formatTime(res.duration, true) + ')', 3000);
    } catch (_) {
      showToast(extra().errorPrefix + au.errLoad, 4500);
    }
  }

  async function handleLoadDemoAudio() {
    if (state.exportInProgress) return;
    var btn = $('btn-audio-demo');
    btn.disabled = true;
    try {
      var demoWav = await DG.generateDemoSoundtrackFile(state.lang);
      await loadExtraAudioFile(demoWav);
    } finally {
      btn.disabled = state.exportInProgress;
      updateButtonsEnabled();
    }
  }

  function removeExtraAudio() {
    if (!state.audioTrack || state.exportInProgress) return;
    pausePlayback();
    pushUndoSnapshot();
    if (state.audioTrack.objectUrl && state.audioTrack.objectUrl.indexOf('blob:') === 0) {
      try { URL.revokeObjectURL(state.audioTrack.objectUrl); } catch (_) {}
    }
    state.audioTrack = null;
    state.audioMix.mode = 'video';
    extraAudioEl.removeAttribute('src');
    extraAudioEl.load();
    syncAudioTrackUI();
    updateButtonsEnabled();
  }

  function selectedTextOverlay() {
    if (!state.selectedTextId) return null;
    for (var i = 0; i < state.textOverlays.length; i++) {
      if (state.textOverlays[i].id === state.selectedTextId) return state.textOverlays[i];
    }
    return null;
  }

  function seekToOutputTime(targetOutSec) {
    var t = Math.max(0, Number(targetOutSec) || 0);
    if (!state.playAllClips || state.clips.length <= 1) {
      var clip = activeClip() || state.clips[0];
      if (!clip) return;
      var kr = clip.keptRanges();
      var acc = 0;
      for (var i = 0; i < kr.length; i++) {
        var r = kr[i];
        var d = r.end - r.start;
        if (t <= acc + d || i === kr.length - 1) {
          seekTo(M.clamp(r.start + Math.max(0, t - acc), 0, clip.info.duration - 0.01));
          return;
        }
        acc += d;
      }
      seekTo(t);
      return;
    }

    var cursor = 0;
    for (var ci = 0; ci < state.clips.length; ci++) {
      var c = state.clips[ci];
      var krC = c.keptRanges();
      for (var ri = 0; ri < krC.length; ri++) {
        var rng = krC[ri];
        var segD = rng.end - rng.start;
        if (t <= cursor + segD || (ci === state.clips.length - 1 && ri === krC.length - 1)) {
          var local = M.clamp(rng.start + Math.max(0, t - cursor), 0, c.info.duration - 0.01);
          if (state.selectedClipId === c.id) {
            seekTo(local);
          } else {
            selectClip(c.id, local, false);
          }
          return;
        }
        cursor += segD;
      }
    }
  }

  function syncTextStudioUI() {
    var d = dict();
    var tx = d.textStudio || I18N.DICT.en.textStudio;
    var listEl = $('text-overlay-list');
    while (listEl.firstChild) listEl.removeChild(listEl.firstChild);

    if (!state.textOverlays.length) {
      var emptyDiv = document.createElement('div');
      emptyDiv.className = 've-text-empty';
      emptyDiv.textContent = tx.emptyList;
      listEl.appendChild(emptyDiv);
    } else {
      state.textOverlays.forEach(function (ov, idx) {
        var chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 've-text-chip';
        chip.setAttribute('aria-pressed', ov.id === state.selectedTextId ? 'true' : 'false');
        var labelTxt = (ov.text || ov.subtext || tx.defaultMain).trim();
        if (labelTxt.length > 26) labelTxt = labelTxt.slice(0, 26) + '...';
        chip.textContent = (idx + 1) + '. ' + labelTxt + ' (' + M.formatTime(ov.start, true) + '-' + M.formatTime(ov.end, true) + ')';
        chip.addEventListener('click', function () {
          state.selectedTextId = ov.id;
          var curOut = currentOutputTime();
          if (curOut < ov.start || curOut > ov.end) {
            var mid = ov.start + Math.min(0.65, Math.max(0.15, (ov.end - ov.start) * 0.35));
            seekToOutputTime(mid);
          }
          syncTextStudioUI();
          updateButtonsEnabled();
        });
        listEl.appendChild(chip);
      });
    }

    var sel = selectedTextOverlay();
    $('text-editor-fields').classList.toggle('is-hidden', !sel);
    $('btn-text-del').disabled = !sel || state.exportInProgress;

    if (sel) {
      if (document.activeElement !== $('inp-text-main')) $('inp-text-main').value = sel.text || '';
      if (document.activeElement !== $('inp-text-sub')) $('inp-text-sub').value = sel.subtext || '';
      if (document.activeElement !== $('num-text-start')) $('num-text-start').value = String(sel.start);
      if (document.activeElement !== $('num-text-end')) $('num-text-end').value = String(sel.end);
      $('sel-text-anim').value = sel.anim || 'fade';
      if (document.activeElement !== $('num-text-fi')) $('num-text-fi').value = String(sel.fadeIn !== undefined ? sel.fadeIn : 0.5);
      if (document.activeElement !== $('num-text-fo')) $('num-text-fo').value = String(sel.fadeOut !== undefined ? sel.fadeOut : 0.5);
      $('sel-text-style').value = sel.style || 'editorial_card';
      $('sel-text-pos').value = sel.pos || 'bottom';
      $('sel-text-size').value = sel.size || 'md';
      $('inp-text-color').value = sel.color || '#ffffff';
    }

    var countBadge = $('badge-text-count');
    countBadge.textContent = String(state.textOverlays.length);
    countBadge.classList.toggle('is-hidden', state.textOverlays.length === 0);

    if (timeline) timeline.setTextOverlays(timelineOverlaysForActiveClip());
    updateExportUI();
    renderCurrentFrame();
  }

  function addTextOverlayAtPlayhead() {
    var clip = activeClip();
    if (!clip || state.exportInProgress) return;
    var tx = (dict().textStudio) || I18N.DICT.en.textStudio;
    pushUndoSnapshot();

    var curOut = Math.round(currentOutputTime() * 10) / 10;
    var totalOut = Math.max(curOut + 1, Math.round(totalOutputDuration() * 10) / 10);
    var t0 = curOut;
    var t1 = Math.min(totalOut, Math.round((t0 + 3.5) * 10) / 10);
    if (t1 - t0 < 0.8) {
      t0 = Math.max(0, Math.round((totalOut - 2.0) * 10) / 10);
      t1 = Math.max(t0 + 0.8, totalOut);
    }

    var ov = M.createTextOverlay({
      id: 'txt-' + (++state.textSeq),
      text: tx.defaultMain,
      subtext: tx.defaultSub,
      start: t0,
      end: t1
    });
    state.textOverlays.push(ov);
    state.selectedTextId = ov.id;

    // Step slightly past fade-in start if paused right at t0 so the title appears immediately on screen
    if (!state.isPlaying && currentOutputTime() <= ov.start + 0.12 && clip.info.duration > (videoEl.currentTime || 0) + 0.7) {
      var previewAt = Math.min(ov.start + 0.6, ov.end - 0.15);
      seekToOutputTime(previewAt);
    }

    syncTextStudioUI();
    updateButtonsEnabled();
  }

  function deleteSelectedTextOverlay() {
    if (!state.selectedTextId || state.exportInProgress) return;
    var idx = -1;
    for (var i = 0; i < state.textOverlays.length; i++) {
      if (state.textOverlays[i].id === state.selectedTextId) { idx = i; break; }
    }
    if (idx < 0) return;
    pushUndoSnapshot();
    state.textOverlays.splice(idx, 1);
    if (state.textOverlays.length) {
      state.selectedTextId = state.textOverlays[Math.min(idx, state.textOverlays.length - 1)].id;
    } else {
      state.selectedTextId = null;
    }
    syncTextStudioUI();
    updateButtonsEnabled();
  }

  function syncEnhancementInputsToState() {
    var e = state.enhancement;
    $('sel-deinterlace').value = e.deinterlace;
    $('sel-denoise').value = e.denoise;
    $('sel-sharpen').value = e.sharpen;
    $('sel-stabilize').value = e.stabilization;
    $('num-crop-top').value = String(e.cropTop || 0);
    $('num-crop-bottom').value = String(e.cropBottom || 0);
    $('num-crop-sides').value = String(e.cropSides || 0);

    $('rng-brightness').value = String(e.brightness || 0);
    $('val-brightness').textContent = String(e.brightness || 0);
    $('rng-contrast').value = String(e.contrast || 0);
    $('val-contrast').textContent = String(e.contrast || 0);
    $('rng-saturation').value = String(e.saturation || 0);
    $('val-saturation').textContent = String(e.saturation || 0);

    $('rng-color-rc').value = String(e.colorRedCyan || 0);
    $('val-color-rc').textContent = String(e.colorRedCyan || 0);
    $('rng-color-gm').value = String(e.colorGreenMagenta || 0);
    $('val-color-gm').textContent = String(e.colorGreenMagenta || 0);
    $('rng-color-by').value = String(e.colorBlueYellow || 0);
    $('val-color-by').textContent = String(e.colorBlueYellow || 0);

    $('sel-rotate').value = String(e.rotation || 0);
    $('chk-flip-h').checked = Boolean(e.flipH);
    $('chk-flip-v').checked = Boolean(e.flipV);
    $('sel-aspect-ratio').value = e.aspectRatio || 'original';
    $('sel-aspect-mode').value = e.aspectMode || 'cover';

    $('sel-audio-denoise').value = e.audioDenoise || 'off';
    $('chk-audio-norm').checked = Boolean(e.audioNormalize);
    $('rng-audio-gain').value = String(e.audioGain || 0);
    $('val-audio-gain').textContent = (e.audioGain || 0) + ' dB';
    $('chk-audio-mute').checked = Boolean(e.audioMute);

    $('sel-enh-preset').value = M.detectMatchingPreset(e);
    $('badge-enhance-active').classList.toggle('is-hidden', !M.isEnhancementActive(e));
    applyAudioSettings();
    updateExportUI();
    updatePreflightUI(false);
    renderCurrentFrame();
  }

  function restoreSnapshot(snap) {
    if (!snap) return;
    pausePlayback();
    state.clips = snap.clips.map(function (c) { return c.clone(); });
    state.selectedClipId = snap.selectedClipId;
    state.selectedSegmentIndex = snap.selectedSegmentIndex || 0;
    state.enhancement = M.cloneEnhancements(snap.enhancement || M.defaultEnhancements());
    state.audioMix = M.cloneAudioMix(snap.audioMix);
    state.textOverlays = M.cloneTextOverlays(snap.textOverlays);
    if (state.selectedTextId && !selectedTextOverlay()) {
      state.selectedTextId = state.textOverlays.length ? state.textOverlays[0].id : null;
    } else if (!state.selectedTextId && state.textOverlays.length) {
      state.selectedTextId = state.textOverlays[0].id;
    }
    if (state.selectedClipId && !activeClip() && state.clips.length) {
      state.selectedClipId = state.clips[0].id;
    }
    syncEnhancementInputsToState();
    syncAudioTrackUI();
    syncTextStudioUI();
    var clip = activeClip();
    if (clip) {
      loadClipIntoPlayer(clip, null, false);
    } else {
      clearPlayer();
    }
    renderClipList();
    updateButtonsEnabled();
  }

  function clearPlayer() {
    pausePlayback();
    videoEl.removeAttribute('src');
    videoEl.load();
    try { extraAudioEl.pause(); } catch (_) {}
    if (timeline) {
      timeline.setClip(null, 0);
      timeline.setTextOverlays([]);
    }
    updateTimecodeAndCutButton();
    renderCurrentFrame();
  }

  function loadClipIntoPlayer(clip, seekSec, autoPlay) {
    if (!clip) {
      clearPlayer();
      return;
    }
    var needNewSrc = videoEl.getAttribute('src') !== clip.objectUrl;
    var targetTime = typeof seekSec === 'number'
      ? M.clamp(seekSec, 0, Math.max(0, clip.info.duration - 0.01))
      : M.clamp(videoEl.currentTime || 0, 0, Math.max(0, clip.info.duration - 0.01));

    timeline.setClip(clip, state.selectedSegmentIndex);
    timeline.setTextOverlays(timelineOverlaysForActiveClip());

    function finishSeek() {
      videoEl.playbackRate = state.playbackRate;
      applyAudioSettings();
      if (Math.abs((videoEl.currentTime || 0) - targetTime) > 0.01) {
        videoEl.currentTime = targetTime;
      } else {
        renderCurrentFrame();
        updateTimecodeAndCutButton();
      }
      if (autoPlay) {
        startPlayback();
      }
    }

    if (needNewSrc) {
      videoEl.setAttribute('src', clip.objectUrl);
      videoEl.load();
      videoEl.addEventListener('loadeddata', function onLd() {
        videoEl.removeEventListener('loadeddata', onLd);
        finishSeek();
      });
    } else {
      finishSeek();
    }
  }

  function selectClip(clipId, startSec, autoPlay) {
    var found = null;
    for (var i = 0; i < state.clips.length; i++) {
      if (state.clips[i].id === clipId) {
        found = state.clips[i];
        break;
      }
    }
    if (!found) return;
    if (!autoPlay) pausePlayback();
    state.selectedClipId = found.id;
    state.selectedSegmentIndex = 0;
    var seekTo = typeof startSec === 'number' ? startSec : 0;
    if (state.skipCuts) {
      var firstKept = found.nextKeptTime(seekTo);
      if (firstKept !== null) seekTo = firstKept;
    }
    loadClipIntoPlayer(found, seekTo, Boolean(autoPlay));
    renderClipList();
    updateButtonsEnabled();
    updateExportUI();
  }

  function reorderClips(fromIdx, toIdx) {
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= state.clips.length || toIdx >= state.clips.length) {
      return;
    }
    pushUndoSnapshot();
    var moved = state.clips.splice(fromIdx, 1)[0];
    state.clips.splice(toIdx, 0, moved);
    renderClipList();
    updateExportUI();
    updateButtonsEnabled();
  }

  function removeClipById(clipId) {
    var idx = -1;
    for (var i = 0; i < state.clips.length; i++) {
      if (state.clips[i].id === clipId) {
        idx = i;
        break;
      }
    }
    if (idx < 0) return;
    pausePlayback();
    pushUndoSnapshot();
    state.clips.splice(idx, 1);
    if (state.selectedClipId === clipId) {
      if (state.clips.length) {
        var nextIdx = Math.min(idx, state.clips.length - 1);
        state.selectedClipId = state.clips[nextIdx].id;
        state.selectedSegmentIndex = 0;
        loadClipIntoPlayer(state.clips[nextIdx], 0, false);
      } else {
        state.selectedClipId = null;
        clearPlayer();
      }
    }
    renderClipList();
    updateButtonsEnabled();
    updateExportUI();
  }

  function revokeUnusedUrls(oldClips, keepClips) {
    var keptMap = {};
    for (var i = 0; i < keepClips.length; i++) {
      keptMap[keepClips[i].objectUrl] = true;
    }
    for (var j = 0; j < oldClips.length; j++) {
      var u = oldClips[j].objectUrl;
      if (u && !keptMap[u] && u.indexOf('blob:') === 0) {
        try { URL.revokeObjectURL(u); } catch (_) {}
      }
    }
  }

  async function loadFiles(fileList, replaceAll) {
    if (!fileList || !fileList.length || state.exportInProgress) return;
    pausePlayback();
    var files = Array.prototype.slice.call(fileList);
    var d = dict();
    showToast(d.statusLoading, 0);

    var mySession = ++state.loadSessionId;
    var oldClips = state.clips.slice();
    if (replaceAll) {
      pushUndoSnapshot();
      state.undoStack.clear();
      state.clips = [];
      state.selectedClipId = null;
      clearPlayer();
      renderClipList();
    } else if (state.clips.length) {
      pushUndoSnapshot();
    }

    var newlyAdded = [];
    for (var i = 0; i < files.length; i++) {
      var f = files[i];
      try {
        var probed = await E.probeVideoFile(f);
        var cid = 'clip-' + (++state.clipSeq);
        var clip = new M.ClipItem({
          id: cid,
          file: f,
          objectUrl: probed.objectUrl,
          name: f.name || ('clip-' + state.clipSeq + '.mp4'),
          sizeBytes: f.size || 0,
          isDemo: Boolean(f._isDemo),
          info: probed.info
        });
        state.clips.push(clip);
        newlyAdded.push(clip);
      } catch (err) {
        showToast(extra().errorPrefix + d.errUnsupported, 4500);
      }
    }

    if (replaceAll) {
      revokeUnusedUrls(oldClips, state.clips);
    }

    showToast('', 0);

    if (newlyAdded.length) {
      if (!state.selectedClipId) {
        state.selectedClipId = newlyAdded[0].id;
        state.selectedSegmentIndex = 0;
      }
      renderClipList();
      updateButtonsEnabled();
      updateExportUI();
      updatePreflightUI(true);
      var first = activeClip();
      if (first) {
        var initSeek = first.isDemo ? Math.min(0.6, first.info.duration * 0.1) : 0;
        loadClipIntoPlayer(first, initSeek, false);
      }
      // Background non-blocking waveform + filmstrip extraction
      newlyAdded.forEach(function (c) {
        var cancelCheck = function () {
          return state.loadSessionId !== mySession || !state.clips.some(function (x) { return x.id === c.id; });
        };
        E.extractWaveform(c, function () {
          if (timeline && activeClip() && activeClip().id === c.id) {
            timeline.draw();
          }
        }, cancelCheck);
        E.extractThumbnails(c, function () {
          if (timeline && activeClip() && activeClip().id === c.id) {
            timeline.draw();
          }
        }, cancelCheck);
      });
    } else {
      renderClipList();
      updateButtonsEnabled();
    }
  }

  async function handleLoadDemo() {
    if (state.exportInProgress) return;
    var d = dict();
    showToast(d.demoLoading, 0);
    $('btn-drop-demo').disabled = true;
    try {
      var demoFile = await DG.generateDemoClipFile(state.lang);
      demoFile._isDemo = true;
      await loadFiles([demoFile], true);
      showToast(demoFile.name + ' (' + M.formatBytes(demoFile.size) + ')', 3000);
    } catch (err) {
      showToast(extra().errorPrefix + (err && err.message ? err.message : d.errUnsupported), 4500);
    } finally {
      updateButtonsEnabled();
    }
  }

  function tickPlayback() {
    if (!state.isPlaying) return;
    var clip = activeClip();
    if (!clip) {
      pausePlayback();
      return;
    }

    var curT = videoEl.currentTime || 0;
    if (state.skipCuts) {
      var segIdx = clip.segmentIndexAt(curT);
      if (segIdx >= 0 && !clip.segments[segIdx].kept) {
        var nextT = clip.nextKeptTime(curT);
        if (nextT !== null && nextT > curT) {
          videoEl.currentTime = nextT;
        } else {
          handleClipPlaybackFinished();
          return;
        }
      }
    }

    curT = videoEl.currentTime || 0;
    if (timeline) {
      timeline.setPosition(curT);
      timeline.ensureTimeVisible(curT);
    }
    syncExtraAudioPlayback(false);
    updateTimecodeAndCutButton();
    renderCurrentFrame();

    if (videoEl.ended) {
      handleClipPlaybackFinished();
      return;
    }
    state.rafId = requestAnimationFrame(tickPlayback);
  }

  function handleClipPlaybackFinished() {
    var idx = activeClipIndex();
    if (state.playAllClips && idx >= 0 && idx + 1 < state.clips.length) {
      var nextClip = state.clips[idx + 1];
      selectClip(nextClip.id, 0, true);
      return;
    }
    pausePlayback();
    var clip = activeClip();
    if (clip && state.skipCuts) {
      var kr = clip.keptRanges();
      if (kr.length) {
        var endT = kr[kr.length - 1].end;
        videoEl.currentTime = Math.max(0, endT - 0.02);
      }
    }
  }

  function syncPlayButtonUI(playing) {
    var iPlay = $('icon-play');
    var iPause = $('icon-pause');
    var btn = $('btn-play');
    var d = dict();
    if (iPlay) iPlay.classList.toggle('is-hidden', playing);
    if (iPause) iPause.classList.toggle('is-hidden', !playing);
    if (btn) btn.setAttribute('aria-label', playing ? d.trPause : d.trPlay);
  }

  function startPlayback() {
    var clip = activeClip();
    if (!clip) return;
    if (state.skipCuts) {
      var curT = videoEl.currentTime || 0;
      var segIdx = clip.segmentIndexAt(curT);
      if (segIdx >= 0 && !clip.segments[segIdx].kept) {
        var nT = clip.nextKeptTime(curT);
        if (nT !== null) {
          videoEl.currentTime = nT;
        } else {
          var firstK = clip.nextKeptTime(0);
          if (firstK !== null) videoEl.currentTime = firstK;
        }
      } else if (curT >= clip.info.duration - 0.04) {
        var restartK = clip.nextKeptTime(0);
        videoEl.currentTime = restartK !== null ? restartK : 0;
      }
    }

    liveAudio.ensureConnected();
    applyAudioSettings();
    videoEl.playbackRate = state.playbackRate;
    var p = videoEl.play();
    if (p && typeof p.catch === 'function') {
      p.catch(function () {});
    }
    state.isPlaying = true;
    syncExtraAudioPlayback(true);
    syncPlayButtonUI(true);
    if (state.rafId) cancelAnimationFrame(state.rafId);
    state.rafId = requestAnimationFrame(tickPlayback);
  }

  function pausePlayback() {
    state.isPlaying = false;
    if (state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = 0;
    }
    try { videoEl.pause(); } catch (_) {}
    try { extraAudioEl.pause(); } catch (_) {}
    syncPlayButtonUI(false);
    renderCurrentFrame();
    updateTimecodeAndCutButton();
  }

  function togglePlayback() {
    if (!activeClip()) return;
    if (state.isPlaying) pausePlayback();
    else startPlayback();
  }

  function seekTo(sec) {
    var clip = activeClip();
    if (!clip) return;
    var t = M.clamp(sec, 0, Math.max(0, clip.info.duration - 0.005));
    videoEl.currentTime = t;
    if (timeline) timeline.setPosition(t);
    syncExtraAudioPlayback(true);
    updateTimecodeAndCutButton();
    renderCurrentFrame();
  }

  // Non-destructive cut operations
  function doTrimStart() {
    var clip = activeClip();
    if (!clip) return;
    var t = videoEl.currentTime || 0;
    pushUndoSnapshot();
    var ok = clip.trimStartTo(t);
    if (!ok) {
      state.undoStack.undoList.pop();
      updateButtonsEnabled();
      return;
    }
    state.selectedSegmentIndex = Math.max(0, clip.segmentIndexAt(t + 0.002));
    timeline.setClip(clip, state.selectedSegmentIndex);
    timeline.setTextOverlays(timelineOverlaysForActiveClip());
    renderClipList();
    updateTimecodeAndCutButton();
    updateButtonsEnabled();
    updateExportUI();
  }

  function doTrimEnd() {
    var clip = activeClip();
    if (!clip) return;
    var t = videoEl.currentTime || 0;
    pushUndoSnapshot();
    var ok = clip.trimEndTo(t);
    if (!ok) {
      state.undoStack.undoList.pop();
      updateButtonsEnabled();
      return;
    }
    state.selectedSegmentIndex = Math.max(0, clip.segmentIndexAt(Math.max(0, t - 0.05)));
    timeline.setClip(clip, state.selectedSegmentIndex);
    timeline.setTextOverlays(timelineOverlaysForActiveClip());
    renderClipList();
    updateTimecodeAndCutButton();
    updateButtonsEnabled();
    updateExportUI();
  }

  function doSplit() {
    var clip = activeClip();
    if (!clip) return;
    var t = videoEl.currentTime || 0;
    pushUndoSnapshot();
    var ok = clip.splitAt(t);
    if (!ok) {
      state.undoStack.undoList.pop();
      updateButtonsEnabled();
      return;
    }
    state.selectedSegmentIndex = Math.max(0, clip.segmentIndexAt(t + 0.002));
    timeline.setClip(clip, state.selectedSegmentIndex);
    timeline.setTextOverlays(timelineOverlaysForActiveClip());
    renderClipList();
    updateTimecodeAndCutButton();
    updateButtonsEnabled();
    updateExportUI();
  }

  function doToggleSegment() {
    var clip = activeClip();
    if (!clip || !clip.segments.length) return;
    var idx = M.clamp(state.selectedSegmentIndex, 0, clip.segments.length - 1);
    pushUndoSnapshot();
    if (!clip.toggleSegment(idx)) {
      state.undoStack.undoList.pop();
      return;
    }
    timeline.setClip(clip, idx);
    timeline.setTextOverlays(timelineOverlaysForActiveClip());
    renderClipList();
    updateTimecodeAndCutButton();
    updateButtonsEnabled();
    updateExportUI();
  }

  function doResetCuts() {
    var clip = activeClip();
    if (!clip) return;
    pushUndoSnapshot();
    clip.resetCuts();
    state.selectedSegmentIndex = 0;
    timeline.setClip(clip, 0);
    timeline.setTextOverlays(timelineOverlaysForActiveClip());
    renderClipList();
    updateTimecodeAndCutButton();
    updateButtonsEnabled();
    updateExportUI();
  }

  // Export configuration & deliverables
  function buildExportOptions(isTestClip) {
    var scope = $('sel-exp-scope').value || 'all';
    var mode = $('sel-exp-mode').value || 'exact';
    var trans = $('sel-exp-trans').value || 'cut';
    var fadeDur = M.clamp(parseFloat($('num-fade-dur').value) || 0.5, 0.2, 1.5);
    var introOutro = Boolean($('chk-intro-outro').checked);
    var qual = $('sel-exp-qual').value || 'standard';
    var res = $('sel-exp-res').value || 'original';
    var clip = activeClip();
    var overlayTimeBase = 0;
    if (isTestClip && clip) {
      overlayTimeBase = M.computeOutputTime(state.clips, clip.id, videoEl.currentTime || 0, scope !== 'current');
    } else if (scope === 'current' && clip) {
      overlayTimeBase = M.computeOutputTime(state.clips, clip.id, 0, state.playAllClips);
    }
    return {
      scope: scope,
      currentClipId: clip ? clip.id : null,
      mode: mode,
      clipTransition: trans,
      fadeDuration: fadeDur,
      introOutroFade: introOutro,
      quality: qual,
      resolution: res,
      enhancement: M.cloneEnhancements(state.enhancement),
      extraAudio: state.audioTrack
        ? Object.assign({ file: state.audioTrack.file }, M.cloneAudioMix(state.audioMix))
        : null,
      textOverlays: M.cloneTextOverlays(state.textOverlays),
      overlayTimeBase: overlayTimeBase,
      testClip: Boolean(isTestClip),
      testStartTime: clip ? (videoEl.currentTime || 0) : 0
    };
  }

  function updateExportUI() {
    var opts = buildExportOptions(false);
    var compatEl = $('exp-compat-banner');
    var estEl = $('val-exp-est');
    var d = dict();

    if (!state.clips.length) {
      compatEl.classList.add('is-hidden');
      estEl.textContent = '-';
      return;
    }

    var compat = E.checkLosslessCompatibility(state.clips, opts);
    if (opts.mode === 'lossless' && !compat.ok) {
      compatEl.textContent = d[compat.reasonKey] || d.compatCodecNeedExact;
      compatEl.classList.add('is-warn');
      compatEl.classList.remove('is-hidden');
    } else if (!compat.ok && M.isEnhancementActive(state.enhancement) && opts.mode === 'exact') {
      compatEl.classList.add('is-hidden');
    } else {
      compatEl.classList.add('is-hidden');
    }

    var estBytes = E.estimateOutputBytes(state.clips, opts);
    estEl.textContent = estBytes > 0 ? ('~' + M.formatBytes(estBytes)) : '-';
    updateContextualVisibility();
  }

  function triggerBlobDownload(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      try { URL.revokeObjectURL(url); } catch (_) {}
    }, 30000);
  }

  async function handleStillSnapshot(format) {
    var clip = activeClip();
    if (!clip) return;
    if (videoEl.readyState < 2) return;
    var res = await E.exportStillFrame(videoEl, clip, state.enhancement, format, state.textOverlays, currentOutputTime());
    if (res && res.blob) {
      var baseName = clip.name.replace(/\.[^.]+$/, '') || 'frame';
      var fname = baseName + '-' + Math.round((videoEl.currentTime || 0) * 10) / 10 + 's.' + res.ext;
      triggerBlobDownload(res.blob, fname);
      showToast(extra().fileSaved + fname, 2800);
    }
  }

  async function handleAudioWavExport() {
    if (!state.clips.length || state.exportInProgress) return;
    pausePlayback();
    var opts = buildExportOptions(false);
    var d = dict();
    state.exportInProgress = true;
    updateButtonsEnabled();
    $('exp-progress-box').classList.remove('is-hidden');
    $('exp-result-box').classList.add('is-hidden');
    $('exp-stage-label').textContent = d.stageAudio;
    $('exp-pct-label').textContent = '35%';
    $('exp-progress-fill').style.width = '35%';

    try {
      var res = await E.exportAudioWav(state.clips, opts);
      $('exp-pct-label').textContent = '100%';
      $('exp-progress-fill').style.width = '100%';
      if (state.lastResultUrl) {
        try { URL.revokeObjectURL(state.lastResultUrl); } catch (_) {}
      }
      state.lastResultUrl = URL.createObjectURL(res.blob);
      var baseName = (activeClip() ? activeClip().name.replace(/\.[^.]+$/, '') : 'audio') + '-clean.wav';
      $('exp-result-box').classList.remove('is-hidden');
      if ($('ve-post-share') && window.clToolCompanion) {
        window.clToolCompanion.renderSharePills($('ve-post-share'), { lang: state.lang });
      }
      $('exp-result-video').classList.add('is-hidden');
      $('exp-result-video').removeAttribute('src');
      $('exp-result-meta').textContent =
        d.expCodecPrefix + ' PCM WAV · ' +
        M.formatTime(res.duration, true) + ' · ' +
        M.formatBytes(res.blob.size);
      var dl = $('btn-exp-download');
      dl.href = state.lastResultUrl;
      dl.download = baseName;
      showToast(extra().fileSaved + baseName, 3200);
    } catch (err) {
      showToast(extra().errorPrefix + (err && err.message ? err.message : d.errNoKept), 4500);
    } finally {
      state.exportInProgress = false;
      $('exp-progress-box').classList.add('is-hidden');
      updateButtonsEnabled();
    }
  }

  async function runVideoExport(isTestClip) {
    if (!state.clips.length || state.exportInProgress) return;
    pausePlayback();
    var d = dict();
    var opts = buildExportOptions(isTestClip);
    var plan = E.collectExportPlan(state.clips, opts);
    if (!plan.length) {
      showToast(d.errNoKept, 4000);
      return;
    }

    state.exportInProgress = true;
    state.exportCancelRequested = false;
    updateButtonsEnabled();

    $('exp-progress-box').classList.remove('is-hidden');
    $('exp-result-box').classList.add('is-hidden');
    $('exp-stage-label').textContent = d.stagePrepare;
    $('exp-pct-label').textContent = '0%';
    $('exp-progress-fill').style.width = '0%';

    function onProgress(frac01, stageKey) {
      var pct = Math.min(100, Math.max(0, Math.round(frac01 * 100)));
      $('exp-stage-label').textContent = d[stageKey] || stageKey;
      $('exp-pct-label').textContent = pct + '%';
      $('exp-progress-fill').style.width = pct + '%';
    }

    function cancelCheck() {
      return state.exportCancelRequested;
    }

    try {
      var res = null;
      var useLossless = !isTestClip && opts.mode === 'lossless' && E.checkLosslessCompatibility(state.clips, opts).ok;
      if (useLossless) {
        try {
          res = await E.exportLosslessMp4(state.clips, opts, onProgress, cancelCheck);
        } catch (err) {
          if (err && err.name === 'LosslessIncompatibleError') {
            var reasonText = d[err.messageKey] || d.compatCodecNeedExact;
            $('exp-compat-banner').textContent = reasonText;
            $('exp-compat-banner').classList.add('is-warn');
            $('exp-compat-banner').classList.remove('is-hidden');
            res = await E.exportExactVideo(state.clips, opts, onProgress, cancelCheck);
          } else {
            throw err;
          }
        }
      } else {
        if (!isTestClip && opts.mode === 'lossless') {
          updateExportUI();
        }
        res = await E.exportExactVideo(state.clips, opts, onProgress, cancelCheck);
      }

      if (state.lastResultUrl) {
        try { URL.revokeObjectURL(state.lastResultUrl); } catch (_) {}
      }
      state.lastResultUrl = URL.createObjectURL(res.blob);

      var clip = activeClip() || state.clips[0];
      var stem = (clip ? clip.name.replace(/\.[^.]+$/, '') : 'video') || 'video';
      var outName = stem + (isTestClip ? '-5s-preview.' : '-edited.') + res.ext;

      $('exp-result-box').classList.remove('is-hidden');
      if ($('ve-post-share') && window.clToolCompanion) {
        window.clToolCompanion.renderSharePills($('ve-post-share'), { lang: state.lang });
      }
      var resVid = $('exp-result-video');
      resVid.classList.remove('is-hidden');
      resVid.src = state.lastResultUrl;
      resVid.load();

      $('exp-result-meta').textContent =
        d.expCodecPrefix + ' ' + res.codecLabel + ' · ' +
        res.width + '×' + res.height + ' · ' +
        M.formatTime(res.duration, true) + ' · ' +
        M.formatBytes(res.blob.size);

      var dlBtn = $('btn-exp-download');
      dlBtn.href = state.lastResultUrl;
      dlBtn.download = outName;
      showToast(d.stageDone, 3200);
    } catch (err) {
      if (err && err.name === 'ExportCancelledError') {
        showToast(d.expCancelBtn, 2500);
      } else {
        showToast(extra().errorPrefix + (err && err.message ? err.message : d.errUnsupported), 5000);
      }
    } finally {
      state.exportInProgress = false;
      state.exportCancelRequested = false;
      $('exp-progress-box').classList.add('is-hidden');
      updateButtonsEnabled();
    }
  }

  // Help Mode & Shared Popover Management
  function closeHelpPopover() {
    var pop = $('ve-help-popover');
    if (pop) pop.classList.add('is-hidden');
    if (state.activeHelpBtn && state.activeHelpBtn.getAttribute('role') !== 'tab') {
      state.activeHelpBtn.setAttribute('aria-expanded', 'false');
    }
    state.activeHelpBtn = null;
    state.activeHelpKey = null;
  }

  function setHelpMode(on) {
    state.helpMode = Boolean(on);
    var ws = $('ve-workspace');
    var banner = $('ve-help-banner');
    var btn = $('btn-help-mode');
    if (ws) ws.classList.toggle('is-help-mode', state.helpMode);
    if (banner) banner.classList.toggle('is-hidden', !state.helpMode);
    if (btn) btn.setAttribute('aria-pressed', state.helpMode ? 'true' : 'false');
    if (!state.helpMode) {
      closeHelpPopover();
      if (state.shortcutsOpen) setPanelOpen('shortcuts', false);
    }
  }

  function findHelpTargetAtPoint(x, y, rawTarget) {
    var ws = $('ve-workspace');
    if (!ws) return null;
    var candidates = ws.querySelectorAll('[data-help]');
    var best = null;
    var bestArea = Infinity;
    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      if (el.classList.contains('is-hidden')) continue;
      var rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) continue;
      if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
        var area = rect.width * rect.height;
        if (area < bestArea) {
          bestArea = area;
          best = el;
        }
      }
    }
    if (best) return best;
    return rawTarget && rawTarget.closest ? rawTarget.closest('[data-help]') : null;
  }

  function openHelpPopover(btn, helpKey) {
    var d = dict();
    var entry = d.help && d.help[helpKey];
    if (!entry) return;

    if (state.activeHelpBtn === btn && !$('ve-help-popover').classList.contains('is-hidden')) {
      closeHelpPopover();
      return;
    }

    if (state.activeHelpBtn && state.activeHelpBtn.getAttribute('role') !== 'tab') {
      state.activeHelpBtn.setAttribute('aria-expanded', 'false');
    }

    state.activeHelpBtn = btn;
    state.activeHelpKey = helpKey;
    if (btn.getAttribute('role') !== 'tab') {
      btn.setAttribute('aria-expanded', 'true');
    }

    var pop = $('ve-help-popover');
    $('help-pop-badge').textContent = d.helpBadge;
    $('help-pop-title').textContent = entry.title;
    $('help-pop-what').textContent = entry.what;
    $('help-pop-when-lbl').textContent = d.helpWhenLabel;
    $('help-pop-when').textContent = entry.when;
    $('help-pop-tip-lbl').textContent = d.helpTipLabel;
    $('help-pop-tip').textContent = entry.tip;
    $('btn-help-close').setAttribute('aria-label', d.helpClose);

    pop.classList.remove('is-hidden');

    var bRect = btn.getBoundingClientRect();
    var pRect = pop.getBoundingClientRect();
    var margin = 12;
    var left = bRect.left + bRect.width / 2 - pRect.width / 2;
    left = Math.max(margin, Math.min(window.innerWidth - pRect.width - margin, left));

    var top = bRect.bottom + 8;
    if (top + pRect.height > window.innerHeight - margin) {
      top = Math.max(margin, bRect.top - pRect.height - 8);
    }

    pop.style.left = Math.round(left) + 'px';
    pop.style.top = Math.round(top) + 'px';
  }

  // Mutually Exclusive Studio Drawers & Tab Bar
  function setStudioMode(mode) {
    var valid = ['cut', 'audio', 'text', 'enhance', 'export'];
    if (valid.indexOf(mode) < 0) mode = 'cut';
    if (mode !== 'cut' && !state.clips.length) mode = 'cut';
    if ((mode === 'text' || mode === 'enhance') && !activeClip()) mode = 'cut';

    state.activeStudio = mode;
    state.audioPanelOpen = mode === 'audio';
    state.textPanelOpen = mode === 'text';
    state.enhanceOpen = mode === 'enhance';
    state.exportOpen = mode === 'export';

    $('panel-audio-track').classList.toggle('is-hidden', mode !== 'audio');
    $('panel-text').classList.toggle('is-hidden', mode !== 'text');
    $('panel-enhance').classList.toggle('is-hidden', mode !== 'enhance');
    $('panel-export').classList.toggle('is-hidden', mode !== 'export');

    $('tab-studio-cut').setAttribute('aria-selected', mode === 'cut' ? 'true' : 'false');
    $('tab-studio-audio').setAttribute('aria-selected', mode === 'audio' ? 'true' : 'false');
    $('tab-studio-text').setAttribute('aria-selected', mode === 'text' ? 'true' : 'false');
    $('tab-studio-enhance').setAttribute('aria-selected', mode === 'enhance' ? 'true' : 'false');

    $('btn-toggle-export').setAttribute('aria-pressed', mode === 'export' ? 'true' : 'false');
    $('btn-toggle-export').setAttribute('aria-expanded', mode === 'export' ? 'true' : 'false');
    if (mode === 'export') updateExportUI();
  }

  function setPanelOpen(which, open) {
    if (which === 'shortcuts') {
      state.shortcutsOpen = Boolean(open);
      $('panel-shortcuts').classList.toggle('is-hidden', !state.shortcutsOpen);
      $('btn-toggle-shortcuts').setAttribute('aria-expanded', state.shortcutsOpen ? 'true' : 'false');
      return;
    }
    setStudioMode(open ? which : 'cut');
  }

  function setEnhTab(tabKey) {
    state.activeTab = tabKey;
    document.querySelectorAll('#panel-enhance .ve-tab-btn').forEach(function (t) {
      var active = t.getAttribute('data-tab') === tabKey;
      t.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    $('tab-pane-image').classList.toggle('is-hidden', tabKey !== 'image');
    $('tab-pane-color').classList.toggle('is-hidden', tabKey !== 'color');
    $('tab-pane-audio').classList.toggle('is-hidden', tabKey !== 'audio');
  }

  // Language switching & hash URL routing
  function readRequestedLang() {
    var hash = window.location.hash || '';
    var m = hash.match(/lang=(en|de|es|pt|lt)/i);
    if (m) return m[1].toLowerCase();
    var q = new URLSearchParams(window.location.search).get('lang');
    if (q && I18N.DICT[q.toLowerCase()]) return q.toLowerCase();
    return null;
  }

  function syncLangUrl(lang) {
    var cleanBase = window.location.pathname;
    if (lang === 'en') {
      if (window.location.search || window.location.hash) {
        try { window.history.replaceState(null, '', cleanBase); } catch (_) {}
      }
    } else {
      var target = cleanBase + '#lang=' + lang;
      if (window.location.pathname + window.location.search + window.location.hash !== target) {
        try { window.history.replaceState(null, '', target); } catch (_) {}
      }
    }
  }

  function applyLang(lang) {
    if (!I18N.DICT[lang]) lang = 'en';
    state.lang = lang;
    var d = dict();
    var st = d.studio || I18N.DICT.en.studio;
    var x = extra();

    document.documentElement.lang = d.htmlLang;
    document.title = d.title;
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', d.description);

    document.querySelectorAll('.lang-pill').forEach(function (pill) {
      pill.setAttribute('aria-pressed', pill.getAttribute('data-lang') === lang ? 'true' : 'false');
    });

    // Header nav
    $('nav-book').textContent = d.navBook;
    $('nav-book').setAttribute('href', x.bookHref);
    $('nav-tools').textContent = d.navTools;
    $('nav-tools').setAttribute('href', x.toolsHref);
    $('nav-news').textContent = d.navNews;
    $('nav-news').setAttribute('href', x.newsHref);
    if ($('nav-certs')) { $('nav-certs').textContent = d.navCerts; $('nav-certs').setAttribute('href', x.certsHref); }
    $('nav-sheet').textContent = d.navSheet;
    $('nav-sheet').setAttribute('href', x.sheetHref);

    // Hero
    $('ui-eyebrow').textContent = d.eyebrow;
    $('ui-title').textContent = d.h1;
    $('ui-lead').textContent = d.lead;

    // Top studio bar & Help Mode banner
    $('lbl-btn-open-add').textContent = state.clips.length ? st.btnAddShort : st.btnOpenShort;
    $('btn-undo').setAttribute('aria-label', d.btnUndo);
    $('btn-redo').setAttribute('aria-label', d.btnRedo);
    $('lbl-tab-cut').textContent = st.tabCut;
    $('lbl-tab-audio').textContent = st.tabAudio;
    $('lbl-tab-text').textContent = st.tabTitles;
    $('lbl-tab-enhance').textContent = st.tabEnhance;
    $('btn-help-mode').setAttribute('aria-label', st.helpModeBtn);
    $('btn-help-mode').setAttribute('title', st.helpModeBtn);
    $('lbl-btn-export').textContent = st.btnExportShort;
    $('ui-help-mode-banner').textContent = st.helpModeBanner;
    $('btn-toggle-shortcuts').textContent = d.shortcutsBtn;
    $('btn-help-mode-done').textContent = st.helpModeDone;
    $('btn-pf-close').setAttribute('aria-label', d.helpClose);

    // Clips queue & Drop overlay
    $('ui-clips-title').textContent = d.clipsTitle;
    $('lbl-play-all').textContent = d.playAllClips;
    $('btn-remove-single-clip').setAttribute('aria-label', st.removeActiveClip);
    $('btn-remove-single-clip').setAttribute('title', st.removeActiveClip);
    $('lbl-stage-sound-switch').textContent = d.sndQuickLabel || 'Sound:';
    $('btn-q-snd-video').textContent = d.sndVideoShort || 'Video';
    $('btn-q-snd-extra').textContent = d.sndExtraShort || 'Audio';
    $('btn-q-snd-mix').textContent = d.sndMixShort || 'Mix';
    $('btn-split-preview').textContent = d.splitPreviewBtn;
    $('ui-drop-title').textContent = d.dropTitle;
    $('ui-drop-sub').textContent = d.dropSub;
    $('btn-drop-pick').textContent = d.dropPickBtn;
    $('btn-drop-demo').textContent = d.loadDemoBtn;
    $('ui-drop-hint').textContent = d.dropHint;

    // Cinema Transport
    syncPlayButtonUI(state.isPlaying);
    $('btn-tr-start').setAttribute('aria-label', d.trStart);
    $('btn-tr-start').setAttribute('title', st.startTitle);
    $('btn-frame-prev').setAttribute('aria-label', st.frameHintPrev);
    $('btn-frame-next').setAttribute('aria-label', st.frameHintNext);
    $('btn-play').setAttribute('title', st.playPauseTitle);
    $('btn-speed').textContent = state.playbackRate.toFixed(1) + '\u00D7';
    $('btn-vol-icon').setAttribute('aria-label', d.muteToggle);
    $('range-volume').setAttribute('aria-label', d.volumeLabel);

    // Timeline Cut bar & Gear menu
    $('btn-trim-start').textContent = st.cutStart;
    $('btn-trim-end').textContent = st.cutEnd;
    $('btn-split').textContent = st.cutSplit;
    $('btn-reset-cuts').setAttribute('aria-label', d.cutReset);
    $('lbl-skip-cuts').textContent = d.skipCuts;
    $('lbl-snap').textContent = d.snapToggle;
    $('btn-tl-opts').setAttribute('aria-label', st.tlOptsTitle);
    $('btn-tl-opts').setAttribute('title', st.tlOptsTitle);
    $('ve-tl-opts-pop').setAttribute('aria-label', st.tlOptsTitle);
    $('btn-zoom-fit').textContent = (timeline ? timeline.zoom : 1).toFixed(1) + '\u00D7';

    // Populate clean native hover hints across all [data-help] controls
    document.querySelectorAll('#ve-workspace [data-help]').forEach(function (el) {
      if (el.classList.contains('ve-field-box') || el.classList.contains('ve-preset-bar')) return;
      var k = el.getAttribute('data-help');
      var entry = d.help && d.help[k];
      if (entry) {
        el.setAttribute('title', entry.title + ': ' + entry.what);
      }
    });
    // Specific helpful multi-function hints on dual controls
    $('btn-frame-prev').setAttribute('title', st.frameHintPrev);
    $('btn-frame-next').setAttribute('title', st.frameHintNext);
    $('btn-speed').setAttribute('title', st.speedTitle);
    $('btn-zoom-fit').setAttribute('title', st.zoomFitTitle);
    $('btn-vol-icon').setAttribute('title', st.muteIconTitle);
    $('btn-tr-start').setAttribute('title', st.startTitle);
    $('btn-play').setAttribute('title', st.playPauseTitle);

    // Enhance Studio
    $('ui-enh-title').textContent = d.enhTitle;
    $('lbl-enh-preset').textContent = d.enhPresetLabel;
    $('btn-enh-reset').textContent = d.enhResetBtn;
    $('btn-enh-close').textContent = d.enhCloseBtn;
    $('tab-enh-image').textContent = d.enhTabImage;
    $('tab-enh-color').textContent = d.enhTabColor;
    $('tab-enh-audio').textContent = d.enhTabAudio;

    var presetOpts = $('sel-enh-preset').options;
    presetOpts[0].text = d.presetOriginal;
    presetOpts[1].text = d.presetMeeting;
    presetOpts[2].text = d.presetVhsStd;
    presetOpts[3].text = d.presetVhsHeavy;
    presetOpts[4].text = d.presetHandheld;
    presetOpts[5].text = d.presetLowLight;
    presetOpts[6].text = d.presetBw;
    presetOpts[7].text = d.presetCustom;

    $('lbl-deinterlace').textContent = d.lblDeinterlace;
    $('sel-deinterlace').options[0].text = d.optOff;
    $('sel-deinterlace').options[1].text = d.optStd;
    $('sel-deinterlace').options[2].text = d.optSmooth;

    $('lbl-denoise').textContent = d.lblDenoise;
    $('sel-denoise').options[0].text = d.optOff;
    $('sel-denoise').options[1].text = d.optLight;
    $('sel-denoise').options[2].text = d.optMedium;
    $('sel-denoise').options[3].text = d.optStrong;

    $('lbl-sharpen').textContent = d.lblSharpen;
    $('sel-sharpen').options[0].text = d.optOff;
    $('sel-sharpen').options[1].text = d.optLight;
    $('sel-sharpen').options[2].text = d.optMedium;
    $('sel-sharpen').options[3].text = d.optStrong;

    $('lbl-stab').textContent = d.lblStab;
    $('sel-stabilize').options[0].text = d.optOff;
    $('sel-stabilize').options[1].text = d.optLight;
    $('sel-stabilize').options[2].text = d.optMedium;
    $('sel-stabilize').options[3].text = d.optStrong;

    $('lbl-crop-group').textContent = d.help.h_crop.title;
    $('lbl-crop-top').textContent = d.lblCropTop;
    $('lbl-crop-bottom').textContent = d.lblCropBottom;
    $('lbl-crop-sides').textContent = d.lblCropSides;

    $('lbl-bcs-group').textContent = d.help.h_bcs.title;
    $('lbl-brightness').textContent = d.lblBrightness;
    $('lbl-contrast').textContent = d.lblContrast;
    $('lbl-saturation').textContent = d.lblSaturation;

    $('lbl-color-bal-group').textContent = d.help.h_color_bal.title;
    $('lbl-color-rc').textContent = d.lblColorRC;
    $('lbl-color-gm').textContent = d.lblColorGM;
    $('lbl-color-by').textContent = d.lblColorBY;

    $('lbl-rotate').textContent = d.lblRotate;
    $('lbl-flip-h').textContent = d.lblFlipH;
    $('lbl-flip-v').textContent = d.lblFlipV;
    $('lbl-aspect').textContent = d.lblAspect;
    $('sel-aspect-ratio').options[0].text = d.optOrig;
    $('sel-aspect-mode').options[0].text = d.optCover;
    $('sel-aspect-mode').options[1].text = d.optContain;
    $('sel-aspect-mode').setAttribute('aria-label', x.aspectLabel);

    $('lbl-audio-denoise').textContent = d.lblAudioDenoise;
    $('sel-audio-denoise').options[0].text = d.optOff;
    $('sel-audio-denoise').options[1].text = d.optLight;
    $('sel-audio-denoise').options[2].text = d.optStrong;

    $('lbl-audio-norm-group').textContent = d.help.h_audio_norm.title;
    $('lbl-audio-norm').textContent = d.lblAudioNorm;
    $('lbl-audio-gain').textContent = d.lblAudioGain;
    $('lbl-audio-mute').textContent = d.lblAudioMute;

    // Export Studio
    $('ui-exp-title').textContent = d.expTitle;
    $('btn-exp-close').textContent = d.expCloseBtn;
    $('lbl-exp-scope').textContent = d.expScope;
    $('sel-exp-scope').options[0].text = d.expAllClips;
    $('sel-exp-scope').options[1].text = d.expCurrentClip;

    $('lbl-exp-trans').textContent = d.expTransition;
    $('sel-exp-trans').options[0].text = d.expTransCut;
    $('sel-exp-trans').options[1].text = d.expTransFade;
    $('sel-exp-trans').options[2].text = d.expTransCrossfade;
    $('lbl-exp-fade-dur').textContent = d.expFadeDur;
    $('lbl-exp-intro-outro').textContent = d.expIntroOutro;

    $('lbl-exp-mode').textContent = d.expMode;
    $('sel-exp-mode').options[0].text = d.expModeExact;
    $('sel-exp-mode').options[1].text = d.expModeLossless;

    $('lbl-exp-qual').textContent = d.expQuality;
    $('sel-exp-qual').options[0].text = d.expQualHigh;
    $('sel-exp-qual').options[1].text = d.expQualStd;
    $('sel-exp-qual').options[2].text = d.expQualCompact;

    var resOpts = $('sel-exp-res').options;
    for (var ri = 0; ri < x.resOpts.length; ri++) {
      resOpts[ri].text = x.resOpts[ri];
    }

    $('lbl-exp-est').textContent = d.expEstSize;
    $('btn-exp-wav').textContent = d.expAudioWavBtn;
    $('btn-exp-png').textContent = d.expStillPngBtn;
    $('btn-exp-jpg').textContent = d.expStillJpgBtn;
    $('btn-exp-test').textContent = d.expTestBtn;
    $('btn-exp-start').textContent = d.expStartBtn;
    $('btn-exp-cancel').textContent = d.expCancelBtn;
    $('exp-result-msg').textContent = d.expResultReady;
    $('btn-exp-download').textContent = d.expDownloadBtn;

    // Audio Track & Sound Switch Studio
    var au = d.audioStudio || I18N.DICT.en.audioStudio;
    $('ui-audio-track-title').textContent = au.title;
    $('btn-audio-close').textContent = au.closeBtn;
    $('lbl-audio-file-group').textContent = au.fileGroup;
    $('btn-audio-load').textContent = au.chooseBtn;
    $('btn-audio-demo').textContent = au.demoBtn;
    $('btn-audio-remove').textContent = au.removeBtn;
    $('lbl-audio-switch-group').textContent = au.switchGroup;
    $('btn-snd-video').textContent = au.modeVideo;
    $('btn-snd-extra').textContent = au.modeExtra;
    $('btn-snd-mix').textContent = au.modeMix;
    $('lbl-mix-video').textContent = au.videoVol;
    $('lbl-mix-extra').textContent = au.extraVol;
    $('lbl-audio-timing-group').textContent = au.timingGroup;
    $('lbl-audio-offset').textContent = au.startOffset;
    $('btn-audio-offset-now').textContent = au.offsetNowBtn;
    $('lbl-audio-fi').textContent = au.fadeIn;
    $('lbl-audio-fo').textContent = au.fadeOut;
    $('lbl-audio-loop').textContent = au.loopLabel;

    // Animated Text Overlays Studio
    var tx = d.textStudio || I18N.DICT.en.textStudio;
    $('ui-text-title').textContent = tx.title;
    $('btn-text-add').textContent = tx.addBtn;
    $('btn-text-del').textContent = tx.delBtn;
    $('btn-text-close').textContent = tx.closeBtn;
    $('lbl-text-content-group').textContent = tx.contentGroup;
    $('inp-text-main').placeholder = tx.mainPlaceholder;
    $('inp-text-sub').placeholder = tx.subPlaceholder;
    $('lbl-text-start').textContent = tx.fromSec;
    $('lbl-text-end').textContent = tx.toSec;
    $('btn-text-start-now').textContent = tx.nowBtn;
    $('btn-text-end-now').textContent = tx.nowBtn;
    $('lbl-text-anim-group').textContent = tx.animGroup;
    var animSel = $('sel-text-anim').options;
    ['fade', 'slide_up', 'slide_left', 'zoom', 'typewriter', 'none'].forEach(function (ak, idx) {
      if (animSel[idx] && tx.anims[ak]) animSel[idx].text = tx.anims[ak];
    });
    $('lbl-text-fi').textContent = tx.fadeIn;
    $('lbl-text-fo').textContent = tx.fadeOut;
    $('lbl-text-style-group').textContent = tx.styleGroup;
    var styleSel = $('sel-text-style').options;
    ['editorial_card', 'lower_third', 'highlight_pill', 'cinema_clean'].forEach(function (sk, idx) {
      if (styleSel[idx] && tx.styles[sk]) styleSel[idx].text = tx.styles[sk];
    });
    var posSel = $('sel-text-pos').options;
    ['bottom', 'lower_left', 'center', 'top'].forEach(function (pk, idx) {
      if (posSel[idx] && tx.positions[pk]) posSel[idx].text = tx.positions[pk];
    });
    var sizeSel = $('sel-text-size').options;
    ['sm', 'md', 'lg', 'xl'].forEach(function (zk, idx) {
      if (sizeSel[idx] && tx.sizes[zk]) sizeSel[idx].text = tx.sizes[zk];
    });
    $('lbl-text-color').textContent = tx.colorLabel;

    // Shortcuts table
    $('ui-shortcuts-title').textContent = d.shortcutsTitle;
    $('btn-shortcuts-close').textContent = d.helpClose;
    var scBody = $('shortcuts-tbody');
    while (scBody.firstChild) scBody.removeChild(scBody.firstChild);
    d.shortcutRows.forEach(function (pair) {
      var tr = document.createElement('tr');
      var th = document.createElement('th');
      th.textContent = pair[0];
      var td = document.createElement('td');
      td.textContent = pair[1];
      tr.appendChild(th);
      tr.appendChild(td);
      scBody.appendChild(tr);
    });

    // Trust Cards
    $('ui-trust-title').textContent = d.trustTitle;
    var tg = $('trust-grid');
    while (tg.firstChild) tg.removeChild(tg.firstChild);
    d.trustCards.forEach(function (card) {
      var div = document.createElement('div');
      div.className = 'trust-card';
      var h3 = document.createElement('h3');
      h3.textContent = card[0];
      var p = document.createElement('p');
      p.textContent = card[1];
      div.appendChild(h3);
      div.appendChild(p);
      tg.appendChild(div);
    });

    // FAQ list
    $('ui-faq-title').textContent = d.faqTitle;
    var fl = $('faq-list');
    while (fl.firstChild) fl.removeChild(fl.firstChild);
    d.faqItems.forEach(function (item) {
      var det = document.createElement('details');
      det.className = 've-faq-item';
      var sum = document.createElement('summary');
      sum.textContent = item[0];
      var p = document.createElement('p');
      p.textContent = item[1];
      det.appendChild(sum);
      det.appendChild(p);
      fl.appendChild(det);
    });

    // Book & Backlink Card
    $('ui-thanks-title').textContent = d.thanksTitle;
    $('ui-thanks-body').innerHTML = d.thanksBody;
    $('btn-copy-bl').textContent = d.thanksCopyBtn;
    $('bl-copy-status').textContent = d.thanksCopied;
    $('ui-thanks-book-btn').textContent = d.thanksBookBtn;
    $('ui-thanks-book-btn').setAttribute('href', x.bookHref);
    $('ui-back-tools').textContent = x.backTools;
    $('ui-back-tools').setAttribute('href', x.toolsHref);
    $('ui-thanks-guide-note').innerHTML = d.thanksGuideNote;
    var postCopy = {
      en: ['Exported locally with zero watermarks? Share this studio with a colleague:', 'Read Chapter 1 Free', 'Paperback on Amazon ($12.99)', 'Kindle ($8.99) \u00b7 Free with KU'],
      de: ['Lokal und ohne Wasserzeichen exportiert? Teile dieses Studio mit dem Team:', 'Kapitel 1 gratis lesen (EN)', 'Taschenbuch auf Amazon (EN)', 'Kindle & Kindle Unlimited (EN)'],
      es: ['\u00bfExportado en local sin marcas de agua? Comparte este estudio con tu equipo:', 'Leer Cap\u00edtulo 1 gratis (EN)', 'Tapa blanda en Amazon (EN)', 'Kindle y Kindle Unlimited (EN)'],
      pt: ['Exportado localmente sem marcas de \u00e1gua? Partilha este est\u00fadio com a equipa:', 'Ler Cap\u00edtulo 1 gr\u00e1tis (EN)', 'Capa mole na Amazon (EN)', 'Kindle e Kindle Unlimited (EN)'],
      lt: ['Eksportuota vietoje be vandens \u017eenkl\u0173? Pasidalink \u0161ia studija su kolegomis:', 'Skaityti 1 skyri\u0173 nemokamai (EN)', 'Popierin\u0117 knyga Amazon (EN)', 'Kindle ir Kindle Unlimited (EN)']
    }[state.lang] || ['Exported locally with zero watermarks? Share this studio with a colleague:', 'Read Chapter 1 Free', 'Paperback on Amazon ($12.99)', 'Kindle ($8.99) \u00b7 Free with KU'];
    if ($('ve-post-title')) $('ve-post-title').textContent = postCopy[0];
    if ($('ve-post-sample')) $('ve-post-sample').textContent = postCopy[1];
    if ($('ve-post-pb')) { $('ve-post-pb').textContent = postCopy[2]; $('ve-post-pb').setAttribute('href', '/go/paperback?src=video-editor&lang=' + state.lang); }
    if ($('ve-post-kd')) { $('ve-post-kd').textContent = postCopy[3]; $('ve-post-kd').setAttribute('href', '/go/kindle?src=video-editor&lang=' + state.lang); }
    if ($('ve-post-share') && window.clToolCompanion) {
      window.clToolCompanion.renderSharePills($('ve-post-share'), { lang: state.lang });
    }
    var licEl = $('ui-license-note');
    licEl.textContent = x.licensePrefix;
    var licLink = document.createElement('a');
    licLink.href = '/imprint#licenses';
    licLink.textContent = d.footerLicenses;
    licEl.appendChild(licLink);
    licEl.appendChild(document.createTextNode('.'));

    // Footer
    $('footer-copy').textContent = d.footerCopy;
    $('footer-book-link').textContent = d.footerBook;
    $('footer-book-link').setAttribute('href', x.bookHref);
    $('footer-tools-link').textContent = d.footerTools;
    $('footer-tools-link').setAttribute('href', x.toolsHref);
    $('footer-news-link').textContent = d.footerNews;
    $('footer-news-link').setAttribute('href', x.newsHref);
    if ($('footer-certs-link')) { $('footer-certs-link').textContent = d.footerCerts; $('footer-certs-link').setAttribute('href', x.certsHref); }
    $('footer-glossary-link').textContent = d.footerGlossary;
    $('footer-glossary-link').setAttribute('href', d.footerGlossaryUrl);
    $('footer-imprint-link').textContent = d.footerImprint;
    $('footer-licenses-link').textContent = d.footerLicenses;
    $('footer-privacy-link').textContent = d.footerPrivacy;
    $('footer-note').textContent = d.footerNote;

    if (timeline) {
      timeline.emptyLabel = d.timelineEmpty;
      timeline.draw();
    }

    if (state.activeHelpBtn && state.activeHelpKey && !$('ve-help-popover').classList.contains('is-hidden')) {
      var openKey = state.activeHelpKey;
      var openBtn = state.activeHelpBtn;
      state.activeHelpBtn = null;
      openHelpPopover(openBtn, openKey);
    }

    renderClipList();
    syncAudioTrackUI();
    syncTextStudioUI();
    updateTimecodeAndCutButton();
    updateExportUI();
    renderCurrentFrame();
  }

  function initTimeline() {
    timeline = new ns.Timeline(timelineCanvas, timelineScroll, {
      onSeekRequested: function (t) {
        seekTo(t);
      },
      onScrubbingChanged: function (active) {
        if (active) {
          state.resumeAfterScrub = state.isPlaying;
          if (state.isPlaying) pausePlayback();
          state.isScrubbing = true;
        } else {
          state.isScrubbing = false;
          if (state.resumeAfterScrub) {
            state.resumeAfterScrub = false;
            startPlayback();
          }
        }
      },
      onSegmentSelected: function (idx) {
        state.selectedSegmentIndex = idx;
        updateTimecodeAndCutButton();
        updateButtonsEnabled();
      },
      onBoundaryDragStarted: function () {
        state.pendingBoundaryUndo = captureCurrentSnapshot();
      },
      onBoundaryMoved: function (bIdx, newT) {
        var clip = activeClip();
        if (!clip) return;
        clip.moveBoundary(bIdx, newT);
        timeline.setTextOverlays(timelineOverlaysForActiveClip());
        seekTo(newT);
        renderClipList();
      },
      onBoundaryMoveCommitted: function (bIdx, initT, curT) {
        if (state.pendingBoundaryUndo && Math.abs(curT - initT) > 1e-4) {
          state.undoStack.push(state.pendingBoundaryUndo);
        }
        state.pendingBoundaryUndo = null;
        renderClipList();
        updateButtonsEnabled();
        updateExportUI();
      },
      onTrimEdge: function (side, t) {
        var clip = activeClip();
        if (!clip) return;
        pushUndoSnapshot();
        var ok = side === 'start' ? clip.trimStartTo(t) : clip.trimEndTo(t);
        if (!ok) {
          state.undoStack.undoList.pop();
          updateButtonsEnabled();
          return;
        }
        state.selectedSegmentIndex = Math.max(0, clip.segmentIndexAt(side === 'start' ? (t + 0.002) : Math.max(0, t - 0.05)));
        timeline.setClip(clip, state.selectedSegmentIndex);
        timeline.setTextOverlays(timelineOverlaysForActiveClip());
        renderClipList();
        updateTimecodeAndCutButton();
        updateButtonsEnabled();
        updateExportUI();
      },
      onViewportChanged: function (zoom) {
        $('btn-zoom-fit').textContent = zoom.toFixed(1) + '\u00D7';
      }
    });
    timeline.emptyLabel = dict().timelineEmpty;
  }

  function wireEvents() {
    // Open / Add / Drop / Demo
    $('btn-open-add').addEventListener('click', function () {
      if (state.clips.length) $('file-input-add').click();
      else $('file-input-open').click();
    });
    $('btn-drop-pick').addEventListener('click', function () { $('file-input-open').click(); });

    $('file-input-open').addEventListener('change', function () {
      if (this.files && this.files.length) loadFiles(this.files, true);
      this.value = '';
    });
    $('file-input-add').addEventListener('change', function () {
      if (this.files && this.files.length) loadFiles(this.files, false);
      this.value = '';
    });

    $('btn-drop-demo').addEventListener('click', handleLoadDemo);
    $('btn-remove-single-clip').addEventListener('click', function () {
      var clip = activeClip();
      if (clip) removeClipById(clip.id);
    });

    stageFrame.addEventListener('dragover', function (ev) {
      ev.preventDefault();
      stageFrame.classList.add('is-drag-over');
    });
    stageFrame.addEventListener('dragleave', function () {
      stageFrame.classList.remove('is-drag-over');
    });
    stageFrame.addEventListener('drop', function (ev) {
      ev.preventDefault();
      stageFrame.classList.remove('is-drag-over');
      var files = ev.dataTransfer && ev.dataTransfer.files;
      if (files && files.length) {
        loadFiles(files, state.clips.length === 0);
      }
    });

    // Undo / Redo
    $('btn-undo').addEventListener('click', function () {
      var cur = captureCurrentSnapshot();
      var prev = state.undoStack.undo(cur);
      if (prev) restoreSnapshot(prev);
    });
    $('btn-redo').addEventListener('click', function () {
      var cur = captureCurrentSnapshot();
      var next = state.undoStack.redo(cur);
      if (next) restoreSnapshot(next);
    });

    // Studio Mode Switcher & Mutually Exclusive Drawers
    $('tab-studio-cut').addEventListener('click', function () { setStudioMode('cut'); });
    $('tab-studio-audio').addEventListener('click', function () {
      setStudioMode(state.activeStudio === 'audio' ? 'cut' : 'audio');
    });
    $('tab-studio-text').addEventListener('click', function () {
      setStudioMode(state.activeStudio === 'text' ? 'cut' : 'text');
    });
    $('tab-studio-enhance').addEventListener('click', function () {
      setStudioMode(state.activeStudio === 'enhance' ? 'cut' : 'enhance');
    });
    $('btn-toggle-export').addEventListener('click', function () {
      setStudioMode(state.activeStudio === 'export' ? 'cut' : 'export');
    });

    $('btn-audio-close').addEventListener('click', function () { setStudioMode('cut'); });
    $('btn-text-close').addEventListener('click', function () { setStudioMode('cut'); });
    $('btn-enh-close').addEventListener('click', function () { setStudioMode('cut'); });
    $('btn-exp-close').addEventListener('click', function () { setStudioMode('cut'); });

    // Single '?' Help Mode Toggle & Shortcuts
    $('btn-help-mode').addEventListener('click', function () {
      setHelpMode(!state.helpMode);
    });
    $('btn-help-mode-done').addEventListener('click', function () {
      setHelpMode(false);
    });
    $('btn-toggle-shortcuts').addEventListener('click', function () {
      setPanelOpen('shortcuts', !state.shortcutsOpen);
    });
    $('btn-shortcuts-close').addEventListener('click', function () {
      setPanelOpen('shortcuts', false);
    });

    // Clickable Pre-Flight Status Chip & Close Button
    $('stage-preflight-chip').addEventListener('click', function () {
      if (!state.clips.length) return;
      state.preflightExpanded = !state.preflightExpanded;
      $('ve-preflight-bar').classList.toggle('is-hidden', !state.preflightExpanded);
      this.setAttribute('aria-expanded', state.preflightExpanded ? 'true' : 'false');
    });
    $('btn-pf-close').addEventListener('click', function () {
      state.preflightExpanded = false;
      $('ve-preflight-bar').classList.add('is-hidden');
      $('stage-preflight-chip').setAttribute('aria-expanded', 'false');
    });

    // Live Before/After Split-Wipe on Stage Canvas
    $('btn-split-preview').addEventListener('click', function () {
      state.splitPreviewActive = !state.splitPreviewActive;
      this.setAttribute('aria-pressed', state.splitPreviewActive ? 'true' : 'false');
      renderCurrentFrame();
    });

    function updateSplitFromPointer(ev) {
      if (!state.stageRect || !state.stageRect.width) return;
      var r = stageCanvas.getBoundingClientRect();
      var x = ev.clientX - r.left;
      state.splitRatio = M.clamp((x - state.stageRect.left) / state.stageRect.width, 0.06, 0.94);
      renderCurrentFrame();
    }

    stageCanvas.addEventListener('pointerdown', function (ev) {
      if (ev.button !== 0 || !activeClip()) return;
      state.stageDownX = ev.clientX;
      state.stageDownY = ev.clientY;
      state.stagePointerMoved = false;
      if (state.splitPreviewActive && state.stageRect) {
        var r = stageCanvas.getBoundingClientRect();
        var x = ev.clientX - r.left;
        var splitX = state.stageRect.left + state.splitRatio * state.stageRect.width;
        if (Math.abs(x - splitX) <= 36) {
          state.isDraggingSplit = true;
          try { stageCanvas.setPointerCapture(ev.pointerId); } catch (_) {}
          updateSplitFromPointer(ev);
          return;
        }
      }
    });

    stageCanvas.addEventListener('pointermove', function (ev) {
      if (state.isDraggingSplit) {
        if (Math.abs(ev.clientX - state.stageDownX) > 3) state.stagePointerMoved = true;
        updateSplitFromPointer(ev);
      } else if (state.splitPreviewActive && state.stageRect) {
        var r = stageCanvas.getBoundingClientRect();
        var x = ev.clientX - r.left;
        var splitX = state.stageRect.left + state.splitRatio * state.stageRect.width;
        stageCanvas.style.cursor = Math.abs(x - splitX) <= 28 ? 'ew-resize' : 'pointer';
      } else {
        stageCanvas.style.cursor = 'pointer';
      }
    });

    stageCanvas.addEventListener('pointerup', function (ev) {
      if (state.isDraggingSplit) {
        state.isDraggingSplit = false;
        try { stageCanvas.releasePointerCapture(ev.pointerId); } catch (_) {}
        return;
      }
      if (state.helpMode) return;
      if (!state.stagePointerMoved && Math.abs(ev.clientX - state.stageDownX) < 5 && Math.abs(ev.clientY - state.stageDownY) < 5) {
        togglePlayback();
      }
    });

    // Cinema Transport Bar
    $('btn-play').addEventListener('click', togglePlayback);
    $('btn-tr-start').addEventListener('click', function () { seekTo(0); });
    $('btn-frame-prev').addEventListener('click', function (ev) {
      var clip = activeClip();
      var step = (ev && ev.shiftKey) ? 5 : (clip && clip.info.fps ? (1 / clip.info.fps) : (1 / 30));
      seekTo((videoEl.currentTime || 0) - step);
    });
    $('btn-frame-next').addEventListener('click', function (ev) {
      var clip = activeClip();
      var step = (ev && ev.shiftKey) ? 5 : (clip && clip.info.fps ? (1 / clip.info.fps) : (1 / 30));
      seekTo((videoEl.currentTime || 0) + step);
    });
    $('btn-speed').addEventListener('click', function () {
      var speeds = [1.0, 1.5, 2.0, 0.5];
      var idx = 0;
      for (var i = 0; i < speeds.length; i++) {
        if (Math.abs(state.playbackRate - speeds[i]) < 0.05) { idx = i; break; }
      }
      state.playbackRate = speeds[(idx + 1) % speeds.length];
      videoEl.playbackRate = state.playbackRate;
      this.textContent = state.playbackRate.toFixed(1) + '\u00D7';
      syncExtraAudioPlayback(false);
    });
    $('btn-vol-icon').addEventListener('click', function () {
      if (state.muted || state.volume <= 0) {
        state.muted = false;
        state.volume = state.lastNonZeroVolume > 0.02 ? state.lastNonZeroVolume : 1.0;
        $('range-volume').value = String(Math.round(state.volume * 100));
      } else {
        if (state.volume > 0.02) state.lastNonZeroVolume = state.volume;
        state.muted = true;
        $('range-volume').value = '0';
      }
      applyAudioSettings();
    });
    $('range-volume').addEventListener('input', function () {
      state.volume = M.clamp((parseInt(this.value, 10) || 0) / 100, 0, 1);
      if (state.volume > 0) {
        state.lastNonZeroVolume = state.volume;
        state.muted = false;
      } else {
        state.muted = true;
      }
      applyAudioSettings();
    });

    // Cut Bar & Timeline Options Gear Menu
    $('btn-trim-start').addEventListener('click', doTrimStart);
    $('btn-trim-end').addEventListener('click', doTrimEnd);
    $('btn-split').addEventListener('click', doSplit);
    $('btn-toggle-seg').addEventListener('click', doToggleSegment);
    $('btn-reset-cuts').addEventListener('click', doResetCuts);

    $('btn-tl-opts').addEventListener('click', function (ev) {
      ev.stopPropagation();
      state.tlOptsOpen = !state.tlOptsOpen;
      $('ve-tl-opts-pop').classList.toggle('is-hidden', !state.tlOptsOpen);
      this.setAttribute('aria-expanded', state.tlOptsOpen ? 'true' : 'false');
    });

    $('chk-skip-cuts').addEventListener('change', function () { state.skipCuts = Boolean(this.checked); });
    $('chk-play-all').addEventListener('change', function () { state.playAllClips = Boolean(this.checked); });
    $('chk-snap').addEventListener('change', function () {
      state.snapEnabled = Boolean(this.checked);
      if (timeline) timeline.setSnapEnabled(state.snapEnabled);
    });

    $('btn-zoom-in').addEventListener('click', function () {
      if (timeline) timeline.zoomIn(videoEl.currentTime || 0);
    });
    $('btn-zoom-out').addEventListener('click', function () {
      if (timeline) timeline.zoomOut(videoEl.currentTime || 0);
    });
    $('btn-zoom-fit').addEventListener('click', function () {
      if (timeline) timeline.resetZoom();
    });

    // Enhancement Studio controls
    document.querySelectorAll('#panel-enhance .ve-tab-btn').forEach(function (tab) {
      tab.addEventListener('click', function () {
        setEnhTab(this.getAttribute('data-tab'));
      });
    });

    $('sel-enh-preset').addEventListener('change', function () {
      var key = this.value;
      if (!M.ENHANCEMENT_PRESETS[key]) return;
      pushUndoSnapshot();
      state.enhancement = M.cloneEnhancements(M.ENHANCEMENT_PRESETS[key]);
      if (key !== 'original' && !state.splitPreviewActive && activeClip()) {
        state.splitPreviewActive = true;
        $('btn-split-preview').setAttribute('aria-pressed', 'true');
      }
      syncEnhancementInputsToState();
      updateContextualVisibility();
    });

    $('btn-enh-reset').addEventListener('click', function () {
      pushUndoSnapshot();
      state.enhancement = M.defaultEnhancements();
      syncEnhancementInputsToState();
      updateContextualVisibility();
    });

    function bindEnhSelect(id, prop, parseNum) {
      $(id).addEventListener('change', function () {
        pushUndoSnapshot();
        state.enhancement[prop] = parseNum ? parseInt(this.value, 10) : this.value;
        syncEnhancementInputsToState();
        updateContextualVisibility();
      });
    }
    bindEnhSelect('sel-deinterlace', 'deinterlace', false);
    bindEnhSelect('sel-denoise', 'denoise', false);
    bindEnhSelect('sel-sharpen', 'sharpen', false);
    bindEnhSelect('sel-stabilize', 'stabilization', false);
    bindEnhSelect('sel-rotate', 'rotation', true);
    bindEnhSelect('sel-aspect-ratio', 'aspectRatio', false);
    bindEnhSelect('sel-aspect-mode', 'aspectMode', false);
    bindEnhSelect('sel-audio-denoise', 'audioDenoise', false);

    function bindEnhCheck(id, prop) {
      $(id).addEventListener('change', function () {
        pushUndoSnapshot();
        state.enhancement[prop] = Boolean(this.checked);
        syncEnhancementInputsToState();
        updateContextualVisibility();
      });
    }
    bindEnhCheck('chk-flip-h', 'flipH');
    bindEnhCheck('chk-flip-v', 'flipV');
    bindEnhCheck('chk-audio-norm', 'audioNormalize');
    bindEnhCheck('chk-audio-mute', 'audioMute');

    function bindCropInput(id, prop) {
      $(id).addEventListener('change', function () {
        pushUndoSnapshot();
        state.enhancement[prop] = M.clamp(parseInt(this.value, 10) || 0, 0, 240);
        this.value = String(state.enhancement[prop]);
        syncEnhancementInputsToState();
        updateContextualVisibility();
      });
    }
    bindCropInput('num-crop-top', 'cropTop');
    bindCropInput('num-crop-bottom', 'cropBottom');
    bindCropInput('num-crop-sides', 'cropSides');

    var pendingSliderSnap = null;
    function bindEnhRange(id, valId, prop, unit) {
      var el = $(id);
      el.addEventListener('pointerdown', function () {
        pendingSliderSnap = captureCurrentSnapshot();
      });
      el.addEventListener('input', function () {
        var v = parseInt(this.value, 10) || 0;
        state.enhancement[prop] = v;
        $(valId).textContent = unit ? (v + unit) : String(v);
        $('sel-enh-preset').value = M.detectMatchingPreset(state.enhancement);
        $('badge-enhance-active').classList.toggle('is-hidden', !M.isEnhancementActive(state.enhancement));
        applyAudioSettings();
        updateContextualVisibility();
        renderCurrentFrame();
      });
      el.addEventListener('change', function () {
        if (pendingSliderSnap) {
          state.undoStack.push(pendingSliderSnap);
          pendingSliderSnap = null;
          updateButtonsEnabled();
        }
        updateExportUI();
      });
    }
    bindEnhRange('rng-brightness', 'val-brightness', 'brightness', '');
    bindEnhRange('rng-contrast', 'val-contrast', 'contrast', '');
    bindEnhRange('rng-saturation', 'val-saturation', 'saturation', '');
    bindEnhRange('rng-color-rc', 'val-color-rc', 'colorRedCyan', '');
    bindEnhRange('rng-color-gm', 'val-color-gm', 'colorGreenMagenta', '');
    bindEnhRange('rng-color-by', 'val-color-by', 'colorBlueYellow', '');
    bindEnhRange('rng-audio-gain', 'val-audio-gain', 'audioGain', ' dB');

    // Extra Audio Track & Sound Switch controls
    $('btn-audio-load').addEventListener('click', function () { $('file-input-audio').click(); });
    $('file-input-audio').addEventListener('change', function () {
      if (this.files && this.files.length) loadExtraAudioFile(this.files[0]);
      this.value = '';
    });
    $('btn-audio-demo').addEventListener('click', handleLoadDemoAudio);
    $('btn-audio-remove').addEventListener('click', removeExtraAudio);

    [
      ['btn-snd-video', 'video'],
      ['btn-snd-extra', 'extra'],
      ['btn-snd-mix', 'mix'],
      ['btn-q-snd-video', 'video'],
      ['btn-q-snd-extra', 'extra'],
      ['btn-q-snd-mix', 'mix']
    ].forEach(function (pair) {
      $(pair[0]).addEventListener('click', function () { setAudioMode(pair[1]); });
    });

    var pendingMixSnap = null;
    function bindMixRange(id, prop) {
      var el = $(id);
      el.addEventListener('pointerdown', function () {
        pendingMixSnap = captureCurrentSnapshot();
      });
      el.addEventListener('input', function () {
        var pct = M.clamp(parseInt(this.value, 10) || 0, 0, 150);
        state.audioMix[prop] = pct / 100;
        syncAudioTrackUI();
      });
      el.addEventListener('change', function () {
        if (pendingMixSnap) {
          state.undoStack.push(pendingMixSnap);
          pendingMixSnap = null;
          updateButtonsEnabled();
        }
        updateExportUI();
      });
    }
    bindMixRange('rng-mix-video', 'videoVolume');
    bindMixRange('rng-mix-extra', 'extraVolume');

    $('num-audio-offset').addEventListener('change', function () {
      pushUndoSnapshot();
      state.audioMix.startOffset = Math.max(0, Math.round((parseFloat(this.value) || 0) * 10) / 10);
      syncAudioTrackUI();
      syncExtraAudioPlayback(true);
    });
    $('btn-audio-offset-now').addEventListener('click', function () {
      pushUndoSnapshot();
      state.audioMix.startOffset = Math.round(currentOutputTime() * 10) / 10;
      syncAudioTrackUI();
      syncExtraAudioPlayback(true);
    });
    $('num-audio-fi').addEventListener('change', function () {
      pushUndoSnapshot();
      state.audioMix.fadeIn = M.clamp(parseFloat(this.value) || 0, 0, 30);
      syncAudioTrackUI();
    });
    $('num-audio-fo').addEventListener('change', function () {
      pushUndoSnapshot();
      state.audioMix.fadeOut = M.clamp(parseFloat(this.value) || 0, 0, 30);
      syncAudioTrackUI();
    });
    $('chk-audio-loop').addEventListener('change', function () {
      pushUndoSnapshot();
      state.audioMix.loop = Boolean(this.checked);
      syncAudioTrackUI();
      syncExtraAudioPlayback(true);
    });

    // Animated Text Overlays Studio controls
    $('btn-text-add').addEventListener('click', addTextOverlayAtPlayhead);
    $('btn-text-del').addEventListener('click', deleteSelectedTextOverlay);

    var pendingTextSnap = null;
    function bindTextTyping(id, prop) {
      var el = $(id);
      el.addEventListener('focus', function () {
        pendingTextSnap = captureCurrentSnapshot();
      });
      el.addEventListener('input', function () {
        var ov = selectedTextOverlay();
        if (!ov) return;
        ov[prop] = this.value;
        syncTextStudioUI();
      });
      el.addEventListener('blur', function () {
        if (pendingTextSnap) {
          state.undoStack.push(pendingTextSnap);
          pendingTextSnap = null;
          updateButtonsEnabled();
        }
      });
    }
    bindTextTyping('inp-text-main', 'text');
    bindTextTyping('inp-text-sub', 'subtext');

    $('num-text-start').addEventListener('change', function () {
      var ov = selectedTextOverlay();
      if (!ov) return;
      pushUndoSnapshot();
      ov.start = Math.max(0, Math.round((parseFloat(this.value) || 0) * 10) / 10);
      if (ov.end < ov.start + 0.3) ov.end = Math.round((ov.start + 0.5) * 10) / 10;
      syncTextStudioUI();
    });
    $('num-text-end').addEventListener('change', function () {
      var ov = selectedTextOverlay();
      if (!ov) return;
      pushUndoSnapshot();
      ov.end = Math.max(ov.start + 0.3, Math.round((parseFloat(this.value) || (ov.start + 1)) * 10) / 10);
      syncTextStudioUI();
    });
    $('btn-text-start-now').addEventListener('click', function () {
      var ov = selectedTextOverlay();
      if (!ov) return;
      pushUndoSnapshot();
      ov.start = Math.max(0, Math.round(currentOutputTime() * 10) / 10);
      if (ov.end < ov.start + 0.3) ov.end = Math.round((ov.start + 2.0) * 10) / 10;
      syncTextStudioUI();
    });
    $('btn-text-end-now').addEventListener('click', function () {
      var ov = selectedTextOverlay();
      if (!ov) return;
      pushUndoSnapshot();
      var nowOut = Math.round(currentOutputTime() * 10) / 10;
      ov.end = Math.max(ov.start + 0.3, nowOut);
      syncTextStudioUI();
    });
    $('num-text-fi').addEventListener('change', function () {
      var ov = selectedTextOverlay();
      if (!ov) return;
      pushUndoSnapshot();
      ov.fadeIn = M.clamp(parseFloat(this.value) || 0, 0, 5);
      syncTextStudioUI();
    });
    $('num-text-fo').addEventListener('change', function () {
      var ov = selectedTextOverlay();
      if (!ov) return;
      pushUndoSnapshot();
      ov.fadeOut = M.clamp(parseFloat(this.value) || 0, 0, 5);
      syncTextStudioUI();
    });
    ['sel-text-anim', 'sel-text-style', 'sel-text-pos', 'sel-text-size', 'inp-text-color'].forEach(function (id) {
      var propMap = {
        'sel-text-anim': 'anim',
        'sel-text-style': 'style',
        'sel-text-pos': 'pos',
        'sel-text-size': 'size',
        'inp-text-color': 'color'
      };
      var evt = id === 'inp-text-color' ? 'input' : 'change';
      $(id).addEventListener(evt, function () {
        var ov = selectedTextOverlay();
        if (!ov) return;
        if (evt === 'change') pushUndoSnapshot();
        ov[propMap[id]] = this.value;
        syncTextStudioUI();
      });
    });

    // Export Studio events
    ['sel-exp-scope', 'sel-exp-trans', 'num-fade-dur', 'chk-intro-outro', 'sel-exp-mode', 'sel-exp-qual', 'sel-exp-res'].forEach(function (id) {
      $(id).addEventListener('change', updateExportUI);
    });
    $('btn-exp-start').addEventListener('click', function () { runVideoExport(false); });
    $('btn-exp-test').addEventListener('click', function () { runVideoExport(true); });
    $('btn-exp-cancel').addEventListener('click', function () { state.exportCancelRequested = true; });
    $('btn-exp-wav').addEventListener('click', handleAudioWavExport);
    $('btn-exp-png').addEventListener('click', function () { handleStillSnapshot('png'); });
    $('btn-exp-jpg').addEventListener('click', function () { handleStillSnapshot('jpeg'); });

    // Video & extra audio element listeners
    videoEl.addEventListener('seeked', function () {
      renderCurrentFrame();
      updateTimecodeAndCutButton();
      syncExtraAudioPlayback(true);
    });
    videoEl.addEventListener('loadeddata', function () {
      renderCurrentFrame();
      updateTimecodeAndCutButton();
      syncExtraAudioPlayback(true);
    });
    videoEl.addEventListener('ended', function () {
      if (state.isPlaying) handleClipPlaybackFinished();
    });

    // Capture-phase Help Mode Interceptor inside Workspace
    $('ve-workspace').addEventListener('click', function (ev) {
      if (!state.helpMode) return;
      var banner = $('ve-help-banner');
      var modeBtn = $('btn-help-mode');
      var scPanel = $('panel-shortcuts');
      var pop = $('ve-help-popover');
      if (
        (banner && banner.contains(ev.target)) ||
        (modeBtn && modeBtn.contains(ev.target)) ||
        (scPanel && scPanel.contains(ev.target)) ||
        (pop && pop.contains(ev.target))
      ) {
        return;
      }
      var target = findHelpTargetAtPoint(ev.clientX, ev.clientY, ev.target);
      if (target) {
        ev.preventDefault();
        ev.stopPropagation();
        openHelpPopover(target, target.getAttribute('data-help'));
      }
    }, true);

    // Close Help Popover & Timeline Gear Popover on outside click
    document.addEventListener('click', function (ev) {
      var pop = $('ve-help-popover');
      if (pop && !pop.classList.contains('is-hidden') && !pop.contains(ev.target)) {
        closeHelpPopover();
      }
      var tlPop = $('ve-tl-opts-pop');
      var tlBtn = $('btn-tl-opts');
      if (state.tlOptsOpen && tlPop && !tlPop.contains(ev.target) && (!tlBtn || !tlBtn.contains(ev.target))) {
        state.tlOptsOpen = false;
        tlPop.classList.add('is-hidden');
        if (tlBtn) tlBtn.setAttribute('aria-expanded', 'false');
      }
    });
    $('btn-help-close').addEventListener('click', closeHelpPopover);

    // Backlink copy
    $('btn-copy-bl').addEventListener('click', function () {
      var txt = $('bl-code-snippet').textContent;
      function markCopied() {
        var st = $('bl-copy-status');
        st.classList.remove('is-hidden');
        setTimeout(function () { st.classList.add('is-hidden'); }, 2200);
      }
      if (window.clToolCompanion && window.clToolCompanion.copyText) {
        window.clToolCompanion.copyText(txt, markCopied);
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(markCopied, markCopied);
      } else {
        var ta = document.createElement('textarea');
        ta.value = txt; ta.style.position = 'fixed'; ta.style.left = '-9999px';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (_) {}
        document.body.removeChild(ta);
        markCopied();
      }
    });

    window.addEventListener('DOMContentLoaded', function () {
      if ($('ve-post-share') && window.clToolCompanion) {
        window.clToolCompanion.renderSharePills($('ve-post-share'), { lang: state.lang });
      }
    });

    // Language switcher pills
    document.querySelectorAll('.lang-pill').forEach(function (pill) {
      pill.addEventListener('click', function () {
        var nextLang = pill.getAttribute('data-lang');
        syncLangUrl(nextLang);
        applyLang(nextLang);
      });
    });

    window.addEventListener('hashchange', function () {
      var req = readRequestedLang();
      if (req) applyLang(req);
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') {
        if (!$('ve-help-popover').classList.contains('is-hidden')) {
          closeHelpPopover();
          return;
        }
        if (state.tlOptsOpen) {
          state.tlOptsOpen = false;
          $('ve-tl-opts-pop').classList.add('is-hidden');
          $('btn-tl-opts').setAttribute('aria-expanded', 'false');
          return;
        }
        if (state.helpMode) {
          setHelpMode(false);
          return;
        }
        return;
      }
      var tag = ev.target && ev.target.tagName ? ev.target.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      var mod = ev.ctrlKey || ev.metaKey;
      var k = ev.key;

      if (mod && (k === 'z' || k === 'Z') && !ev.shiftKey) {
        ev.preventDefault();
        $('btn-undo').click();
        return;
      }
      if ((mod && (k === 'y' || k === 'Y')) || (mod && ev.shiftKey && (k === 'z' || k === 'Z'))) {
        ev.preventDefault();
        $('btn-redo').click();
        return;
      }
      if (mod && k === '0') {
        ev.preventDefault();
        $('btn-zoom-fit').click();
        return;
      }

      if (!activeClip()) return;

      if (k === ' ') {
        ev.preventDefault();
        togglePlayback();
      } else if (k === 'ArrowLeft') {
        ev.preventDefault();
        seekTo((videoEl.currentTime || 0) - (ev.shiftKey ? 5 : 1));
      } else if (k === 'ArrowRight') {
        ev.preventDefault();
        seekTo((videoEl.currentTime || 0) + (ev.shiftKey ? 5 : 1));
      } else if (k === ',') {
        ev.preventDefault();
        $('btn-frame-prev').click();
      } else if (k === '.') {
        ev.preventDefault();
        $('btn-frame-next').click();
      } else if (k === 'i' || k === 'I') {
        ev.preventDefault();
        doTrimStart();
      } else if (k === 'o' || k === 'O') {
        ev.preventDefault();
        doTrimEnd();
      } else if (k === 's' || k === 'S') {
        ev.preventDefault();
        doSplit();
      } else if (k === 'Delete' || k === 'Backspace') {
        ev.preventDefault();
        doToggleSegment();
      } else if (k === '+' || k === '=') {
        ev.preventDefault();
        if (timeline) timeline.zoomIn(videoEl.currentTime || 0);
      } else if (k === '-') {
        ev.preventDefault();
        if (timeline) timeline.zoomOut(videoEl.currentTime || 0);
      }
    });

    // Responsive stage & timeline resizing
    if (typeof ResizeObserver === 'function') {
      var ro = new ResizeObserver(function () {
        setCanvasDimensions();
        if (timeline) timeline.resize();
      });
      ro.observe(stageFrame);
    }
    window.addEventListener('resize', function () {
      closeHelpPopover();
      setCanvasDimensions();
      if (timeline) timeline.resize();
    });
  }

  function init() {
    initTimeline();
    wireEvents();
    var initialLang = readRequestedLang() || 'en';
    if (new URLSearchParams(window.location.search).has('lang')) {
      syncLangUrl(initialLang);
    }
    applyLang(initialLang);
    setStudioMode('cut');
    syncEnhancementInputsToState();
    syncAudioTrackUI();
    syncTextStudioUI();
    setCanvasDimensions();
    updateButtonsEnabled();
  }

  init();
})(window.CLVideoEditor = window.CLVideoEditor || {});
