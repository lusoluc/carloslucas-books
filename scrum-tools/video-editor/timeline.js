(function (ns) {
  'use strict';

  var M = ns.Model;

  function TimelineComponent(canvas, scrollbarEl, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.scrollbar = scrollbarEl;
    this.cb = callbacks || {};

    this.clip = null;
    this.position = 0;
    this.selectedSegmentIndex = 0;
    this.zoom = 1.0;
    this.viewStart = 0.0;
    this.snapEnabled = true;
    this.textOverlays = [];

    this.dragMode = 'none'; // 'none' | 'scrub' | 'boundary' | 'trim_left' | 'trim_right'
    this.dragBoundaryIndex = -1;
    this.dragInitialT = 0;
    this.dragCurrentT = 0;
    this.previewTrimStart = null;
    this.previewTrimEnd = null;
    this.hoverX = null;
    this.hoverTime = null;
    this.activeDragTime = null;

    this.LEFT_PAD = 14;
    this.RIGHT_PAD = 14;
    this.RULER_H = 26;
    this.TRACK_TOP = 32;
    this.TRACK_BOTTOM_PAD = 14;
    this.HANDLE_HIT_PX = 10;

    this._bindEvents();
    this.resize();
  }

  TimelineComponent.prototype._bindEvents = function () {
    var self = this;

    this.canvas.addEventListener('pointerdown', function (ev) {
      self._onPointerDown(ev);
    });
    window.addEventListener('pointermove', function (ev) {
      if (self.dragMode !== 'none') self._onPointerMove(ev);
    });
    this.canvas.addEventListener('pointermove', function (ev) {
      if (self.dragMode === 'none') self._onPointerMove(ev);
    });
    window.addEventListener('pointerup', function (ev) {
      if (self.dragMode !== 'none') self._onPointerUp(ev);
    });
    this.canvas.addEventListener('pointerleave', function () {
      if (self.dragMode === 'none') {
        self.hoverX = null;
        self.hoverTime = null;
        self.draw();
      }
    });
    this.canvas.addEventListener('wheel', function (ev) {
      if (!self.clip || self.clip.info.duration <= 0) return;
      if (ev.ctrlKey || ev.metaKey) {
        ev.preventDefault();
        var pt = self._eventPos(ev);
        var anchor = self._xToTime(pt.x);
        if (ev.deltaY > 0) self.zoomOut(anchor);
        else self.zoomIn(anchor);
      } else if (self.zoom > 1.0 + 1e-6 && (Math.abs(ev.deltaX) > 0 || ev.shiftKey)) {
        ev.preventDefault();
        var delta = ev.shiftKey ? ev.deltaY : ev.deltaX;
        var span = self.viewSpan();
        self.setViewStart(self.viewStart + (delta / 600) * span);
      }
    }, { passive: false });

    if (this.scrollbar) {
      this.scrollbar.addEventListener('input', function () {
        if (!self.clip || self.zoom <= 1.0) return;
        var maxStart = Math.max(0, self.duration() - self.viewSpan());
        var frac = Number(self.scrollbar.value) / 10000;
        self.setViewStart(frac * maxStart);
      });
    }

    window.addEventListener('resize', function () {
      self.resize();
    });
  };

  TimelineComponent.prototype.resize = function () {
    var rect = this.canvas.getBoundingClientRect();
    var cssW = Math.max(300, Math.round(rect.width || this.canvas.clientWidth || 720));
    var cssH = Math.max(120, Math.round(rect.height || 138));
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    if (this.canvas.width !== cssW * dpr || this.canvas.height !== cssH * dpr) {
      this.canvas.width = cssW * dpr;
      this.canvas.height = cssH * dpr;
    }
    this.cssW = cssW;
    this.cssH = cssH;
    this.dpr = dpr;
    this.draw();
  };

  TimelineComponent.prototype.setClip = function (clip, selectedSegmentIndex) {
    var prevId = this.clip ? this.clip.id : null;
    var nextId = clip ? clip.id : null;
    this.clip = clip || null;
    this.selectedSegmentIndex = selectedSegmentIndex !== undefined ? selectedSegmentIndex : 0;
    this.previewTrimStart = null;
    this.previewTrimEnd = null;
    this.dragMode = 'none';
    this.activeDragTime = null;

    if (!this.clip) {
      this.position = 0;
      this.zoom = 1.0;
      this.viewStart = 0;
    } else {
      this.position = M.clamp(this.position, 0, this.clip.info.duration);
      if (prevId !== nextId) {
        this.zoom = 1.0;
        this.viewStart = 0;
      }
      this._clampViewport();
    }
    this._syncScrollbar();
    if (this.cb.onViewportChanged) {
      this.cb.onViewportChanged(this.zoom, this.viewStart, this.duration());
    }
    this.draw();
  };

  TimelineComponent.prototype.duration = function () {
    return this.clip ? (this.clip.info.duration || 0) : 0;
  };

  TimelineComponent.prototype.maxZoom = function () {
    var dur = this.duration();
    if (dur <= 0) return 1.0;
    return Math.min(200.0, Math.max(1.0, dur / 2.0));
  };

  TimelineComponent.prototype.viewSpan = function () {
    var dur = this.duration();
    if (dur <= 0 || this.zoom <= 0) return 0;
    return dur / this.zoom;
  };

  TimelineComponent.prototype._clampViewport = function () {
    var dur = this.duration();
    if (dur <= 0) {
      this.zoom = 1.0;
      this.viewStart = 0;
      return;
    }
    this.zoom = M.clamp(this.zoom, 1.0, this.maxZoom());
    var span = dur / this.zoom;
    var maxStart = Math.max(0, dur - span);
    this.viewStart = M.clamp(this.viewStart, 0, maxStart);
  };

  TimelineComponent.prototype.setZoom = function (z, anchorTime) {
    var dur = this.duration();
    if (dur <= 0) return;
    var oldSpan = this.viewSpan();
    var anchor = anchorTime === undefined || anchorTime === null
      ? this.position
      : M.clamp(anchorTime, 0, dur);
    var ratio = oldSpan > 0 ? (anchor - this.viewStart) / oldSpan : 0.5;
    if (ratio < 0 || ratio > 1) ratio = 0.5;

    this.zoom = M.clamp(z, 1.0, this.maxZoom());
    var newSpan = dur / this.zoom;
    this.viewStart = anchor - ratio * newSpan;
    this._clampViewport();
    this._syncScrollbar();
    if (this.cb.onViewportChanged) {
      this.cb.onViewportChanged(this.zoom, this.viewStart, dur);
    }
    this.draw();
  };

  TimelineComponent.prototype.zoomIn = function (anchorTime) {
    this.setZoom(this.zoom * 1.6, anchorTime);
  };

  TimelineComponent.prototype.zoomOut = function (anchorTime) {
    this.setZoom(this.zoom / 1.6, anchorTime);
  };

  TimelineComponent.prototype.resetZoom = function () {
    this.setZoom(1.0, 0);
  };

  TimelineComponent.prototype.setViewStart = function (start) {
    var dur = this.duration();
    if (dur <= 0) return;
    this.viewStart = start;
    this._clampViewport();
    this._syncScrollbar();
    if (this.cb.onViewportChanged) {
      this.cb.onViewportChanged(this.zoom, this.viewStart, dur);
    }
    this.draw();
  };

  TimelineComponent.prototype.ensureTimeVisible = function (t) {
    var dur = this.duration();
    if (dur <= 0 || this.zoom <= 1.0 + 1e-6) return;
    var span = this.viewSpan();
    var viewEnd = this.viewStart + span;
    if (t < this.viewStart) {
      this.viewStart = t - 0.5 * span;
    } else if (t > viewEnd) {
      this.viewStart = t - 0.15 * span;
    } else {
      return;
    }
    this._clampViewport();
    this._syncScrollbar();
    if (this.cb.onViewportChanged) {
      this.cb.onViewportChanged(this.zoom, this.viewStart, dur);
    }
    this.draw();
  };

  TimelineComponent.prototype.setPosition = function (sec) {
    this.position = this.clip ? M.clamp(sec, 0, this.clip.info.duration) : 0;
    this.draw();
  };

  TimelineComponent.prototype.setSelectedSegment = function (idx) {
    this.selectedSegmentIndex = idx;
    this.draw();
  };

  TimelineComponent.prototype.setSnapEnabled = function (enabled) {
    this.snapEnabled = Boolean(enabled);
  };

  TimelineComponent.prototype.setTextOverlays = function (list) {
    this.textOverlays = Array.isArray(list) ? list : [];
    this.draw();
  };

  TimelineComponent.prototype._syncScrollbar = function () {
    if (!this.scrollbar) return;
    var dur = this.duration();
    var span = this.viewSpan();
    var maxStart = Math.max(0, dur - span);
    if (this.zoom <= 1.001 || maxStart <= 0.001) {
      this.scrollbar.classList.add('is-hidden');
      this.scrollbar.value = 0;
    } else {
      this.scrollbar.classList.remove('is-hidden');
      this.scrollbar.value = Math.round((this.viewStart / maxStart) * 10000);
    }
  };

  TimelineComponent.prototype._trackRect = function () {
    var w = Math.max(60, (this.cssW || 600) - this.LEFT_PAD - this.RIGHT_PAD);
    var h = Math.max(44, (this.cssH || 138) - this.TRACK_TOP - this.TRACK_BOTTOM_PAD);
    return { left: this.LEFT_PAD, top: this.TRACK_TOP, width: w, height: h, right: this.LEFT_PAD + w, bottom: this.TRACK_TOP + h };
  };

  TimelineComponent.prototype._timeToX = function (t) {
    var rect = this._trackRect();
    var span = this.viewSpan();
    if (!this.clip || span <= 0) return rect.left;
    return rect.left + ((t - this.viewStart) / span) * rect.width;
  };

  TimelineComponent.prototype._xToTime = function (x) {
    var rect = this._trackRect();
    var dur = this.duration();
    var span = this.viewSpan();
    if (!this.clip || dur <= 0 || rect.width <= 0 || span <= 0) return 0;
    var frac = M.clamp((x - rect.left) / rect.width, 0, 1);
    return M.clamp(this.viewStart + frac * span, 0, dur);
  };

  TimelineComponent.prototype._snapTime = function (rawT, ignoreBoundaryPlayhead) {
    if (!this.snapEnabled || !this.clip) return rawT;
    var span = this.viewSpan();
    var rect = this._trackRect();
    if (span <= 0 || rect.width <= 0) return rawT;
    var snapSec = (9 / rect.width) * span;
    if (!ignoreBoundaryPlayhead && Math.abs(rawT - this.position) <= snapSec) {
      return this.position;
    }
    var nearestWhole = Math.round(rawT);
    if (Math.abs(rawT - nearestWhole) <= Math.min(snapSec * 0.65, 0.25)) {
      return nearestWhole;
    }
    return rawT;
  };

  TimelineComponent.prototype._eventPos = function (ev) {
    var r = this.canvas.getBoundingClientRect();
    return { x: ev.clientX - r.left, y: ev.clientY - r.top };
  };

  TimelineComponent.prototype._hitTest = function (pos) {
    if (!this.clip || this.clip.info.duration <= 0) return { type: 'none', idx: -1 };
    var rect = this._trackRect();
    if (pos.y >= 0 && pos.y < this.TRACK_TOP - 4) {
      return { type: 'scrub', idx: -1 };
    }
    if (pos.y < this.TRACK_TOP - 8 || pos.y > rect.bottom + 8) {
      return { type: 'none', idx: -1 };
    }

    for (var i = 1; i < this.clip.segments.length; i++) {
      var bx = this._timeToX(this.clip.segments[i].start);
      if (bx >= rect.left - this.HANDLE_HIT_PX && bx <= rect.right + this.HANDLE_HIT_PX &&
          Math.abs(pos.x - bx) <= this.HANDLE_HIT_PX) {
        return { type: 'boundary', idx: i };
      }
    }

    var startX = this._timeToX(0);
    var endX = this._timeToX(this.clip.info.duration);
    if (startX >= rect.left - this.HANDLE_HIT_PX && startX <= rect.right + this.HANDLE_HIT_PX &&
        Math.abs(pos.x - startX) <= this.HANDLE_HIT_PX) {
      return { type: 'trim_left', idx: -1 };
    }
    if (endX >= rect.left - this.HANDLE_HIT_PX && endX <= rect.right + this.HANDLE_HIT_PX &&
        Math.abs(pos.x - endX) <= this.HANDLE_HIT_PX) {
      return { type: 'trim_right', idx: -1 };
    }
    if (pos.x >= rect.left - 4 && pos.x <= rect.right + 4) {
      return { type: 'scrub', idx: -1 };
    }
    return { type: 'none', idx: -1 };
  };

  TimelineComponent.prototype._onPointerDown = function (ev) {
    if (ev.button !== 0 || !this.clip) return;
    var pos = this._eventPos(ev);
    var hit = this._hitTest(pos);
    var clickedT = this._xToTime(pos.x);

    var segIdx = this.clip.segmentIndexAt(clickedT);
    if (segIdx >= 0) {
      this.selectedSegmentIndex = segIdx;
      if (this.cb.onSegmentSelected) this.cb.onSegmentSelected(segIdx);
    }

    if (hit.type === 'boundary') {
      this.dragMode = 'boundary';
      this.dragBoundaryIndex = hit.idx;
      this.dragInitialT = this.clip.segments[hit.idx].start;
      this.dragCurrentT = this.dragInitialT;
      this.activeDragTime = this.dragCurrentT;
      try { this.canvas.setPointerCapture(ev.pointerId); } catch (_) {}
      if (this.cb.onBoundaryDragStarted) this.cb.onBoundaryDragStarted();
    } else if (hit.type === 'trim_left') {
      this.dragMode = 'trim_left';
      this.previewTrimStart = clickedT;
      this.activeDragTime = clickedT;
      try { this.canvas.setPointerCapture(ev.pointerId); } catch (_) {}
    } else if (hit.type === 'trim_right') {
      this.dragMode = 'trim_right';
      this.previewTrimEnd = clickedT;
      this.activeDragTime = clickedT;
      try { this.canvas.setPointerCapture(ev.pointerId); } catch (_) {}
    } else if (hit.type === 'scrub') {
      this.dragMode = 'scrub';
      this.activeDragTime = clickedT;
      try { this.canvas.setPointerCapture(ev.pointerId); } catch (_) {}
      if (this.cb.onScrubbingChanged) this.cb.onScrubbingChanged(true);
      this.setPosition(clickedT);
      if (this.cb.onSeekRequested) this.cb.onSeekRequested(clickedT);
    }
    this.draw();
  };

  TimelineComponent.prototype._onPointerMove = function (ev) {
    var pos = this._eventPos(ev);
    var rawT = this._xToTime(pos.x);
    var rect = this._trackRect();

    if (this.dragMode === 'scrub') {
      this.activeDragTime = rawT;
      this.setPosition(rawT);
      if (this.cb.onSeekRequested) this.cb.onSeekRequested(rawT);
      return;
    }

    if (this.dragMode === 'boundary') {
      var snappedB = this._snapTime(rawT, false);
      this.dragCurrentT = snappedB;
      this.activeDragTime = snappedB;
      if (this.cb.onBoundaryMoved) this.cb.onBoundaryMoved(this.dragBoundaryIndex, snappedB);
      this.draw();
      return;
    }

    if (this.dragMode === 'trim_left') {
      var clampedL = M.clamp(this._snapTime(rawT, false), 0, Math.max(0, this.duration() - M.MIN_SEGMENT_DURATION));
      this.previewTrimStart = clampedL;
      this.activeDragTime = clampedL;
      this.draw();
      return;
    }

    if (this.dragMode === 'trim_right') {
      var clampedR = M.clamp(this._snapTime(rawT, false), M.MIN_SEGMENT_DURATION, this.duration());
      this.previewTrimEnd = clampedR;
      this.activeDragTime = clampedR;
      this.draw();
      return;
    }

    // Hover state
    if (this.clip && pos.x >= rect.left && pos.x <= rect.right && pos.y >= 0 && pos.y <= rect.bottom + 8) {
      this.hoverX = pos.x;
      this.hoverTime = rawT;
    } else {
      this.hoverX = null;
      this.hoverTime = null;
    }

    var hit = this._hitTest(pos);
    this.canvas.style.cursor = (hit.type === 'boundary' || hit.type === 'trim_left' || hit.type === 'trim_right')
      ? 'ew-resize'
      : (hit.type === 'scrub' ? 'pointer' : 'default');
    this.draw();
  };

  TimelineComponent.prototype._onPointerUp = function (ev) {
    var mode = this.dragMode;
    this.dragMode = 'none';
    this.activeDragTime = null;
    try { this.canvas.releasePointerCapture(ev.pointerId); } catch (_) {}

    if (mode === 'scrub') {
      if (this.cb.onScrubbingChanged) this.cb.onScrubbingChanged(false);
    } else if (mode === 'boundary') {
      if (this.cb.onBoundaryMoveCommitted) {
        this.cb.onBoundaryMoveCommitted(this.dragBoundaryIndex, this.dragInitialT, this.dragCurrentT);
      }
      this.dragBoundaryIndex = -1;
    } else if (mode === 'trim_left') {
      var tStart = this.previewTrimStart;
      this.previewTrimStart = null;
      if (tStart !== null && tStart > M.MIN_SEGMENT_DURATION && this.cb.onTrimEdge) {
        this.cb.onTrimEdge('start', tStart);
      }
    } else if (mode === 'trim_right') {
      var tEnd = this.previewTrimEnd;
      this.previewTrimEnd = null;
      if (tEnd !== null && this.clip && (this.clip.info.duration - tEnd) > M.MIN_SEGMENT_DURATION && this.cb.onTrimEdge) {
        this.cb.onTrimEdge('end', tEnd);
      }
    }
    this.draw();
  };

  TimelineComponent.prototype._pickTickStep = function (span, widthPx) {
    if (span <= 0 || widthPx <= 0) return 1.0;
    var maxLabels = Math.max(2, Math.floor(widthPx / 76));
    var raw = span / maxLabels;
    var nice = [0.2, 0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 1800];
    for (var i = 0; i < nice.length; i++) {
      if (nice[i] >= raw) return nice[i];
    }
    return nice[nice.length - 1];
  };

  TimelineComponent.prototype.draw = function () {
    var ctx = this.ctx;
    var w = this.cssW || 600;
    var h = this.cssH || 138;
    var dpr = this.dpr || 1;
    if (!ctx) return;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Book paper canvas background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);

    var rect = this._trackRect();
    ctx.fillStyle = '#FAF6F0';
    ctx.strokeStyle = '#E5DDD0';
    ctx.lineWidth = 1;
    ctx.fillRect(rect.left, rect.top, rect.width, rect.height);
    ctx.strokeRect(rect.left, rect.top, rect.width, rect.height);

    if (!this.clip || this.clip.info.duration <= 0) {
      ctx.fillStyle = '#5A5A5A';
      ctx.font = '600 12px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.emptyLabel || 'Timeline ready', w / 2, rect.top + rect.height / 2);
      ctx.restore();
      return;
    }

    var dur = this.clip.info.duration;
    var span = this.viewSpan();
    var viewStart = this.viewStart;
    var viewEnd = viewStart + span;

    // 1. Time Ruler
    ctx.fillStyle = '#F3ECE0';
    ctx.fillRect(rect.left, 2, rect.width, this.RULER_H - 2);
    ctx.strokeStyle = '#E5DDD0';
    ctx.beginPath();
    ctx.moveTo(rect.left, this.RULER_H);
    ctx.lineTo(rect.right, this.RULER_H);
    ctx.stroke();

    var step = this._pickTickStep(span, rect.width);
    var firstTick = Math.floor(viewStart / step) * step;
    var showTenths = step < 1.0;
    ctx.font = '600 10.5px Consolas, ui-monospace, monospace';
    ctx.textBaseline = 'bottom';

    for (var t = firstTick; t <= viewEnd + 1e-6; t += step) {
      if (t < viewStart - 1e-6) continue;
      var tx = this._timeToX(t);
      if (tx < rect.left - 1 || tx > rect.right + 1) continue;
      ctx.strokeStyle = '#1B2A4A';
      ctx.beginPath();
      ctx.moveTo(tx, this.RULER_H - 5);
      ctx.lineTo(tx, this.RULER_H);
      ctx.stroke();

      ctx.fillStyle = '#5A5A5A';
      ctx.textAlign = tx < rect.left + 26 ? 'left' : (tx > rect.right - 26 ? 'right' : 'center');
      ctx.fillText(M.formatTime(t, showTenths), tx, this.RULER_H - 6);
    }

    // Clip track interior
    ctx.save();
    ctx.beginPath();
    ctx.rect(rect.left, rect.top, rect.width, rect.height);
    ctx.clip();

    // 2. Filmstrip Thumbnail Strip (if generated)
    var thumbs = this.clip.thumbnails;
    if (thumbs && thumbs.length) {
      var thumbH = Math.min(26, Math.round(rect.height * 0.34));
      var thumbY = rect.top + 2;
      for (var ti = 0; ti < thumbs.length; ti++) {
        var th = thumbs[ti];
        if (!th.img || !th.img.complete) continue;
        var nextTime = ti + 1 < thumbs.length ? thumbs[ti + 1].time : dur;
        var x1 = this._timeToX(th.time);
        var x2 = this._timeToX(nextTime);
        if (x2 < rect.left || x1 > rect.right) continue;
        var tileW = Math.max(16, x2 - x1);
        ctx.save();
        ctx.globalAlpha = 0.28;
        ctx.drawImage(th.img, x1, thumbY, tileW, thumbH);
        ctx.restore();
      }
    }

    // 3. Kept & Cut Segments
    for (var si = 0; si < this.clip.segments.length; si++) {
      var seg = this.clip.segments[si];
      if (seg.end < viewStart || seg.start > viewEnd) continue;
      var sx1 = Math.max(rect.left, this._timeToX(seg.start));
      var sx2 = Math.min(rect.right, this._timeToX(seg.end));
      if (sx2 - sx1 < 1) continue;

      if (seg.kept) {
        ctx.fillStyle = si === this.selectedSegmentIndex ? 'rgba(27, 42, 74, 0.14)' : 'rgba(27, 42, 74, 0.06)';
        ctx.fillRect(sx1, rect.top, sx2 - sx1, rect.height);
      } else {
        ctx.fillStyle = si === this.selectedSegmentIndex ? 'rgba(155, 27, 32, 0.22)' : 'rgba(155, 27, 32, 0.13)';
        ctx.fillRect(sx1, rect.top, sx2 - sx1, rect.height);
        // Editorial red diagonal hatch marks cut segments cleanly
        ctx.strokeStyle = 'rgba(155, 27, 32, 0.34)';
        ctx.lineWidth = 1;
        for (var hx = sx1 - rect.height; hx < sx2; hx += 10) {
          ctx.beginPath();
          ctx.moveTo(Math.max(sx1, hx), Math.min(rect.bottom, rect.bottom - Math.max(0, sx1 - hx)));
          var endHx = hx + rect.height;
          ctx.lineTo(Math.min(sx2, endHx), Math.max(rect.top, rect.top + Math.max(0, endHx - sx2)));
          ctx.stroke();
        }
      }

      if (si === this.selectedSegmentIndex) {
        ctx.strokeStyle = seg.kept ? '#1B2A4A' : '#9B1B20';
        ctx.lineWidth = 2;
        ctx.strokeRect(sx1 + 1, rect.top + 1, Math.max(1, sx2 - sx1 - 2), rect.height - 2);
      }
    }

    // 4. Audio Waveform Bars
    var wf = this.clip.waveform;
    if (wf && wf.length) {
      var totalBuckets = wf.length;
      var centerY = rect.top + rect.height * 0.62;
      var maxAmp = rect.height * 0.33;
      var barPx = 2.5;
      var nBars = Math.max(8, Math.floor(rect.width / barPx));
      for (var bi = 0; bi < nBars; bi++) {
        var bxMid = rect.left + (bi + 0.5) * barPx;
        var bt = this._xToTime(bxMid);
        var bIdx = Math.min(totalBuckets - 1, Math.max(0, Math.floor((bt / dur) * totalBuckets)));
        var peak = wf[bIdx] || 0;
        var barH = Math.max(2, peak * maxAmp);
        var segIdxB = this.clip.segmentIndexAt(bt);
        var isKeptB = segIdxB >= 0 ? this.clip.segments[segIdxB].kept : true;
        ctx.fillStyle = isKeptB ? 'rgba(27, 42, 74, 0.62)' : 'rgba(155, 27, 32, 0.32)';
        ctx.fillRect(bxMid - 0.8, centerY - barH, 1.6, barH * 2);
      }
    }

    // 5. Internal Split Dividers + Drag Handles
    for (var di = 1; di < this.clip.segments.length; di++) {
      var dx = this._timeToX(this.clip.segments[di].start);
      if (dx < rect.left - 8 || dx > rect.right + 8) continue;
      ctx.strokeStyle = '#1B2A4A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(dx, rect.top);
      ctx.lineTo(dx, rect.bottom);
      ctx.stroke();

      ctx.fillStyle = '#1B2A4A';
      ctx.fillRect(dx - 4, rect.top + rect.height / 2 - 12, 8, 24);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1;
      ctx.strokeRect(dx - 4, rect.top + rect.height / 2 - 12, 8, 24);
    }

    // 6. Outer Trim Brackets & Drag Previews
    var sX = this._timeToX(0);
    var eX = this._timeToX(dur);
    if (sX >= rect.left - 6 && sX <= rect.right + 6) {
      ctx.fillStyle = '#1B2A4A';
      ctx.fillRect(sX - 2, rect.top, 4, rect.height);
    }
    if (eX >= rect.left - 6 && eX <= rect.right + 6) {
      ctx.fillStyle = '#1B2A4A';
      ctx.fillRect(eX - 2, rect.top, 4, rect.height);
    }

    if (this.previewTrimStart !== null) {
      var ptx = this._timeToX(this.previewTrimStart);
      ctx.fillStyle = 'rgba(155, 27, 32, 0.28)';
      ctx.fillRect(rect.left, rect.top, Math.max(0, ptx - rect.left), rect.height);
      ctx.strokeStyle = '#9B1B20';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ptx, rect.top);
      ctx.lineTo(ptx, rect.bottom);
      ctx.stroke();
    }
    if (this.previewTrimEnd !== null) {
      var pex = this._timeToX(this.previewTrimEnd);
      ctx.fillStyle = 'rgba(155, 27, 32, 0.28)';
      ctx.fillRect(pex, rect.top, Math.max(0, rect.right - pex), rect.height);
      ctx.strokeStyle = '#9B1B20';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pex, rect.top);
      ctx.lineTo(pex, rect.bottom);
      ctx.stroke();
    }

    if (this.textOverlays && this.textOverlays.length) {
      for (var ti = 0; ti < this.textOverlays.length; ti++) {
        var ov = this.textOverlays[ti];
        if (!ov || ov.end <= viewStart || ov.start >= viewEnd) continue;
        var ox0 = M.clamp(this._timeToX(Math.max(0, ov.start)), rect.left, rect.right);
        var ox1 = M.clamp(this._timeToX(Math.min(dur, ov.end)), rect.left, rect.right);
        var ow = ox1 - ox0;
        if (ow >= 2) {
          ctx.fillStyle = 'rgba(27, 42, 74, 0.86)';
          ctx.fillRect(ox0, rect.bottom - 10, ow, 8);
          ctx.fillStyle = '#9B1B20';
          ctx.fillRect(ox0, rect.bottom - 10, Math.min(4, ow), 8);
        }
      }
    }

    ctx.restore();

    // 7. Playhead Needle (crimson #9B1B20)
    var px = this._timeToX(this.position);
    if (px >= rect.left - 2 && px <= rect.right + 2) {
      ctx.strokeStyle = '#9B1B20';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, this.RULER_H - 2);
      ctx.lineTo(px, rect.bottom);
      ctx.stroke();

      ctx.fillStyle = '#9B1B20';
      ctx.beginPath();
      ctx.moveTo(px - 6, this.RULER_H - 9);
      ctx.lineTo(px + 6, this.RULER_H - 9);
      ctx.lineTo(px, this.RULER_H);
      ctx.closePath();
      ctx.fill();
    }

    // 8. Live Hover / Active Drag Time Badge
    var badgeTime = this.activeDragTime !== null ? this.activeDragTime : this.hoverTime;
    var badgeX = this.activeDragTime !== null ? this._timeToX(this.activeDragTime) : this.hoverX;
    if (badgeTime !== null && badgeX !== null && badgeX >= rect.left && badgeX <= rect.right) {
      var bText = M.formatTime(badgeTime, true);
      ctx.font = '700 10.5px Consolas, ui-monospace, monospace';
      var bw = Math.ceil(ctx.measureText(bText).width) + 12;
      var bx = M.clamp(badgeX - bw / 2, rect.left, rect.right - bw);
      ctx.fillStyle = '#1B2A4A';
      ctx.fillRect(bx, 3, bw, 18);
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(bText, bx + bw / 2, 12.5);
    }

    ctx.restore();
  };

  ns.Timeline = TimelineComponent;
})(window.CLVideoEditor = window.CLVideoEditor || {});
