(function (ns) {
  'use strict';

  var MIN_SEGMENT_DURATION = 0.05;
  var TIME_EPSILON = 1e-6;

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function cloneSettingsObj(obj) {
    return Object.assign({}, obj);
  }

  function defaultEnhancements() {
    return {
      deinterlace: 'off',       // 'off' | 'standard' | 'smooth'
      cropTop: 0,
      cropBottom: 0,
      cropSides: 0,
      rotation: 0,              // 0 | 90 | 180 | 270
      flipH: false,
      flipV: false,
      aspectRatio: 'original',  // 'original' | '16:9' | '9:16' | '1:1' | '4:5'
      aspectMode: 'cover',      // 'cover' | 'contain'
      denoise: 'off',           // 'off' | 'light' | 'medium' | 'strong'
      sharpen: 'off',           // 'off' | 'light' | 'medium' | 'strong'
      stabilization: 'off',     // 'off' | 'light' | 'medium' | 'strong'
      brightness: 0,            // -50..+50
      contrast: 0,              // -50..+50
      saturation: 0,            // -100..+50
      colorRedCyan: 0,          // -50..+50
      colorGreenMagenta: 0,     // -50..+50
      colorBlueYellow: 0,       // -50..+50
      audioDenoise: 'off',      // 'off' | 'light' | 'strong'
      audioNormalize: false,
      audioGain: 0,             // -12..+12 dB
      audioMute: false
    };
  }

  var ENHANCEMENT_PRESETS = {
    original: defaultEnhancements(),
    meeting: Object.assign(defaultEnhancements(), {
      brightness: 8,
      contrast: 6,
      saturation: 4,
      denoise: 'light',
      sharpen: 'light',
      audioDenoise: 'light',
      audioNormalize: true,
      audioGain: 2
    }),
    vhs_standard: Object.assign(defaultEnhancements(), {
      deinterlace: 'standard',
      cropBottom: 10,
      cropSides: 6,
      denoise: 'light',
      contrast: 6,
      saturation: 8,
      sharpen: 'light',
      audioDenoise: 'light',
      audioNormalize: true
    }),
    vhs_heavy: Object.assign(defaultEnhancements(), {
      deinterlace: 'smooth',
      cropBottom: 14,
      cropSides: 8,
      denoise: 'strong',
      contrast: 8,
      saturation: 10,
      sharpen: 'light',
      audioDenoise: 'strong',
      audioNormalize: true
    }),
    handheld: Object.assign(defaultEnhancements(), {
      deinterlace: 'standard',
      cropBottom: 8,
      cropSides: 6,
      denoise: 'light',
      contrast: 6,
      saturation: 8,
      sharpen: 'light',
      stabilization: 'medium',
      audioDenoise: 'light',
      audioNormalize: true
    }),
    low_light: Object.assign(defaultEnhancements(), {
      brightness: 16,
      contrast: 10,
      saturation: 4,
      denoise: 'medium',
      sharpen: 'light',
      audioDenoise: 'light',
      audioNormalize: true
    }),
    documentary_bw: Object.assign(defaultEnhancements(), {
      contrast: 14,
      saturation: -100,
      sharpen: 'light',
      audioDenoise: 'light',
      audioNormalize: true
    })
  };

  function hasVideoEnhancements(s) {
    if (!s) return false;
    return Boolean(
      s.deinterlace !== 'off' ||
      s.cropTop > 0 ||
      s.cropBottom > 0 ||
      s.cropSides > 0 ||
      s.rotation !== 0 ||
      s.flipH ||
      s.flipV ||
      s.aspectRatio !== 'original' ||
      s.denoise !== 'off' ||
      s.sharpen !== 'off' ||
      s.stabilization !== 'off' ||
      s.brightness !== 0 ||
      s.contrast !== 0 ||
      s.saturation !== 0 ||
      s.colorRedCyan !== 0 ||
      s.colorGreenMagenta !== 0 ||
      s.colorBlueYellow !== 0
    );
  }

  function hasAudioEnhancements(s) {
    if (!s) return false;
    return Boolean(
      s.audioDenoise !== 'off' ||
      s.audioNormalize ||
      s.audioGain !== 0 ||
      s.audioMute
    );
  }

  function isEnhancementActive(s) {
    return hasVideoEnhancements(s) || hasAudioEnhancements(s);
  }

  function detectMatchingPreset(s) {
    var keys = Object.keys(ENHANCEMENT_PRESETS);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var ref = ENHANCEMENT_PRESETS[k];
      var same = Object.keys(ref).every(function (prop) {
        return s[prop] === ref[prop];
      });
      if (same) return k;
    }
    return 'custom';
  }

  function ClipItem(opts) {
    this.id = opts.id;
    this.file = opts.file || null;
    this.objectUrl = opts.objectUrl || '';
    this.name = opts.name || (this.file ? this.file.name : 'video.mp4');
    this.sizeBytes = opts.sizeBytes || (this.file ? this.file.size : 0);
    this.isDemo = Boolean(opts.isDemo);
    this.info = Object.assign({
      duration: 0,
      width: 0,
      height: 0,
      fps: 30,
      hasAudio: true,
      videoCodec: '',
      audioCodec: ''
    }, opts.info || {});
    this.waveform = opts.waveform || null;
    this.thumbnails = opts.thumbnails || [];
    if (opts.segments && opts.segments.length) {
      this.segments = opts.segments.map(function (seg) {
        return { start: seg.start, end: seg.end, kept: seg.kept !== false };
      });
      this.normalizeSegments();
    } else if (this.info.duration > TIME_EPSILON) {
      this.segments = [{ start: 0, end: this.info.duration, kept: true }];
    } else {
      this.segments = [];
    }
  }

  ClipItem.prototype.cloneSegments = function () {
    return this.segments.map(function (seg) {
      return { start: seg.start, end: seg.end, kept: seg.kept };
    });
  };

  ClipItem.prototype.clone = function () {
    return new ClipItem({
      id: this.id,
      file: this.file,
      objectUrl: this.objectUrl,
      name: this.name,
      sizeBytes: this.sizeBytes,
      isDemo: this.isDemo,
      info: Object.assign({}, this.info),
      segments: this.cloneSegments(),
      waveform: this.waveform,
      thumbnails: this.thumbnails
    });
  };

  ClipItem.prototype.normalizeSegments = function () {
    var dur = Math.max(0, this.info.duration || 0);
    if (dur <= TIME_EPSILON) {
      this.segments = [];
      return;
    }
    if (!this.segments || !this.segments.length) {
      this.segments = [{ start: 0, end: dur, kept: true }];
      return;
    }

    var sorted = this.segments.slice().sort(function (a, b) {
      return (a.start - b.start) || (a.end - b.end);
    });
    var cleaned = [];
    for (var i = 0; i < sorted.length; i++) {
      var seg = sorted[i];
      var s = clamp(seg.start, 0, dur);
      var e = clamp(seg.end, 0, dur);
      if (e - s <= TIME_EPSILON) continue;
      if (
        cleaned.length &&
        !seg.kept &&
        !cleaned[cleaned.length - 1].kept &&
        Math.abs(cleaned[cleaned.length - 1].end - s) <= 1e-4
      ) {
        cleaned[cleaned.length - 1].end = e;
      } else {
        cleaned.push({ start: s, end: e, kept: Boolean(seg.kept) });
      }
    }

    if (!cleaned.length) {
      this.segments = [{ start: 0, end: dur, kept: true }];
      return;
    }

    var merged = [];
    for (var j = 0; j < cleaned.length; j++) {
      var cur = cleaned[j];
      if (merged.length) {
        cur.start = merged[merged.length - 1].end;
        if (cur.end - cur.start <= TIME_EPSILON) continue;
      }
      if (merged.length && !cur.kept && !merged[merged.length - 1].kept) {
        merged[merged.length - 1].end = cur.end;
      } else {
        merged.push(cur);
      }
    }

    if (merged.length) {
      merged[0].start = 0;
      merged[merged.length - 1].end = dur;
    }
    this.segments = merged.length ? merged : [{ start: 0, end: dur, kept: true }];
  };

  ClipItem.prototype.segmentIndexAt = function (t) {
    if (!this.segments.length) return -1;
    var tc = clamp(t, 0, this.info.duration);
    for (var i = 0; i < this.segments.length; i++) {
      var seg = this.segments[i];
      if (seg.start - TIME_EPSILON <= tc && tc <= seg.end + TIME_EPSILON) {
        if (i + 1 < this.segments.length && Math.abs(tc - seg.end) <= TIME_EPSILON) {
          continue;
        }
        return i;
      }
    }
    return this.segments.length - 1;
  };

  ClipItem.prototype.splitAt = function (t) {
    var idx = this.segmentIndexAt(t);
    if (idx < 0) return false;
    var seg = this.segments[idx];
    if (t - seg.start < MIN_SEGMENT_DURATION || seg.end - t < MIN_SEGMENT_DURATION) {
      return false;
    }
    var left = { start: seg.start, end: t, kept: seg.kept };
    var right = { start: t, end: seg.end, kept: seg.kept };
    this.segments.splice(idx, 1, left, right);
    return true;
  };

  ClipItem.prototype.setSegmentKept = function (index, kept) {
    if (index < 0 || index >= this.segments.length) return false;
    if (this.segments[index].kept === kept) return false;
    this.segments[index].kept = kept;
    this.normalizeSegments();
    return true;
  };

  ClipItem.prototype.toggleSegment = function (index) {
    if (index < 0 || index >= this.segments.length) return false;
    return this.setSegmentKept(index, !this.segments[index].kept);
  };

  ClipItem.prototype.trimStartTo = function (t) {
    var dur = this.info.duration;
    if (dur <= MIN_SEGMENT_DURATION * 2) return false;
    var tc = clamp(t, 0, dur - MIN_SEGMENT_DURATION);
    if (tc < MIN_SEGMENT_DURATION) return false;

    var nextSegs = [{ start: 0, end: tc, kept: false }];
    for (var i = 0; i < this.segments.length; i++) {
      var seg = this.segments[i];
      if (seg.end <= tc + TIME_EPSILON) continue;
      var start = Math.max(tc, seg.start);
      if (seg.end - start > TIME_EPSILON) {
        nextSegs.push({ start: start, end: seg.end, kept: seg.kept });
      }
    }

    var before = JSON.stringify(this.segments.map(roundSig));
    this.segments = nextSegs;
    this.normalizeSegments();
    var after = JSON.stringify(this.segments.map(roundSig));
    return before !== after;
  };

  ClipItem.prototype.trimEndTo = function (t) {
    var dur = this.info.duration;
    if (dur <= MIN_SEGMENT_DURATION * 2) return false;
    var tc = clamp(t, MIN_SEGMENT_DURATION, dur);
    if (dur - tc < MIN_SEGMENT_DURATION) return false;

    var nextSegs = [];
    for (var i = 0; i < this.segments.length; i++) {
      var seg = this.segments[i];
      if (seg.start >= tc - TIME_EPSILON) continue;
      var end = Math.min(tc, seg.end);
      if (end - seg.start > TIME_EPSILON) {
        nextSegs.push({ start: seg.start, end: end, kept: seg.kept });
      }
    }
    nextSegs.push({ start: tc, end: dur, kept: false });

    var before = JSON.stringify(this.segments.map(roundSig));
    this.segments = nextSegs;
    this.normalizeSegments();
    var after = JSON.stringify(this.segments.map(roundSig));
    return before !== after;
  };

  function roundSig(s) {
    return [Math.round(s.start * 10000), Math.round(s.end * 10000), s.kept];
  }

  ClipItem.prototype.moveBoundary = function (boundaryIndex, newT) {
    if (boundaryIndex < 1 || boundaryIndex >= this.segments.length) return false;
    var prevSeg = this.segments[boundaryIndex - 1];
    var nextSeg = this.segments[boundaryIndex];
    var minT = prevSeg.start + MIN_SEGMENT_DURATION;
    var maxT = nextSeg.end - MIN_SEGMENT_DURATION;
    if (minT > maxT) return false;
    var clamped = clamp(newT, minT, maxT);
    if (Math.abs(prevSeg.end - clamped) <= TIME_EPSILON) return false;
    prevSeg.end = clamped;
    nextSeg.start = clamped;
    return true;
  };

  ClipItem.prototype.resetCuts = function () {
    if (this.segments.length === 1 && this.segments[0].kept) return false;
    this.segments = [{ start: 0, end: this.info.duration, kept: true }];
    return true;
  };

  ClipItem.prototype.keptRanges = function () {
    var ranges = [];
    for (var i = 0; i < this.segments.length; i++) {
      var seg = this.segments[i];
      if (!seg.kept || (seg.end - seg.start) <= TIME_EPSILON) continue;
      if (ranges.length && Math.abs(ranges[ranges.length - 1].end - seg.start) <= 1e-4) {
        ranges[ranges.length - 1].end = seg.end;
      } else {
        ranges.push({ start: seg.start, end: seg.end });
      }
    }
    return ranges;
  };

  ClipItem.prototype.effectiveDuration = function () {
    var total = 0;
    var ranges = this.keptRanges();
    for (var i = 0; i < ranges.length; i++) {
      total += ranges[i].end - ranges[i].start;
    }
    return total;
  };

  ClipItem.prototype.nextKeptTime = function (t) {
    if (!this.segments.length) return null;
    var tc = clamp(t, 0, this.info.duration);
    for (var i = 0; i < this.segments.length; i++) {
      var seg = this.segments[i];
      if (seg.end <= tc + TIME_EPSILON) continue;
      if (seg.kept) return Math.max(tc, seg.start);
    }
    return null;
  };

  function defaultAudioMix() {
    return {
      mode: 'video',      // 'video' | 'extra' | 'mix'
      videoVolume: 1.0,   // 0..1.5
      extraVolume: 0.85,  // 0..1.5
      startOffset: 0,     // seconds on output timeline
      loop: false,
      fadeIn: 0.3,
      fadeOut: 0.5
    };
  }

  function cloneAudioMix(m) {
    return Object.assign(defaultAudioMix(), m || {});
  }

  function createTextOverlay(opts) {
    var o = opts || {};
    var start = Math.max(0, Number(o.start) || 0);
    var end = Math.max(start + 0.3, Number(o.end) || (start + 3.0));
    return {
      id: o.id || ('txt-' + Date.now()),
      text: o.text !== undefined ? String(o.text) : 'Key Takeaway',
      subtext: o.subtext !== undefined ? String(o.subtext) : '',
      start: start,
      end: end,
      anim: o.anim || 'fade',           // 'fade' | 'slide_up' | 'slide_left' | 'zoom' | 'typewriter' | 'none'
      fadeIn: clamp(Number(o.fadeIn !== undefined ? o.fadeIn : 0.5), 0.1, 2.5),
      fadeOut: clamp(Number(o.fadeOut !== undefined ? o.fadeOut : 0.5), 0.1, 2.5),
      pos: o.pos || 'bottom',           // 'bottom' | 'lower_left' | 'center' | 'top'
      style: o.style || 'editorial_card', // 'editorial_card' | 'lower_third' | 'cinema_clean' | 'highlight_pill'
      size: o.size || 'md',             // 'sm' | 'md' | 'lg' | 'xl'
      color: o.color || '#FFFFFF'
    };
  }

  function cloneTextOverlays(list) {
    if (!Array.isArray(list)) return [];
    return list.map(function (item) {
      return Object.assign({}, item);
    });
  }

  function computeOutputTime(clips, clipId, localSec, playAllClips) {
    if (!clips || !clips.length || !clipId) return Math.max(0, Number(localSec) || 0);
    var tLocal = Math.max(0, Number(localSec) || 0);
    var acc = 0;
    for (var i = 0; i < clips.length; i++) {
      var c = clips[i];
      if (c.id !== clipId) {
        if (playAllClips) acc += c.effectiveDuration();
        continue;
      }
      var kr = c.keptRanges();
      for (var j = 0; j < kr.length; j++) {
        var r = kr[j];
        if (tLocal <= r.start) break;
        acc += Math.max(0, Math.min(r.end, tLocal) - r.start);
      }
      return acc;
    }
    return acc;
  }

  function UndoStack(limit) {
    this.limit = Math.max(1, limit || 50);
    this.undoList = [];
    this.redoList = [];
  }

  UndoStack.capture = function (clips, selectedClipId, selectedSegmentIndex, enhancement, audioMix, textOverlays) {
    return {
      clips: clips.map(function (c) { return c.clone(); }),
      selectedClipId: selectedClipId,
      selectedSegmentIndex: selectedSegmentIndex,
      enhancement: cloneSettingsObj(enhancement || defaultEnhancements()),
      audioMix: cloneAudioMix(audioMix),
      textOverlays: cloneTextOverlays(textOverlays)
    };
  };

  UndoStack.prototype.push = function (snapshot) {
    this.undoList.push(snapshot);
    if (this.undoList.length > this.limit) {
      this.undoList.shift();
    }
    this.redoList = [];
  };

  UndoStack.prototype.canUndo = function () {
    return this.undoList.length > 0;
  };

  UndoStack.prototype.canRedo = function () {
    return this.redoList.length > 0;
  };

  UndoStack.prototype.undo = function (current) {
    if (!this.undoList.length) return null;
    var prev = this.undoList.pop();
    this.redoList.push(current);
    return prev;
  };

  UndoStack.prototype.redo = function (current) {
    if (!this.redoList.length) return null;
    var next = this.redoList.pop();
    this.undoList.push(current);
    return next;
  };

  UndoStack.prototype.clear = function () {
    this.undoList = [];
    this.redoList = [];
  };

  function formatTime(seconds, showTenths) {
    if (showTenths === undefined) showTenths = true;
    var sec = Math.max(0, Number(seconds) || 0);
    var totalTenths = Math.round(sec * 10);
    var tenths = totalTenths % 10;
    var totalSecs = Math.floor(totalTenths / 10);
    var hours = Math.floor(totalSecs / 3600);
    var minutes = Math.floor((totalSecs % 3600) / 60);
    var remSecs = totalSecs % 60;

    function pad(n) {
      return n < 10 ? '0' + n : String(n);
    }

    var base = hours > 0
      ? pad(hours) + ':' + pad(minutes) + ':' + pad(remSecs)
      : pad(minutes) + ':' + pad(remSecs);
    return showTenths ? base + '.' + tenths : base;
  }

  function formatBytes(bytes) {
    var b = Math.max(0, Number(bytes) || 0);
    if (b < 1024) return b + ' B';
    if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' KB';
    return (b / (1024 * 1024)).toFixed(1) + ' MB';
  }

  ns.Model = {
    MIN_SEGMENT_DURATION: MIN_SEGMENT_DURATION,
    TIME_EPSILON: TIME_EPSILON,
    clamp: clamp,
    defaultEnhancements: defaultEnhancements,
    cloneEnhancements: cloneSettingsObj,
    ENHANCEMENT_PRESETS: ENHANCEMENT_PRESETS,
    hasVideoEnhancements: hasVideoEnhancements,
    hasAudioEnhancements: hasAudioEnhancements,
    isEnhancementActive: isEnhancementActive,
    detectMatchingPreset: detectMatchingPreset,
    defaultAudioMix: defaultAudioMix,
    cloneAudioMix: cloneAudioMix,
    createTextOverlay: createTextOverlay,
    cloneTextOverlays: cloneTextOverlays,
    computeOutputTime: computeOutputTime,
    ClipItem: ClipItem,
    UndoStack: UndoStack,
    formatTime: formatTime,
    formatBytes: formatBytes
  };
})(window.CLVideoEditor = window.CLVideoEditor || {});
