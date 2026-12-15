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
    muted: false,
    skipCuts: true,
    playAllClips: true,
    snapEnabled: true,
    activeTab: 'image',
    enhanceOpen: false,
    exportOpen: false,
    shortcutsOpen: false,
    activeHelpBtn: null,
    activeHelpKey: null,
    exportInProgress: false,
    exportCancelRequested: false,
    lastResultUrl: null,
    toastTimer: null,
    clipSeq: 0,
    loadSessionId: 0,
    rafId: 0,
    draggingClipIdx: -1
  };

  var videoEl = $('master-video');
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
      fadeAlpha: 1
    });
    state.stageRect = res || null;
  }

  function applyAudioSettings() {
    var effectiveMute = Boolean(state.muted || state.enhancement.audioMute || state.volume <= 0);
    videoEl.muted = effectiveMute;
    if (liveAudio.bound) {
      videoEl.volume = 1;
      liveAudio.update(state.enhancement, state.volume, effectiveMute);
    } else {
      videoEl.volume = effectiveMute ? 0 : M.clamp(state.volume, 0, 1);
    }
  }

  function updateTimecodeAndCutButton() {
    var clip = activeClip();
    var pos = clip ? (videoEl.currentTime || 0) : 0;
    var dur = clip ? (clip.info.duration || 0) : 0;
    $('timecode-readout').textContent = M.formatTime(pos, true) + ' / ' + M.formatTime(dur, true);
    if (timeline) timeline.setPosition(pos);

    var d = dict();
    var segBtn = $('btn-toggle-seg');
    if (clip && clip.segments.length) {
      var idx = M.clamp(state.selectedSegmentIndex, 0, clip.segments.length - 1);
      var seg = clip.segments[idx];
      segBtn.textContent = seg && !seg.kept ? d.cutRestoreSeg : d.cutDeleteSeg;
    } else {
      segBtn.textContent = d.cutDeleteSeg;
    }
  }

  function updateButtonsEnabled() {
    var hasClips = state.clips.length > 0;
    var clip = activeClip();
    var hasActive = Boolean(clip);
    var busy = state.exportInProgress;

    $('btn-add-clip').disabled = busy;
    $('btn-undo').disabled = busy || !state.undoStack.canUndo();
    $('btn-redo').disabled = busy || !state.undoStack.canRedo();
    $('btn-snapshot').disabled = busy || !hasActive;
    $('btn-toggle-enhance').disabled = !hasActive;
    $('btn-toggle-export').disabled = !hasClips;
    $('btn-split-preview').disabled = !hasActive;

    var trBtns = [
      'btn-play', 'btn-tr-start', 'btn-back-5', 'btn-back-1',
      'btn-fwd-1', 'btn-fwd-5', 'btn-frame-prev', 'btn-frame-next',
      'btn-mute', 'range-volume'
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

    $('btn-enh-test-clip').disabled = busy || !hasClips;
    $('btn-exp-start').disabled = busy || !hasClips;
    $('btn-exp-test').disabled = busy || !hasClips;
    $('btn-exp-wav').disabled = busy || !hasClips;
    $('btn-exp-png').disabled = busy || !hasActive;
    $('btn-exp-jpg').disabled = busy || !hasActive;
    $('btn-load-demo-top').disabled = busy;
    $('btn-drop-demo').disabled = busy;
  }

  function updateSummaryAndSpecs() {
    var d = dict();
    var x = extra();
    var clip = activeClip();

    if (!state.clips.length) {
      $('summary-kept').textContent = '-';
      $('summary-saved').textContent = '-';
      $('stage-spec-pill').textContent = x.specDefault;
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

    if (clip) {
      var fpsTxt = clip.info.fps ? (Math.round(clip.info.fps) + ' fps') : '';
      $('stage-spec-pill').textContent =
        clip.name + ' · ' + clip.info.width + '×' + clip.info.height +
        (fpsTxt ? ' · ' + fpsTxt : '') +
        ' · ' + M.formatBytes(clip.sizeBytes);
    } else {
      $('stage-spec-pill').textContent = x.specDefault;
    }
  }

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
      btnUp.textContent = d.moveUp;
      btnUp.disabled = idx === 0 || state.exportInProgress;
      btnUp.addEventListener('click', function () {
        reorderClips(idx, idx - 1);
      });

      var btnDown = document.createElement('button');
      btnDown.type = 'button';
      btnDown.className = 've-btn is-xs';
      btnDown.textContent = d.moveDown;
      btnDown.disabled = idx === state.clips.length - 1 || state.exportInProgress;
      btnDown.addEventListener('click', function () {
        reorderClips(idx, idx + 1);
      });

      var btnRem = document.createElement('button');
      btnRem.type = 'button';
      btnRem.className = 've-btn is-xs is-danger';
      btnRem.textContent = d.removeClip;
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
    var snap = M.UndoStack.capture(
      state.clips,
      state.selectedClipId,
      state.selectedSegmentIndex,
      state.enhancement
    );
    state.undoStack.push(snap);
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
    renderCurrentFrame();
  }

  function restoreSnapshot(snap) {
    if (!snap) return;
    pausePlayback();
    state.clips = snap.clips.map(function (c) { return c.clone(); });
    state.selectedClipId = snap.selectedClipId;
    state.selectedSegmentIndex = snap.selectedSegmentIndex || 0;
    state.enhancement = M.cloneEnhancements(snap.enhancement || M.defaultEnhancements());
    if (state.selectedClipId && !activeClip() && state.clips.length) {
      state.selectedClipId = state.clips[0].id;
    }
    syncEnhancementInputsToState();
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
    if (timeline) timeline.setClip(null, 0);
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
    $('btn-load-demo-top').disabled = true;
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
    $('btn-play').textContent = dict().trPause;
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
    var d = dict();
    $('btn-play').textContent = d.trPlay;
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
    var res = await E.exportStillFrame(videoEl, clip, state.enhancement, format);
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

  // Help Popover Management
  function closeHelpPopover() {
    var pop = $('ve-help-popover');
    if (pop) pop.classList.add('is-hidden');
    if (state.activeHelpBtn) {
      state.activeHelpBtn.setAttribute('aria-expanded', 'false');
    }
    state.activeHelpBtn = null;
    state.activeHelpKey = null;
  }

  function openHelpPopover(btn, helpKey) {
    var d = dict();
    var entry = d.help && d.help[helpKey];
    if (!entry) return;

    if (state.activeHelpBtn === btn && !$('ve-help-popover').classList.contains('is-hidden')) {
      closeHelpPopover();
      return;
    }

    if (state.activeHelpBtn) {
      state.activeHelpBtn.setAttribute('aria-expanded', 'false');
    }

    state.activeHelpBtn = btn;
    state.activeHelpKey = helpKey;
    btn.setAttribute('aria-expanded', 'true');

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

  // Drawer visibility toggles
  function setPanelOpen(which, open) {
    if (which === 'enhance') {
      state.enhanceOpen = open;
      $('panel-enhance').classList.toggle('is-hidden', !open);
      $('btn-toggle-enhance').setAttribute('aria-pressed', open ? 'true' : 'false');
      $('btn-toggle-enhance').setAttribute('aria-expanded', open ? 'true' : 'false');
    } else if (which === 'export') {
      state.exportOpen = open;
      $('panel-export').classList.toggle('is-hidden', !open);
      $('btn-toggle-export').setAttribute('aria-pressed', open ? 'true' : 'false');
      $('btn-toggle-export').setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) updateExportUI();
    } else if (which === 'shortcuts') {
      state.shortcutsOpen = open;
      $('panel-shortcuts').classList.toggle('is-hidden', !open);
      $('btn-toggle-shortcuts').setAttribute('aria-expanded', open ? 'true' : 'false');
    }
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
    $('nav-sheet').textContent = d.navSheet;
    $('nav-sheet').setAttribute('href', x.sheetHref);

    // Hero & Intro
    $('ui-eyebrow').textContent = d.eyebrow;
    $('ui-title').textContent = d.h1;
    $('ui-lead').textContent = d.lead;
    $('ui-help-bar-note').textContent = d.helpBarNote;
    $('btn-load-demo-top').textContent = d.loadDemoBtn;
    $('btn-toggle-shortcuts').textContent = d.shortcutsBtn;

    // Top bar
    $('btn-open').textContent = d.btnOpen;
    $('btn-add-clip').textContent = d.btnAddClip;
    $('btn-undo').textContent = d.btnUndo;
    $('btn-redo').textContent = d.btnRedo;
    $('btn-snapshot').textContent = d.btnSnapshot;
    $('lbl-btn-enhance').textContent = d.btnEnhance;
    $('badge-enhance-active').textContent = d.enhActiveTag;
    $('btn-toggle-export').textContent = d.btnExport;

    // Clips queue & Drop overlay
    $('ui-clips-title').textContent = d.clipsTitle;
    $('lbl-play-all').textContent = d.playAllClips;
    $('btn-split-preview').textContent = d.splitPreviewBtn;
    $('ui-drop-title').textContent = d.dropTitle;
    $('ui-drop-sub').textContent = d.dropSub;
    $('btn-drop-pick').textContent = d.dropPickBtn;
    $('btn-drop-demo').textContent = d.loadDemoBtn;
    $('ui-drop-hint').textContent = d.dropHint;

    // Transport
    $('btn-play').textContent = state.isPlaying ? d.trPause : d.trPlay;
    $('btn-tr-start').textContent = d.trStart;
    $('btn-back-5').textContent = d.trBack5;
    $('btn-back-1').textContent = d.trBack1;
    $('btn-fwd-1').textContent = d.trFwd1;
    $('btn-fwd-5').textContent = d.trFwd5;
    $('btn-frame-prev').textContent = d.trFramePrev;
    $('btn-frame-next').textContent = d.trFrameNext;
    $('lbl-speed').textContent = d.speedLabel;
    $('btn-mute').textContent = d.muteToggle;
    $('range-volume').setAttribute('aria-label', d.volumeLabel);

    // Timeline Cut bar
    $('btn-trim-start').textContent = d.cutTrimStart;
    $('btn-trim-end').textContent = d.cutTrimEnd;
    $('btn-split').textContent = d.cutSplit;
    $('btn-reset-cuts').textContent = d.cutReset;
    $('lbl-skip-cuts').textContent = d.skipCuts;
    $('lbl-snap').textContent = d.snapToggle;
    $('lbl-zoom').textContent = d.zoomLabel;
    $('btn-zoom-fit').textContent = d.zoomFit;

    // Enhance Studio
    $('ui-enh-title').textContent = d.enhTitle;
    $('lbl-enh-preset').textContent = d.enhPresetLabel;
    $('btn-enh-reset').textContent = d.enhResetBtn;
    $('btn-enh-test-clip').textContent = d.enhTestClipBtn;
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
        state.pendingBoundaryUndo = M.UndoStack.capture(
          state.clips,
          state.selectedClipId,
          state.selectedSegmentIndex,
          state.enhancement
        );
      },
      onBoundaryMoved: function (bIdx, newT) {
        var clip = activeClip();
        if (!clip) return;
        clip.moveBoundary(bIdx, newT);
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
        renderClipList();
        updateTimecodeAndCutButton();
        updateButtonsEnabled();
        updateExportUI();
      },
      onViewportChanged: function (zoom) {
        $('zoom-readout').textContent = zoom.toFixed(1) + 'x';
      }
    });
    timeline.emptyLabel = dict().timelineEmpty;
  }

  function wireEvents() {
    // Open / Add / Drop / Demo
    $('btn-open').addEventListener('click', function () { $('file-input-open').click(); });
    $('btn-drop-pick').addEventListener('click', function () { $('file-input-open').click(); });
    $('btn-add-clip').addEventListener('click', function () { $('file-input-add').click(); });

    $('file-input-open').addEventListener('change', function () {
      if (this.files && this.files.length) loadFiles(this.files, true);
      this.value = '';
    });
    $('file-input-add').addEventListener('change', function () {
      if (this.files && this.files.length) loadFiles(this.files, false);
      this.value = '';
    });

    $('btn-load-demo-top').addEventListener('click', handleLoadDemo);
    $('btn-drop-demo').addEventListener('click', handleLoadDemo);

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

    // Undo / Redo / Snapshot
    $('btn-undo').addEventListener('click', function () {
      var cur = M.UndoStack.capture(state.clips, state.selectedClipId, state.selectedSegmentIndex, state.enhancement);
      var prev = state.undoStack.undo(cur);
      if (prev) restoreSnapshot(prev);
    });
    $('btn-redo').addEventListener('click', function () {
      var cur = M.UndoStack.capture(state.clips, state.selectedClipId, state.selectedSegmentIndex, state.enhancement);
      var next = state.undoStack.redo(cur);
      if (next) restoreSnapshot(next);
    });
    $('btn-snapshot').addEventListener('click', function () { handleStillSnapshot('png'); });

    // Panel toggles
    $('btn-toggle-enhance').addEventListener('click', function () {
      setPanelOpen('enhance', !state.enhanceOpen);
    });
    $('btn-enh-close').addEventListener('click', function () {
      setPanelOpen('enhance', false);
    });
    $('btn-toggle-export').addEventListener('click', function () {
      setPanelOpen('export', !state.exportOpen);
    });
    $('btn-exp-close').addEventListener('click', function () {
      setPanelOpen('export', false);
    });
    $('btn-toggle-shortcuts').addEventListener('click', function () {
      setPanelOpen('shortcuts', !state.shortcutsOpen);
    });
    $('btn-shortcuts-close').addEventListener('click', function () {
      setPanelOpen('shortcuts', false);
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
      if (!state.stagePointerMoved && Math.abs(ev.clientX - state.stageDownX) < 5 && Math.abs(ev.clientY - state.stageDownY) < 5) {
        togglePlayback();
      }
    });

    // Transport buttons
    $('btn-play').addEventListener('click', togglePlayback);
    $('btn-tr-start').addEventListener('click', function () { seekTo(0); });
    $('btn-back-5').addEventListener('click', function () { seekTo((videoEl.currentTime || 0) - 5); });
    $('btn-back-1').addEventListener('click', function () { seekTo((videoEl.currentTime || 0) - 1); });
    $('btn-fwd-1').addEventListener('click', function () { seekTo((videoEl.currentTime || 0) + 1); });
    $('btn-fwd-5').addEventListener('click', function () { seekTo((videoEl.currentTime || 0) + 5); });
    $('btn-frame-prev').addEventListener('click', function () {
      var clip = activeClip();
      var step = clip && clip.info.fps ? (1 / clip.info.fps) : (1 / 30);
      seekTo((videoEl.currentTime || 0) - step);
    });
    $('btn-frame-next').addEventListener('click', function () {
      var clip = activeClip();
      var step = clip && clip.info.fps ? (1 / clip.info.fps) : (1 / 30);
      seekTo((videoEl.currentTime || 0) + step);
    });
    $('sel-speed').addEventListener('change', function () {
      state.playbackRate = parseFloat(this.value) || 1.0;
      videoEl.playbackRate = state.playbackRate;
    });
    $('btn-mute').addEventListener('click', function () {
      state.muted = !state.muted;
      this.setAttribute('aria-pressed', state.muted ? 'true' : 'false');
      applyAudioSettings();
    });
    $('range-volume').addEventListener('input', function () {
      state.volume = M.clamp((parseInt(this.value, 10) || 0) / 100, 0, 1);
      if (state.volume > 0 && state.muted) {
        state.muted = false;
        $('btn-mute').setAttribute('aria-pressed', 'false');
      }
      applyAudioSettings();
    });

    // Cut bar buttons
    $('btn-trim-start').addEventListener('click', doTrimStart);
    $('btn-trim-end').addEventListener('click', doTrimEnd);
    $('btn-split').addEventListener('click', doSplit);
    $('btn-toggle-seg').addEventListener('click', doToggleSegment);
    $('btn-reset-cuts').addEventListener('click', doResetCuts);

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
    });

    $('btn-enh-reset').addEventListener('click', function () {
      pushUndoSnapshot();
      state.enhancement = M.defaultEnhancements();
      syncEnhancementInputsToState();
    });

    $('btn-enh-test-clip').addEventListener('click', function () {
      setPanelOpen('export', true);
      runVideoExport(true);
    });

    function bindEnhSelect(id, prop, parseNum) {
      $(id).addEventListener('change', function () {
        pushUndoSnapshot();
        state.enhancement[prop] = parseNum ? parseInt(this.value, 10) : this.value;
        syncEnhancementInputsToState();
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
      });
    }
    bindCropInput('num-crop-top', 'cropTop');
    bindCropInput('num-crop-bottom', 'cropBottom');
    bindCropInput('num-crop-sides', 'cropSides');

    var pendingSliderSnap = null;
    function bindEnhRange(id, valId, prop, unit) {
      var el = $(id);
      el.addEventListener('pointerdown', function () {
        pendingSliderSnap = M.UndoStack.capture(state.clips, state.selectedClipId, state.selectedSegmentIndex, state.enhancement);
      });
      el.addEventListener('input', function () {
        var v = parseInt(this.value, 10) || 0;
        state.enhancement[prop] = v;
        $(valId).textContent = unit ? (v + unit) : String(v);
        $('sel-enh-preset').value = M.detectMatchingPreset(state.enhancement);
        $('badge-enhance-active').classList.toggle('is-hidden', !M.isEnhancementActive(state.enhancement));
        applyAudioSettings();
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

    // Video element listeners
    videoEl.addEventListener('seeked', function () {
      renderCurrentFrame();
      updateTimecodeAndCutButton();
    });
    videoEl.addEventListener('loadeddata', function () {
      renderCurrentFrame();
      updateTimecodeAndCutButton();
    });
    videoEl.addEventListener('ended', function () {
      if (state.isPlaying) handleClipPlaybackFinished();
    });

    // Clickable '?' Help Popover events
    document.addEventListener('click', function (ev) {
      var helpBtn = ev.target && ev.target.closest ? ev.target.closest('.ve-help-btn') : null;
      if (helpBtn) {
        ev.stopPropagation();
        openHelpPopover(helpBtn, helpBtn.getAttribute('data-help'));
        return;
      }
      var pop = $('ve-help-popover');
      if (pop && !pop.classList.contains('is-hidden')) {
        if (!pop.contains(ev.target)) {
          closeHelpPopover();
        }
      }
    });
    $('btn-help-close').addEventListener('click', closeHelpPopover);

    // Backlink copy
    $('btn-copy-bl').addEventListener('click', function () {
      var txt = $('bl-code-snippet').textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).catch(function () {});
      }
      var st = $('bl-copy-status');
      st.classList.remove('is-hidden');
      setTimeout(function () { st.classList.add('is-hidden'); }, 2200);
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
        closeHelpPopover();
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
    syncEnhancementInputsToState();
    setCanvasDimensions();
    updateButtonsEnabled();
  }

  init();
})(window.CLVideoEditor = window.CLVideoEditor || {});
