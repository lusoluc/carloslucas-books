(function (ns) {
  'use strict';

  var workCanvas = null;
  var workCtx = null;
  var tempOrigCanvas = null;
  var tempOrigCtx = null;

  function ensureCanvas(c, w, h) {
    if (!c) {
      c = document.createElement('canvas');
    }
    if (c.width !== w) c.width = w;
    if (c.height !== h) c.height = h;
    return c;
  }

  function clampByte(v) {
    return v < 0 ? 0 : (v > 255 ? 255 : v | 0);
  }

  function safeCropValues(settings, srcW, srcH) {
    var top = Math.min(Math.max(0, settings.cropTop | 0), Math.max(0, srcH - 32));
    var bottom = Math.min(Math.max(0, settings.cropBottom | 0), Math.max(0, srcH - top - 32));
    var sides = Math.min(Math.max(0, settings.cropSides | 0), Math.max(0, Math.floor((srcW - 32) / 2)));
    return { top: top, bottom: bottom, sides: sides };
  }

  function computeOutputDimensions(srcW, srcH, settings, maxShortOrHeight) {
    if (srcW <= 0 || srcH <= 0) return { width: 640, height: 360 };
    var c = safeCropValues(settings, srcW, srcH);
    var croppedW = Math.max(32, srcW - 2 * c.sides);
    var croppedH = Math.max(32, srcH - c.top - c.bottom);
    var rot = ((settings.rotation || 0) % 360 + 360) % 360;
    var orientedW = rot === 90 || rot === 270 ? croppedH : croppedW;
    var orientedH = rot === 90 || rot === 270 ? croppedW : croppedH;

    var ratioMap = {
      '16:9': 16 / 9,
      '9:16': 9 / 16,
      '1:1': 1,
      '4:5': 4 / 5
    };
    var outW = orientedW;
    var outH = orientedH;
    var targetRatio = ratioMap[settings.aspectRatio];
    if (targetRatio) {
      var curRatio = orientedW / orientedH;
      if (settings.aspectMode === 'cover') {
        if (curRatio > targetRatio) {
          outW = Math.round(orientedH * targetRatio);
        } else {
          outH = Math.round(orientedW / targetRatio);
        }
      } else {
        if (curRatio > targetRatio) {
          outH = Math.round(orientedW / targetRatio);
        } else {
          outW = Math.round(orientedH * targetRatio);
        }
      }
    }

    if (maxShortOrHeight && maxShortOrHeight > 0) {
      var limit = maxShortOrHeight;
      var minDim = Math.min(outW, outH);
      if (minDim > limit) {
        var scale = limit / minDim;
        outW = Math.round(outW * scale);
        outH = Math.round(outH * scale);
      }
    }

    // H.264 requires even pixel dimensions
    outW = Math.max(64, outW - (outW % 2));
    outH = Math.max(64, outH - (outH % 2));
    return { width: outW, height: outH };
  }

  function applyPixelFilters(ctx, width, height, settings) {
    var needDeinterlace = settings.deinterlace !== 'off';
    var needDenoise = settings.denoise !== 'off';
    var needSharpen = settings.sharpen !== 'off';
    var needColorBal = (
      settings.colorRedCyan !== 0 ||
      settings.colorGreenMagenta !== 0 ||
      settings.colorBlueYellow !== 0
    );
    var needBCS = (
      settings.brightness !== 0 ||
      settings.contrast !== 0 ||
      settings.saturation !== 0
    );

    if (!needDeinterlace && !needDenoise && !needSharpen && !needColorBal && !needBCS) {
      return;
    }

    var img = ctx.getImageData(0, 0, width, height);
    var data = img.data;
    var len = data.length;

    // 1. Deinterlace (vertical field line blend eliminates VHS comb lines)
    if (needDeinterlace && height >= 4) {
      var copy = new Uint8ClampedArray(data);
      var smooth = settings.deinterlace === 'smooth';
      var stride = width * 4;
      for (var y = 1; y < height - 1; y++) {
        if (!smooth && (y % 2 === 0)) continue;
        var row = y * stride;
        var prev = row - stride;
        var next = row + stride;
        for (var x = 0; x < stride; x += 4) {
          data[row + x] = (copy[prev + x] + (copy[row + x] << 1) + copy[next + x]) >> 2;
          data[row + x + 1] = (copy[prev + x + 1] + (copy[row + x + 1] << 1) + copy[next + x + 1]) >> 2;
          data[row + x + 2] = (copy[prev + x + 2] + (copy[row + x + 2] << 1) + copy[next + x + 2]) >> 2;
        }
      }
    }

    // 2. Fast edge-preserving 3x3 Spatial Denoise
    if (needDenoise && width >= 4 && height >= 4) {
      var src = new Uint8ClampedArray(data);
      var strideD = width * 4;
      var thresh = settings.denoise === 'strong' ? 38 : (settings.denoise === 'medium' ? 24 : 14);
      var blend = settings.denoise === 'strong' ? 0.8 : (settings.denoise === 'medium' ? 0.62 : 0.42);
      var offsets = [-strideD - 4, -strideD, -strideD + 4, -4, 4, strideD - 4, strideD, strideD + 4];
      for (var yd = 1; yd < height - 1; yd++) {
        var rowOff = yd * strideD;
        for (var xd = 1; xd < width - 1; xd++) {
          var idx = rowOff + xd * 4;
          var r0 = src[idx], g0 = src[idx + 1], b0 = src[idx + 2];
          var sr = r0, sg = g0, sb = b0, cnt = 1;
          for (var k = 0; k < 8; k++) {
            var ni = idx + offsets[k];
            var nr = src[ni], ng = src[ni + 1], nb = src[ni + 2];
            var diff = Math.abs(nr - r0) + Math.abs(ng - g0) + Math.abs(nb - b0);
            if (diff <= thresh * 3) {
              sr += nr;
              sg += ng;
              sb += nb;
              cnt++;
            }
          }
          if (cnt > 1) {
            var ar = sr / cnt, ag = sg / cnt, ab = sb / cnt;
            data[idx] = clampByte(r0 + (ar - r0) * blend);
            data[idx + 1] = clampByte(g0 + (ag - g0) * blend);
            data[idx + 2] = clampByte(b0 + (ab - b0) * blend);
          }
        }
      }
    }

    // 3. Brightness, Contrast, Saturation & RGB Color Balance in one linear pass
    if (needBCS || needColorBal) {
      var briOffset = (settings.brightness || 0) * 2.1;
      var conFactor = 1 + (settings.contrast || 0) / 85;
      var satFactor = Math.max(0, 1 + (settings.saturation || 0) / 100);
      var rShift = (settings.colorRedCyan || 0) * 0.9;
      var gShift = (settings.colorGreenMagenta || 0) * 0.9;
      var bShift = (settings.colorBlueYellow || 0) * 0.9;

      for (var p = 0; p < len; p += 4) {
        var r = data[p];
        var g = data[p + 1];
        var b = data[p + 2];

        // Contrast around 128 + brightness + color balance
        r = (r - 128) * conFactor + 128 + briOffset + rShift - gShift * 0.25 - bShift * 0.25;
        g = (g - 128) * conFactor + 128 + briOffset + gShift - rShift * 0.25 - bShift * 0.25;
        b = (b - 128) * conFactor + 128 + briOffset + bShift - rShift * 0.25 - gShift * 0.25;

        if (satFactor !== 1) {
          var lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
          r = lum + (r - lum) * satFactor;
          g = lum + (g - lum) * satFactor;
          b = lum + (b - lum) * satFactor;
        }

        data[p] = clampByte(r);
        data[p + 1] = clampByte(g);
        data[p + 2] = clampByte(b);
      }
    }

    // 4. Unsharp Mask (3x3 high-pass detail boost)
    if (needSharpen && width >= 4 && height >= 4) {
      var base = new Uint8ClampedArray(data);
      var strideS = width * 4;
      var amt = settings.sharpen === 'strong' ? 0.85 : (settings.sharpen === 'medium' ? 0.52 : 0.28);
      for (var ys = 1; ys < height - 1; ys++) {
        var ro = ys * strideS;
        for (var xs = 1; xs < width - 1; xs++) {
          var i0 = ro + xs * 4;
          for (var ch = 0; ch < 3; ch++) {
            var center = base[i0 + ch];
            var blur = (
              base[i0 - strideS + ch] +
              base[i0 + strideS + ch] +
              base[i0 - 4 + ch] +
              base[i0 + 4 + ch]
            ) * 0.25;
            data[i0 + ch] = clampByte(center + (center - blur) * amt);
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
  }

  function drawSourceToBuffer(source, srcW, srcH, targetW, targetH, settings, stabShift, padCropPreview) {
    workCanvas = ensureCanvas(workCanvas, targetW, targetH);
    workCtx = workCanvas.getContext('2d', { willReadFrequently: true });
    workCtx.clearRect(0, 0, targetW, targetH);
    workCtx.fillStyle = '#0D1016';
    workCtx.fillRect(0, 0, targetW, targetH);

    var c = safeCropValues(settings, srcW, srcH);
    var sx = c.sides;
    var sy = c.top;
    var sw = Math.max(16, srcW - 2 * c.sides);
    var sh = Math.max(16, srcH - c.top - c.bottom);

    var rot = ((settings.rotation || 0) % 360 + 360) % 360;
    var rotRad = (rot * Math.PI) / 180;
    var orientedW = rot === 90 || rot === 270 ? sh : sw;
    var orientedH = rot === 90 || rot === 270 ? sw : sh;

    var scaleX = targetW / orientedW;
    var scaleY = targetH / orientedH;
    var scale = settings.aspectRatio === 'original'
      ? Math.min(scaleX, scaleY)
      : (settings.aspectMode === 'cover' ? Math.max(scaleX, scaleY) : Math.min(scaleX, scaleY));

    if (padCropPreview && (c.top > 0 || c.bottom > 0 || c.sides > 0)) {
      scale *= Math.min(sw / srcW, sh / srcH);
    }

    workCtx.save();
    workCtx.translate(targetW / 2, targetH / 2);

    if (stabShift && (stabShift.dx || stabShift.dy || stabShift.zoom > 1)) {
      var z = stabShift.zoom || 1;
      workCtx.translate(stabShift.dx * scale, stabShift.dy * scale);
      workCtx.scale(z, z);
    }

    workCtx.rotate(rotRad);
    workCtx.scale(settings.flipH ? -1 : 1, settings.flipV ? -1 : 1);

    var drawW = sw * scale;
    var drawH = sh * scale;
    workCtx.drawImage(source, sx, sy, sw, sh, -drawW / 2, -drawH / 2, drawW, drawH);
    workCtx.restore();

    applyPixelFilters(workCtx, targetW, targetH, settings);
    return workCanvas;
  }

  function renderStageFrame(opts) {
    var source = opts.source;
    var srcW = opts.srcW;
    var srcH = opts.srcH;
    var targetCtx = opts.ctx;
    var viewW = opts.viewW;
    var viewH = opts.viewH;
    var settings = opts.settings;
    var splitActive = Boolean(opts.splitActive);
    var splitRatio = typeof opts.splitRatio === 'number' ? opts.splitRatio : 0.5;
    var origLabel = opts.origLabel || 'Original';
    var enhLabel = opts.enhLabel || 'Enhanced';
    var fadeAlpha = typeof opts.fadeAlpha === 'number' ? opts.fadeAlpha : 1;

    targetCtx.fillStyle = '#11151E';
    targetCtx.fillRect(0, 0, viewW, viewH);

    if (!source || srcW <= 0 || srcH <= 0) return;

    // Limit processing resolution during interactive stage preview for smooth playback
    var outDims = computeOutputDimensions(srcW, srcH, settings, 720);
    var fitScale = Math.min((viewW - 12) / outDims.width, (viewH - 12) / outDims.height);
    var dispW = Math.round(outDims.width * fitScale);
    var dispH = Math.round(outDims.height * fitScale);
    var dx = Math.round((viewW - dispW) / 2);
    var dy = Math.round((viewH - dispH) / 2);

    var processed = drawSourceToBuffer(
      source, srcW, srcH, outDims.width, outDims.height, settings, opts.stabShift || null, false
    );

    if (!splitActive) {
      targetCtx.save();
      targetCtx.globalAlpha = fadeAlpha;
      targetCtx.drawImage(processed, 0, 0, outDims.width, outDims.height, dx, dy, dispW, dispH);
      targetCtx.restore();
      if (opts.overlays && opts.overlays.length) {
        targetCtx.save();
        targetCtx.beginPath();
        targetCtx.rect(dx, dy, dispW, dispH);
        targetCtx.clip();
        targetCtx.translate(dx, dy);
        drawTextOverlays(targetCtx, dispW, dispH, opts.overlays, opts.overlayTimeSec || 0);
        targetCtx.restore();
      }
      return { left: dx, top: dy, width: dispW, height: dispH };
    }

    // Compute un-filtered oriented original for true Before/After split comparison
    var origSettings = ns.Model.defaultEnhancements();
    origSettings.rotation = settings.rotation;
    origSettings.flipH = settings.flipH;
    origSettings.flipV = settings.flipV;
    origSettings.aspectRatio = settings.aspectRatio;
    origSettings.aspectMode = settings.aspectMode;
    var origBuf = drawSourceToBufferRaw(
      source, srcW, srcH, outDims.width, outDims.height, origSettings
    );

    var splitX = dx + splitRatio * dispW;

    targetCtx.save();
    targetCtx.beginPath();
    targetCtx.rect(dx, dy, Math.max(0, splitX - dx), dispH);
    targetCtx.clip();
    targetCtx.drawImage(origBuf, 0, 0, outDims.width, outDims.height, dx, dy, dispW, dispH);
    targetCtx.restore();

    targetCtx.save();
    targetCtx.beginPath();
    targetCtx.rect(splitX, dy, Math.max(0, dx + dispW - splitX), dispH);
    targetCtx.clip();
    targetCtx.drawImage(processed, 0, 0, outDims.width, outDims.height, dx, dy, dispW, dispH);
    if (opts.overlays && opts.overlays.length) {
      targetCtx.translate(dx, dy);
      drawTextOverlays(targetCtx, dispW, dispH, opts.overlays, opts.overlayTimeSec || 0);
    }
    targetCtx.restore();

    // Split line and handle
    targetCtx.save();
    targetCtx.strokeStyle = '#FFFFFF';
    targetCtx.lineWidth = 2;
    targetCtx.beginPath();
    targetCtx.moveTo(splitX, dy);
    targetCtx.lineTo(splitX, dy + dispH);
    targetCtx.stroke();

    var cy = dy + dispH / 2;
    targetCtx.fillStyle = '#9B1B20';
    targetCtx.strokeStyle = '#FFFFFF';
    targetCtx.lineWidth = 2;
    targetCtx.beginPath();
    targetCtx.arc(splitX, cy, 14, 0, Math.PI * 2);
    targetCtx.fill();
    targetCtx.stroke();

    targetCtx.fillStyle = '#FFFFFF';
    targetCtx.font = '700 10px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    targetCtx.textAlign = 'center';
    targetCtx.textBaseline = 'middle';
    targetCtx.fillText('< >', splitX, cy + 0.5);

    drawCornerBadge(targetCtx, dx + 10, dy + 10, origLabel, false);
    drawCornerBadgeRight(targetCtx, dx + dispW - 10, dy + 10, enhLabel, true);
    targetCtx.restore();

    return { left: dx, top: dy, width: dispW, height: dispH };
  }

  function easeOutCubic(p) {
    var inv = 1 - Math.max(0, Math.min(1, p));
    return 1 - inv * inv * inv;
  }

  function wrapLinesForWidth(ctx, rawText, maxW) {
    if (!rawText) return [];
    var paras = String(rawText).split(/\r?\n/);
    var out = [];
    for (var pi = 0; pi < paras.length; pi++) {
      var words = paras[pi].trim().split(/\s+/);
      if (!words.length || (words.length === 1 && words[0] === '')) continue;
      var line = words[0];
      for (var wi = 1; wi < words.length; wi++) {
        var test = line + ' ' + words[wi];
        if (ctx.measureText(test).width <= maxW) {
          line = test;
        } else {
          out.push(line);
          line = words[wi];
        }
      }
      out.push(line);
    }
    return out;
  }

  function drawTextOverlays(ctx, width, height, overlays, timeSec) {
    if (!overlays || !overlays.length || width <= 0 || height <= 0) return;
    var tNow = Number(timeSec) || 0;

    for (var i = 0; i < overlays.length; i++) {
      var ov = overlays[i];
      if (!ov || (!ov.text && !ov.subtext)) continue;
      if (tNow < ov.start || tNow > ov.end) continue;

      var dur = Math.max(0.15, ov.end - ov.start);
      var localT = tNow - ov.start;
      var anim = ov.anim || 'fade';

      var fIn = anim === 'none' ? 0 : Math.min(ov.fadeIn !== undefined ? ov.fadeIn : 0.5, dur * 0.45);
      var fOut = anim === 'none' ? 0 : Math.min(ov.fadeOut !== undefined ? ov.fadeOut : 0.5, dur * 0.45);

      var enterP = fIn > 0.01 ? easeOutCubic(Math.min(1, localT / fIn)) : 1;
      var exitP = fOut > 0.01 ? easeOutCubic(Math.min(1, (dur - localT) / fOut)) : 1;
      var alpha = Math.max(0, Math.min(1, Math.min(enterP, exitP)));
      if (alpha <= 0.01) continue;

      var sizeMult = ov.size === 'xl' ? 0.086 : (ov.size === 'lg' ? 0.068 : (ov.size === 'sm' ? 0.038 : 0.052));
      var titlePx = Math.max(13, Math.round(height * sizeMult));
      var subPx = Math.max(11, Math.round(titlePx * 0.62));
      var maxTextW = Math.max(100, width * 0.8);

      var mainRaw = ov.text || '';
      var subRaw = ov.subtext || '';
      if (anim === 'typewriter') {
        var revDur = Math.max(0.35, Math.min(dur * 0.72, Math.max(0.45, fIn * 2.2)));
        var charFrac = Math.min(1, localT / revDur);
        var totalChars = mainRaw.length + subRaw.length;
        var visibleChars = Math.max(1, Math.round(totalChars * charFrac));
        mainRaw = mainRaw.slice(0, visibleChars);
        var rem = Math.max(0, visibleChars - (ov.text || '').length);
        subRaw = subRaw.slice(0, rem);
      }

      ctx.save();
      ctx.font = '700 ' + titlePx + 'px Georgia, "Times New Roman", serif';
      var titleLines = wrapLinesForWidth(ctx, mainRaw, maxTextW);
      var maxWMeasured = 0;
      for (var tl = 0; tl < titleLines.length; tl++) {
        maxWMeasured = Math.max(maxWMeasured, ctx.measureText(titleLines[tl]).width);
      }

      ctx.font = '600 ' + subPx + 'px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      var subLines = wrapLinesForWidth(ctx, subRaw, maxTextW);
      for (var sl = 0; sl < subLines.length; sl++) {
        maxWMeasured = Math.max(maxWMeasured, ctx.measureText(subLines[sl]).width);
      }

      if (!titleLines.length && !subLines.length) {
        ctx.restore();
        continue;
      }

      var padX = Math.max(12, Math.round(titlePx * 0.75));
      var padY = Math.max(8, Math.round(titlePx * 0.45));
      var lineGap = Math.round(titlePx * 1.24);
      var subGap = Math.round(subPx * 1.3);
      var extraGap = titleLines.length && subLines.length ? Math.round(titlePx * 0.25) : 0;

      var boxW = Math.min(width - 24, maxWMeasured + padX * 2);
      var boxH = padY * 2 + titleLines.length * lineGap + subLines.length * subGap + extraGap;

      var pos = ov.pos || 'bottom';
      var centerAlign = pos !== 'lower_left';
      var boxX = pos === 'lower_left' ? Math.round(width * 0.05) : Math.round((width - boxW) / 2);
      var boxY = pos === 'top'
        ? Math.round(height * 0.08)
        : (pos === 'center'
          ? Math.round((height - boxH) / 2)
          : Math.round(height - boxH - height * 0.085));

      var tx = 0;
      var ty = 0;
      var sc = 1;
      if (anim === 'slide_up') {
        var slideDist = Math.max(18, height * 0.09);
        ty = (1 - enterP) * slideDist - (1 - exitP) * (slideDist * 0.35);
      } else if (anim === 'slide_left') {
        var slideX = Math.max(24, width * 0.14);
        tx = (1 - enterP) * slideX - (1 - exitP) * (slideX * 0.4);
      } else if (anim === 'zoom') {
        sc = (0.82 + 0.18 * enterP) * (0.94 + 0.06 * exitP);
      }

      ctx.globalAlpha = alpha;
      var pivX = boxX + boxW / 2;
      var pivY = boxY + boxH / 2;
      ctx.translate(pivX + tx, pivY + ty);
      if (sc !== 1) ctx.scale(sc, sc);
      ctx.translate(-pivX, -pivY);

      var st = ov.style || 'editorial_card';
      if (st === 'editorial_card') {
        ctx.fillStyle = 'rgba(27, 42, 74, 0.9)';
        roundRect(ctx, boxX, boxY, boxW, boxH, 5);
        ctx.fill();
        ctx.fillStyle = '#9B1B20';
        ctx.fillRect(boxX, boxY, Math.max(4, Math.round(titlePx * 0.2)), boxH);
      } else if (st === 'lower_third') {
        ctx.fillStyle = 'rgba(14, 18, 28, 0.86)';
        ctx.fillRect(boxX, boxY, boxW, boxH);
        ctx.fillStyle = '#9B1B20';
        ctx.fillRect(boxX, boxY, boxW, Math.max(3, Math.round(titlePx * 0.12)));
      } else if (st === 'highlight_pill') {
        ctx.fillStyle = 'rgba(250, 246, 240, 0.95)';
        ctx.strokeStyle = '#1B2A4A';
        ctx.lineWidth = 2;
        roundRect(ctx, boxX, boxY, boxW, boxH, 5);
        ctx.fill();
        ctx.stroke();
      }

      var textCol = st === 'highlight_pill'
        ? '#1B2A4A'
        : (ov.color || '#FFFFFF');
      var subCol = st === 'highlight_pill'
        ? '#9B1B20'
        : 'rgba(250, 246, 240, 0.92)';

      if (st === 'cinema_clean') {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.82)';
        ctx.shadowBlur = Math.max(4, Math.round(titlePx * 0.3));
        ctx.shadowOffsetY = 2;
      }

      ctx.textAlign = centerAlign ? 'center' : 'left';
      ctx.textBaseline = 'middle';
      var textX = centerAlign ? (boxX + boxW / 2) : (boxX + padX);
      var curY = boxY + padY + lineGap * 0.5;

      ctx.fillStyle = textCol;
      ctx.font = '700 ' + titlePx + 'px Georgia, "Times New Roman", serif';
      for (var k = 0; k < titleLines.length; k++) {
        ctx.fillText(titleLines[k], textX, curY);
        curY += lineGap;
      }

      if (subLines.length) {
        curY = boxY + padY + titleLines.length * lineGap + extraGap + subGap * 0.5;
        ctx.fillStyle = subCol;
        ctx.font = '600 ' + subPx + 'px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        for (var m = 0; m < subLines.length; m++) {
          ctx.fillText(subLines[m], textX, curY);
          curY += subGap;
        }
      }

      ctx.restore();
    }
  }

  function drawSourceToBufferRaw(source, srcW, srcH, targetW, targetH, origSettings) {
    tempOrigCanvas = ensureCanvas(tempOrigCanvas, targetW, targetH);
    tempOrigCtx = tempOrigCanvas.getContext('2d');
    tempOrigCtx.fillStyle = '#0D1016';
    tempOrigCtx.fillRect(0, 0, targetW, targetH);

    var rot = ((origSettings.rotation || 0) % 360 + 360) % 360;
    var orientedW = rot === 90 || rot === 270 ? srcH : srcW;
    var orientedH = rot === 90 || rot === 270 ? srcW : srcH;
    var sx = targetW / orientedW;
    var sy = targetH / orientedH;
    var sc = origSettings.aspectRatio === 'original'
      ? Math.min(sx, sy)
      : (origSettings.aspectMode === 'cover' ? Math.max(sx, sy) : Math.min(sx, sy));

    tempOrigCtx.save();
    tempOrigCtx.translate(targetW / 2, targetH / 2);
    tempOrigCtx.rotate((rot * Math.PI) / 180);
    tempOrigCtx.scale(origSettings.flipH ? -1 : 1, origSettings.flipV ? -1 : 1);
    tempOrigCtx.drawImage(source, -(srcW * sc) / 2, -(srcH * sc) / 2, srcW * sc, srcH * sc);
    tempOrigCtx.restore();
    return tempOrigCanvas;
  }

  function drawCornerBadge(ctx, x, y, label, accent) {
    ctx.font = '700 11px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    var w = Math.ceil(ctx.measureText(label).width) + 18;
    ctx.fillStyle = accent ? 'rgba(155, 27, 32, 0.9)' : 'rgba(27, 42, 74, 0.88)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 1;
    roundRect(ctx, x, y, w, 24, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + 12.5);
  }

  function drawCornerBadgeRight(ctx, rightX, y, label, accent) {
    ctx.font = '700 11px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    var w = Math.ceil(ctx.measureText(label).width) + 18;
    drawCornerBadge(ctx, rightX - w, y, label, accent);
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // 2-Pass Pure-JS Translational Block-Matching Stabilizer
  async function analyzeStabilizationMotion(seekableVideo, startTime, endTime, fps, strength, onProgress, cancelCheck) {
    var totalFrames = Math.max(2, Math.floor((endTime - startTime) * fps));
    var w = 96;
    var h = 54;
    var probeCanvas = document.createElement('canvas');
    probeCanvas.width = w;
    probeCanvas.height = h;
    var probeCtx = probeCanvas.getContext('2d', { willReadFrequently: true });

    var prevGray = null;
    var cumX = [0];
    var cumY = [0];
    var maxShift = 7;

    for (var i = 0; i < totalFrames; i++) {
      if (cancelCheck && cancelCheck()) return null;
      var t = Math.min(endTime - 0.002, startTime + i / fps);
      await seekVideoTo(seekableVideo, t);
      probeCtx.drawImage(seekableVideo, 0, 0, w, h);
      var rgba = probeCtx.getImageData(0, 0, w, h).data;
      var gray = new Uint8Array(w * h);
      for (var p = 0, q = 0; p < rgba.length; p += 4, q++) {
        gray[q] = (rgba[p] * 3 + rgba[p + 1] * 6 + rgba[p + 2]) / 10 | 0;
      }

      if (prevGray) {
        var bestDx = 0, bestDy = 0, bestSad = 1e12;
        var margin = maxShift + 4;
        for (var dy = -maxShift; dy <= maxShift; dy += 2) {
          for (var dx = -maxShift; dx <= maxShift; dx += 2) {
            var sad = 0;
            for (var py = margin; py < h - margin; py += 3) {
              var row1 = py * w;
              var row2 = (py + dy) * w;
              for (var px = margin; px < w - margin; px += 3) {
                sad += Math.abs(prevGray[row1 + px] - gray[row2 + px + dx]);
              }
            }
            if (sad < bestSad) {
              bestSad = sad;
              bestDx = dx;
              bestDy = dy;
            }
          }
        }
        cumX.push(cumX[cumX.length - 1] + bestDx);
        cumY.push(cumY[cumY.length - 1] + bestDy);
      }
      prevGray = gray;
      if (onProgress && i % 4 === 0) onProgress((i + 1) / totalFrames);
    }

    var radius = strength === 'strong' ? 18 : (strength === 'medium' ? 11 : 6);
    var scaleBackX = (seekableVideo.videoWidth || 640) / w;
    var scaleBackY = (seekableVideo.videoHeight || 360) / h;
    var zoom = strength === 'strong' ? 1.11 : (strength === 'medium' ? 1.07 : 1.04);
    var shifts = [];

    for (var k = 0; k < cumX.length; k++) {
      var sumX = 0, sumY = 0, cnt = 0;
      var lo = Math.max(0, k - radius);
      var hi = Math.min(cumX.length - 1, k + radius);
      for (var m = lo; m <= hi; m++) {
        sumX += cumX[m];
        sumY += cumY[m];
        cnt++;
      }
      var corrX = ((sumX / cnt) - cumX[k]) * scaleBackX;
      var corrY = ((sumY / cnt) - cumY[k]) * scaleBackY;
      var clampPx = (seekableVideo.videoWidth || 640) * ((zoom - 1) * 0.45);
      shifts.push({
        dx: ns.Model.clamp(corrX, -clampPx, clampPx),
        dy: ns.Model.clamp(corrY, -clampPx, clampPx),
        zoom: zoom
      });
    }
    return shifts;
  }

  function seekVideoTo(videoEl, sec) {
    return new Promise(function (resolve) {
      var target = Math.max(0, Math.min((videoEl.duration || sec), sec));
      if (Math.abs((videoEl.currentTime || 0) - target) < 0.008 && videoEl.readyState >= 2) {
        resolve();
        return;
      }
      var settled = false;
      var timer = setTimeout(function () {
        if (!settled) {
          settled = true;
          videoEl.removeEventListener('seeked', onSeeked);
          resolve();
        }
      }, 1500);
      function onSeeked() {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          videoEl.removeEventListener('seeked', onSeeked);
          resolve();
        }
      }
      videoEl.addEventListener('seeked', onSeeked, { once: true });
      videoEl.currentTime = target;
    });
  }

  // Live Web Audio DSP Graph for real-time audio cleanup during playback
  function LiveAudioChain(videoEl) {
    this.videoEl = videoEl;
    this.ctx = null;
    this.source = null;
    this.hp = null;
    this.lp = null;
    this.presence = null;
    this.comp = null;
    this.gain = null;
    this.bound = false;
  }

  LiveAudioChain.prototype.ensureConnected = function () {
    if (this.bound) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(function () {});
      }
      return true;
    }
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    try {
      this.ctx = new AudioCtx();
      this.source = this.ctx.createMediaElementSource(this.videoEl);
      this.hp = this.ctx.createBiquadFilter();
      this.hp.type = 'highpass';
      this.hp.frequency.value = 10;

      this.lp = this.ctx.createBiquadFilter();
      this.lp.type = 'lowpass';
      this.lp.frequency.value = 20000;

      this.presence = this.ctx.createBiquadFilter();
      this.presence.type = 'peaking';
      this.presence.frequency.value = 2800;
      this.presence.Q.value = 1.1;
      this.presence.gain.value = 0;

      this.comp = this.ctx.createDynamicsCompressor();
      this.comp.threshold.value = 0;
      this.comp.ratio.value = 1;

      this.gain = this.ctx.createGain();
      this.gain.gain.value = 1;

      this.source.connect(this.hp);
      this.hp.connect(this.lp);
      this.lp.connect(this.presence);
      this.presence.connect(this.comp);
      this.comp.connect(this.gain);
      this.gain.connect(this.ctx.destination);
      this.bound = true;
      return true;
    } catch (_) {
      return false;
    }
  };

  LiveAudioChain.prototype.update = function (settings, playerVolume01, playerMuted) {
    if (!this.bound || !this.ctx) return;
    var now = this.ctx.currentTime;
    var hpFreq = settings.audioDenoise === 'strong' ? 95 : (settings.audioDenoise === 'light' ? 75 : 10);
    var lpFreq = settings.audioDenoise === 'strong' ? 9500 : (settings.audioDenoise === 'light' ? 14000 : 20000);
    var presDb = settings.audioDenoise === 'strong' ? 3.5 : (settings.audioDenoise === 'light' ? 2.0 : 0);

    this.hp.frequency.setValueAtTime(hpFreq, now);
    this.lp.frequency.setValueAtTime(lpFreq, now);
    this.presence.gain.setValueAtTime(presDb, now);

    if (settings.audioNormalize) {
      this.comp.threshold.setValueAtTime(-20, now);
      this.comp.knee.setValueAtTime(16, now);
      this.comp.ratio.setValueAtTime(4, now);
      this.comp.attack.setValueAtTime(0.005, now);
      this.comp.release.setValueAtTime(0.18, now);
    } else {
      this.comp.threshold.setValueAtTime(0, now);
      this.comp.ratio.setValueAtTime(1, now);
    }

    var effectiveMute = playerMuted || settings.audioMute;
    var dbFactor = Math.pow(10, (settings.audioGain || 0) / 20);
    var normMakeup = settings.audioNormalize ? 1.35 : 1.0;
    var g = effectiveMute ? 0 : Math.min(3.5, (playerVolume01 || 1) * dbFactor * normMakeup);
    this.gain.gain.setValueAtTime(g, now);
  };

  // Offline Audio Rendering across stitched clips & segments + optional extra soundtrack track
  async function renderMasterAudioBuffer(planSegments, settings, transitionOpts, sampleRate, extraAudioOpts) {
    var sr = sampleRate || 48000;
    var totalOutDur = 0;
    for (var i = 0; i < planSegments.length; i++) {
      totalOutDur = Math.max(totalOutDur, planSegments[i].outEnd);
    }
    var totalFrames = Math.max(1, Math.ceil(totalOutDur * sr));

    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    var OfflineCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!AudioCtx || !OfflineCtx) return null;

    var helperCtx = new OfflineCtx(2, 1024, sr);
    var decodedByClipId = {};
    var anyAudio = false;

    var extraCfg = extraAudioOpts && extraAudioOpts.file && extraAudioOpts.mode !== 'video' ? extraAudioOpts : null;
    var mixMode = extraCfg ? extraCfg.mode : 'video';

    if (mixMode !== 'extra') {
      for (var j = 0; j < planSegments.length; j++) {
        var seg = planSegments[j];
        if (decodedByClipId[seg.clip.id] !== undefined) {
          if (decodedByClipId[seg.clip.id]) anyAudio = true;
          continue;
        }
        if (!seg.clip.info.hasAudio || !seg.clip.file) {
          decodedByClipId[seg.clip.id] = null;
          continue;
        }
        try {
          var ab = await seg.clip.file.arrayBuffer();
          var buf = await helperCtx.decodeAudioData(ab);
          decodedByClipId[seg.clip.id] = buf;
          anyAudio = true;
        } catch (_) {
          decodedByClipId[seg.clip.id] = null;
        }
      }
    }

    var extraBuf = null;
    if (extraCfg && extraCfg.file) {
      try {
        var extraAb = await extraCfg.file.arrayBuffer();
        extraBuf = await helperCtx.decodeAudioData(extraAb);
      } catch (_) {
        extraBuf = null;
      }
    }

    var includeVideo = (mixMode !== 'extra') && anyAudio;
    var includeExtra = Boolean(extraBuf) && (mixMode === 'extra' || mixMode === 'mix');

    if ((!includeVideo && !includeExtra) || settings.audioMute) {
      var emptyCtx = new OfflineCtx(2, totalFrames, sr);
      return emptyCtx.startRendering();
    }

    var offline = new OfflineCtx(2, totalFrames, sr);
    var masterGain = offline.createGain();
    var dbFactor = Math.pow(10, (settings.audioGain || 0) / 20);
    masterGain.gain.value = Math.min(3.5, dbFactor);
    masterGain.connect(offline.destination);

    if (includeVideo) {
      var hp = offline.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = settings.audioDenoise === 'strong' ? 95 : (settings.audioDenoise === 'light' ? 75 : 10);

      var lp = offline.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = settings.audioDenoise === 'strong' ? 9500 : (settings.audioDenoise === 'light' ? 14000 : 20000);

      var pres = offline.createBiquadFilter();
      pres.type = 'peaking';
      pres.frequency.value = 2800;
      pres.Q.value = 1.1;
      pres.gain.value = settings.audioDenoise === 'strong' ? 3.5 : (settings.audioDenoise === 'light' ? 2.0 : 0);

      var comp = offline.createDynamicsCompressor();
      if (settings.audioNormalize) {
        comp.threshold.value = -20;
        comp.knee.value = 16;
        comp.ratio.value = 4;
        comp.attack.value = 0.005;
        comp.release.value = 0.18;
      } else {
        comp.threshold.value = 0;
        comp.ratio.value = 1;
      }

      var videoMixGain = offline.createGain();
      var vVol = extraAudioOpts && extraAudioOpts.videoVolume !== undefined
        ? ns.Model.clamp(extraAudioOpts.videoVolume, 0, 1.5)
        : 1.0;
      videoMixGain.gain.value = vVol;

      hp.connect(lp);
      lp.connect(pres);
      pres.connect(comp);
      comp.connect(videoMixGain);
      videoMixGain.connect(masterGain);

      for (var sIdx = 0; sIdx < planSegments.length; sIdx++) {
        var item = planSegments[sIdx];
        var srcBuf = decodedByClipId[item.clip.id];
        if (!srcBuf) continue;

        var srcNode = offline.createBufferSource();
        srcNode.buffer = srcBuf;
        var segGain = offline.createGain();
        var sliceDur = Math.max(0.01, item.srcEnd - item.srcStart);

        segGain.gain.setValueAtTime(0, item.outStart);
        segGain.gain.linearRampToValueAtTime(1, item.outStart + Math.min(0.015, sliceDur * 0.2));

        if (item.fadeIn > 0) {
          segGain.gain.setValueAtTime(0, item.outStart);
          segGain.gain.linearRampToValueAtTime(1, item.outStart + Math.min(item.fadeIn, sliceDur * 0.45));
        }
        if (item.fadeOut > 0) {
          var fadeStart = Math.max(item.outStart, item.outEnd - Math.min(item.fadeOut, sliceDur * 0.45));
          segGain.gain.setValueAtTime(1, fadeStart);
          segGain.gain.linearRampToValueAtTime(0, item.outEnd);
        } else {
          var microEnd = Math.max(item.outStart, item.outEnd - Math.min(0.015, sliceDur * 0.2));
          segGain.gain.setValueAtTime(1, microEnd);
          segGain.gain.linearRampToValueAtTime(0, item.outEnd);
        }

        srcNode.connect(segGain);
        segGain.connect(hp);
        srcNode.start(item.outStart, item.srcStart, sliceDur);
      }
    }

    if (includeExtra) {
      var outTimeBase = Number(extraCfg.timeBaseOffset) || 0;
      var startOffset = Number(extraCfg.startOffset) || 0;
      var relStart = startOffset - outTimeBase;
      var extDur = Math.max(0.05, extraBuf.duration || 0);
      var extVol = ns.Model.clamp(extraCfg.extraVolume !== undefined ? extraCfg.extraVolume : 0.85, 0, 1.5);
      var fadeInDur = Math.max(0, Number(extraCfg.fadeIn) || 0);
      var fadeOutDur = Math.max(0, Number(extraCfg.fadeOut) || 0);
      var playWhen = Math.max(0, relStart);
      var playEnd = 0;

      if (extraCfg.loop && playWhen < totalOutDur) {
        var extraSrcLoop = offline.createBufferSource();
        extraSrcLoop.buffer = extraBuf;
        extraSrcLoop.loop = true;
        extraSrcLoop.loopStart = 0;
        extraSrcLoop.loopEnd = extDur;
        var fileOffsetLoop = relStart < 0 ? ((-relStart) % extDur) : 0;
        playEnd = totalOutDur;

        var extGainLoop = offline.createGain();
        var loopDur = Math.max(0.02, playEnd - playWhen);
        var fInL = Math.min(fadeInDur, loopDur * 0.4);
        var fOutL = Math.min(fadeOutDur, loopDur * 0.4);
        extGainLoop.gain.setValueAtTime(fInL > 0 ? 0 : extVol, playWhen);
        if (fInL > 0) extGainLoop.gain.linearRampToValueAtTime(extVol, playWhen + fInL);
        if (fOutL > 0 && playEnd - fOutL >= playWhen + fInL) {
          extGainLoop.gain.setValueAtTime(extVol, playEnd - fOutL);
          extGainLoop.gain.linearRampToValueAtTime(0, playEnd);
        }
        extraSrcLoop.connect(extGainLoop);
        extGainLoop.connect(masterGain);
        extraSrcLoop.start(playWhen, fileOffsetLoop);
        extraSrcLoop.stop(playEnd);
      } else if (!extraCfg.loop && playWhen < totalOutDur) {
        var skipIn = relStart < 0 ? -relStart : 0;
        if (skipIn < extDur) {
          var avail = Math.min(extDur - skipIn, totalOutDur - playWhen);
          if (avail > 0.02) {
            var extraSrcOnce = offline.createBufferSource();
            extraSrcOnce.buffer = extraBuf;
            playEnd = playWhen + avail;

            var extGainOnce = offline.createGain();
            var fInO = Math.min(fadeInDur, avail * 0.4);
            var fOutO = Math.min(fadeOutDur, avail * 0.4);
            extGainOnce.gain.setValueAtTime(fInO > 0 ? 0 : extVol, playWhen);
            if (fInO > 0) extGainOnce.gain.linearRampToValueAtTime(extVol, playWhen + fInO);
            if (fOutO > 0 && playEnd - fOutO >= playWhen + fInO) {
              extGainOnce.gain.setValueAtTime(extVol, playEnd - fOutO);
              extGainOnce.gain.linearRampToValueAtTime(0, playEnd);
            }
            extraSrcOnce.connect(extGainOnce);
            extGainOnce.connect(masterGain);
            extraSrcOnce.start(playWhen, skipIn, avail);
          }
        }
      }
    }

    var rendered = await offline.startRendering();

    if (settings.audioNormalize) {
      normalizeAudioBufferInPlace(rendered);
    }
    return rendered;
  }

  function normalizeAudioBufferInPlace(audioBuffer) {
    var chCount = audioBuffer.numberOfChannels;
    var len = audioBuffer.length;
    var sumSq = 0;
    var maxPeak = 0;
    for (var ch = 0; ch < chCount; ch++) {
      var arr = audioBuffer.getChannelData(ch);
      for (var i = 0; i < len; i++) {
        var v = arr[i];
        var av = Math.abs(v);
        if (av > maxPeak) maxPeak = av;
        sumSq += v * v;
      }
    }
    var rms = Math.sqrt(sumSq / Math.max(1, len * chCount));
    if (rms <= 1e-5 || maxPeak <= 1e-5) return;
    // Target ~ -16 LUFS equivalent RMS (~0.16) without exceeding -1 dBTP (~0.89)
    var targetGain = Math.min(0.16 / rms, 0.89 / maxPeak, 3.0);
    if (targetGain > 0.95 && targetGain < 1.05) return;
    for (var ch2 = 0; ch2 < chCount; ch2++) {
      var d = audioBuffer.getChannelData(ch2);
      for (var k = 0; k < len; k++) {
        d[k] = Math.max(-0.98, Math.min(0.98, d[k] * targetGain));
      }
    }
  }

  ns.Filters = {
    safeCropValues: safeCropValues,
    computeOutputDimensions: computeOutputDimensions,
    drawSourceToBuffer: drawSourceToBuffer,
    drawTextOverlays: drawTextOverlays,
    renderStageFrame: renderStageFrame,
    analyzeStabilizationMotion: analyzeStabilizationMotion,
    seekVideoTo: seekVideoTo,
    LiveAudioChain: LiveAudioChain,
    renderMasterAudioBuffer: renderMasterAudioBuffer
  };
})(window.CLVideoEditor = window.CLVideoEditor || {});
