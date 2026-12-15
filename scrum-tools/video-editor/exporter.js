(function (ns) {
  'use strict';

  var M = ns.Model;
  var F = ns.Filters;

  function LosslessIncompatibleError(messageKey, fallbackText) {
    this.name = 'LosslessIncompatibleError';
    this.messageKey = messageKey;
    this.message = fallbackText || messageKey;
  }
  LosslessIncompatibleError.prototype = Object.create(Error.prototype);

  function ExportCancelledError(msg) {
    this.name = 'ExportCancelledError';
    this.message = msg || 'Export cancelled';
  }
  ExportCancelledError.prototype = Object.create(Error.prototype);

  function buildMp4MuxerVideoCodec(codecStr) {
    if (!codecStr) return null;
    var lc = codecStr.toLowerCase();
    if (lc.indexOf('avc') === 0 || lc.indexOf('h264') === 0) return 'avc';
    if (lc.indexOf('hev') === 0 || lc.indexOf('hvc') === 0) return 'hevc';
    if (lc.indexOf('av01') === 0) return 'av1';
    if (lc.indexOf('vp09') === 0) return 'vp9';
    return null;
  }

  function buildMp4MuxerAudioCodec(codecStr) {
    if (!codecStr) return null;
    var lc = codecStr.toLowerCase();
    if (lc.indexOf('mp4a') === 0) return 'aac';
    if (lc.indexOf('opus') === 0) return 'opus';
    return null;
  }

  async function inspectMp4Metadata(file) {
    if (!file || !window.MP4Box) return null;
    // Read first up to 16 MB or full file if <= 80 MB to parse moov quickly
    var isMp4Name = /\.(mp4|mov|m4v)$/i.test(file.name || '') || /mp4|quicktime/i.test(file.type || '');
    if (!isMp4Name) return null;

    var limitBytes = Math.min(file.size, 64 * 1024 * 1024);
    try {
      var ab = await file.slice(0, limitBytes).arrayBuffer();
      var parsed = await parseMp4BufferInfo(ab);
      if (!parsed && file.size > limitBytes && file.size <= 160 * 1024 * 1024) {
        // moov atom might sit at the end of a larger MP4
        var fullAb = await file.arrayBuffer();
        parsed = await parseMp4BufferInfo(fullAb);
      }
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function parseMp4BufferInfo(arrayBuffer) {
    return new Promise(function (resolve) {
      if (!window.MP4Box) { resolve(null); return; }
      var mp4 = window.MP4Box.createFile();
      var done = false;
      var timer = setTimeout(function () {
        if (!done) { done = true; resolve(null); }
      }, 1500);
      mp4.onError = function () {
        if (!done) { done = true; clearTimeout(timer); resolve(null); }
      };
      mp4.onReady = function (info) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        var vt = info.videoTracks && info.videoTracks[0];
        var at = info.audioTracks && info.audioTracks[0];
        var fps = 30;
        if (vt && vt.nb_samples && vt.duration && vt.timescale) {
          var durSec = vt.duration / vt.timescale;
          if (durSec > 0) {
            var calc = vt.nb_samples / durSec;
            if (calc >= 1 && calc <= 240) fps = Math.round(calc * 100) / 100;
          }
        }
        resolve({
          isMp4Container: true,
          fps: fps,
          videoCodec: vt ? (vt.codec || '') : '',
          audioCodec: at ? (at.codec || '') : '',
          hasAudio: Boolean(at),
          audioChannels: at && at.audio ? (at.audio.channel_count || 2) : 2,
          audioSampleRate: at && at.audio ? (at.audio.sample_rate || 48000) : 48000,
          width: vt && vt.video ? (vt.video.width || 0) : 0,
          height: vt && vt.video ? (vt.video.height || 0) : 0
        });
      };
      try {
        arrayBuffer.fileStart = 0;
        mp4.appendBuffer(arrayBuffer);
        mp4.flush();
      } catch (_) {
        if (!done) { done = true; clearTimeout(timer); resolve(null); }
      }
    });
  }

  async function probeVideoFile(file, existingObjectUrl) {
    var objUrl = existingObjectUrl || URL.createObjectURL(file);
    var v = document.createElement('video');
    v.muted = true;
    v.playsInline = true;
    v.preload = 'metadata';

    var meta = await new Promise(function (resolve, reject) {
      var settled = false;
      var timer = setTimeout(function () {
        if (!settled) { settled = true; reject(new Error('Timeout loading video metadata')); }
      }, 12000);
      v.onloadedmetadata = function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (!isFinite(v.duration) || v.duration <= 0 || v.videoWidth <= 0) {
          reject(new Error('Invalid video stream or unsupported codec'));
          return;
        }
        resolve({
          duration: v.duration,
          width: v.videoWidth,
          height: v.videoHeight
        });
      };
      v.onerror = function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(new Error('Browser cannot decode this video file'));
      };
      v.src = objUrl;
    });

    var mp4Meta = await inspectMp4Metadata(file);
    return {
      objectUrl: objUrl,
      info: {
        duration: meta.duration,
        width: meta.width,
        height: meta.height,
        fps: mp4Meta && mp4Meta.fps ? mp4Meta.fps : 30,
        hasAudio: mp4Meta ? mp4Meta.hasAudio : true,
        videoCodec: mp4Meta && mp4Meta.videoCodec ? mp4Meta.videoCodec : (file.type || 'video'),
        audioCodec: mp4Meta && mp4Meta.audioCodec ? mp4Meta.audioCodec : '',
        audioChannels: mp4Meta ? mp4Meta.audioChannels : 2,
        audioSampleRate: mp4Meta ? mp4Meta.audioSampleRate : 48000,
        isMp4Container: Boolean(mp4Meta && mp4Meta.isMp4Container)
      }
    };
  }

  async function probeAudioFile(file) {
    var objUrl = URL.createObjectURL(file);
    var a = document.createElement('audio');
    a.preload = 'metadata';

    var metaDur = await new Promise(function (resolve, reject) {
      var settled = false;
      var timer = setTimeout(function () {
        if (!settled) { settled = true; reject(new Error('Timeout loading audio metadata')); }
      }, 10000);
      a.onloadedmetadata = function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(isFinite(a.duration) && a.duration > 0 ? a.duration : 0);
      };
      a.onerror = function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(new Error('Browser cannot decode this audio file'));
      };
      a.src = objUrl;
    });

    var dur = metaDur;
    if (!dur) {
      var OfflineCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      if (OfflineCtx) {
        try {
          var ctx = new OfflineCtx(1, 1024, 44100);
          var buf = await ctx.decodeAudioData(await file.arrayBuffer());
          dur = buf.duration || 0;
        } catch (_) {}
      }
    }
    if (!dur || dur <= 0) {
      try { URL.revokeObjectURL(objUrl); } catch (_) {}
      throw new Error('Could not read audio duration');
    }

    return {
      objectUrl: objUrl,
      duration: dur,
      name: file.name || 'audio-track.wav',
      sizeBytes: file.size || 0
    };
  }

  async function extractWaveform(clip, onWaveform, cancelCheck) {
    if (!clip.file || clip.sizeBytes > 240 * 1024 * 1024 || !clip.info.hasAudio) {
      return;
    }
    var OfflineCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OfflineCtx) return;
    try {
      var ab = await clip.file.arrayBuffer();
      if (cancelCheck && cancelCheck()) return;
      var ctx = new OfflineCtx(1, 1024, 44100);
      var audioBuf = await ctx.decodeAudioData(ab);
      if (cancelCheck && cancelCheck()) return;

      var ch0 = audioBuf.getChannelData(0);
      var numBuckets = 600;
      var step = Math.max(1, Math.floor(ch0.length / numBuckets));
      var peaks = new Array(numBuckets);
      var maxPeak = 0.001;
      for (var b = 0; b < numBuckets; b++) {
        var s = b * step;
        var e = Math.min(ch0.length, s + step);
        var p = 0;
        // Stride inside bucket for crisp speed on hour-long files
        var innerStep = Math.max(1, Math.floor((e - s) / 32));
        for (var i = s; i < e; i += innerStep) {
          var v = Math.abs(ch0[i]);
          if (v > p) p = v;
        }
        peaks[b] = p;
        if (p > maxPeak) maxPeak = p;
      }
      for (var k = 0; k < numBuckets; k++) {
        peaks[k] = peaks[k] / maxPeak;
      }
      clip.waveform = peaks;
      if (onWaveform) onWaveform(clip.id, peaks);
    } catch (_) {
      // Video might lack audio track or use un-decodable audio codec; ignore cleanly
    }
  }

  async function extractThumbnails(clip, onThumbs, cancelCheck) {
    if (!clip.objectUrl || clip.info.duration <= 0) return;
    var v = document.createElement('video');
    v.muted = true;
    v.playsInline = true;
    v.preload = 'auto';
    v.src = clip.objectUrl;

    await new Promise(function (resolve) {
      var settled = false;
      var t = setTimeout(function () { if (!settled) { settled = true; resolve(); } }, 6000);
      v.onloadeddata = function () { if (!settled) { settled = true; clearTimeout(t); resolve(); } };
      v.onerror = function () { if (!settled) { settled = true; clearTimeout(t); resolve(); } };
    });

    if (!v.videoWidth || (cancelCheck && cancelCheck())) {
      v.removeAttribute('src');
      v.load();
      return;
    }

    var count = Math.min(12, Math.max(4, Math.ceil(clip.info.duration / 2.5)));
    var tw = 96;
    var th = Math.max(36, Math.round(tw * (v.videoHeight / v.videoWidth)));
    var c = document.createElement('canvas');
    c.width = tw;
    c.height = th;
    var ctx = c.getContext('2d');
    var list = [];

    for (var i = 0; i < count; i++) {
      if (cancelCheck && cancelCheck()) break;
      var ts = (i + 0.35) * (clip.info.duration / count);
      await F.seekVideoTo(v, ts);
      ctx.drawImage(v, 0, 0, tw, th);
      var dataUrl = c.toDataURL('image/jpeg', 0.58);
      var img = new Image();
      img.src = dataUrl;
      list.push({ time: ts, dataUrl: dataUrl, img: img });
    }
    v.removeAttribute('src');
    v.load();

    if (!(cancelCheck && cancelCheck()) && list.length) {
      clip.thumbnails = list;
      if (onThumbs) onThumbs(clip.id, list);
    }
  }

  function collectExportPlan(clips, options) {
    var scope = options.scope || 'all';
    var selected = (scope === 'current' && options.currentClipId)
      ? clips.filter(function (c) { return c.id === options.currentClipId; })
      : clips.slice();

    var rawRanges = [];
    for (var i = 0; i < selected.length; i++) {
      var clip = selected[i];
      var kr = clip.keptRanges();
      for (var j = 0; j < kr.length; j++) {
        if (kr[j].end - kr[j].start > 0.02) {
          rawRanges.push({ clip: clip, srcStart: kr[j].start, srcEnd: kr[j].end });
        }
      }
    }
    if (!rawRanges.length) return [];

    // Support 5-second test clip preview starting from current playhead
    if (options.testClip) {
      var refClip = (options.currentClipId && clips.find(function (c) { return c.id === options.currentClipId; })) || selected[0];
      var t0 = M.clamp(options.testStartTime || 0, 0, Math.max(0, refClip.info.duration - 0.5));
      var t1 = Math.min(refClip.info.duration, t0 + 5.0);
      rawRanges = [{ clip: refClip, srcStart: t0, srcEnd: t1 }];
    }

    var trans = options.clipTransition || 'cut';
    var fadeDur = M.clamp(options.fadeDuration || 0.5, 0.2, 1.5);
    var introOutro = Boolean(options.introOutroFade);

    var plan = [];
    var outCursor = 0;
    for (var idx = 0; idx < rawRanges.length; idx++) {
      var r = rawRanges[idx];
      var sliceDur = r.srcEnd - r.srcStart;
      var prevClipId = idx > 0 ? rawRanges[idx - 1].clip.id : null;
      var nextClipId = idx + 1 < rawRanges.length ? rawRanges[idx + 1].clip.id : null;

      var isCrossClipIn = idx > 0 && prevClipId !== r.clip.id;
      var isCrossClipOut = nextClipId !== null && nextClipId !== r.clip.id;

      var fadeIn = 0;
      var fadeOut = 0;
      if (introOutro && idx === 0) fadeIn = Math.min(fadeDur, sliceDur * 0.4);
      if (introOutro && idx === rawRanges.length - 1) fadeOut = Math.min(fadeDur, sliceDur * 0.4);

      if (trans === 'fade') {
        if (isCrossClipIn) fadeIn = Math.min(fadeDur, sliceDur * 0.4);
        if (isCrossClipOut) fadeOut = Math.min(fadeDur, sliceDur * 0.4);
      }

      var overlapPrev = 0;
      if (trans === 'crossfade' && isCrossClipIn && plan.length) {
        overlapPrev = Math.min(fadeDur, sliceDur * 0.35, (plan[plan.length - 1].srcEnd - plan[plan.length - 1].srcStart) * 0.35);
      }

      var outStart = Math.max(0, outCursor - overlapPrev);
      var outEnd = outStart + sliceDur;
      outCursor = outEnd;

      plan.push({
        clip: r.clip,
        srcStart: r.srcStart,
        srcEnd: r.srcEnd,
        outStart: outStart,
        outEnd: outEnd,
        fadeIn: fadeIn,
        fadeOut: fadeOut,
        crossfadeIn: overlapPrev
      });
    }
    return plan;
  }

  function checkLosslessCompatibility(clips, options) {
    var opts = options || {};
    var enh = opts.enhancement;
    if (enh && M.isEnhancementActive(enh)) {
      return { ok: false, reasonKey: 'compatFiltersNeedExact' };
    }
    if (opts.extraAudio && opts.extraAudio.file && opts.extraAudio.mode !== 'video') {
      return { ok: false, reasonKey: 'compatAudioOverlayNeedExact' };
    }
    if (opts.textOverlays && opts.textOverlays.length > 0) {
      return { ok: false, reasonKey: 'compatTextOverlayNeedExact' };
    }
    var targetClips = (opts.scope === 'current' && opts.currentClipId)
      ? clips.filter(function (c) { return c.id === opts.currentClipId; })
      : clips.slice();

    if (!targetClips.length) return { ok: false, reasonKey: 'compatNoClips' };

    var distinctClips = targetClips.filter(function (c) { return c.keptRanges().length > 0; });
    if (distinctClips.length > 1 && ((opts.clipTransition && opts.clipTransition !== 'cut') || opts.introOutroFade)) {
      return { ok: false, reasonKey: 'compatTransitionsNeedExact' };
    }
    if (opts.introOutroFade) {
      return { ok: false, reasonKey: 'compatTransitionsNeedExact' };
    }
    if (opts.resolution && opts.resolution !== 'original') {
      return { ok: false, reasonKey: 'compatResolutionNeedsExact' };
    }

    for (var i = 0; i < distinctClips.length; i++) {
      var c = distinctClips[i];
      if (!c.info.isMp4Container) {
        return { ok: false, reasonKey: 'compatContainerNeedExact' };
      }
      if (!buildMp4MuxerVideoCodec(c.info.videoCodec)) {
        return { ok: false, reasonKey: 'compatCodecNeedExact' };
      }
    }

    if (distinctClips.length > 1) {
      var first = distinctClips[0].info;
      for (var j = 1; j < distinctClips.length; j++) {
        var cur = distinctClips[j].info;
        if (cur.width !== first.width || cur.height !== first.height) {
          return { ok: false, reasonKey: 'compatResolutionMismatch' };
        }
        if (buildMp4MuxerVideoCodec(cur.videoCodec) !== buildMp4MuxerVideoCodec(first.videoCodec)) {
          return { ok: false, reasonKey: 'compatCodecMismatch' };
        }
        if (Boolean(cur.hasAudio) !== Boolean(first.hasAudio)) {
          return { ok: false, reasonKey: 'compatAudioMismatch' };
        }
      }
    }

    return { ok: true, reasonKey: '' };
  }

  function extractAvcOrHevcDesc(trakBox, mp4Codec) {
    if (!trakBox || !trakBox.mdia || !trakBox.mdia.minf || !trakBox.mdia.minf.stbl || !trakBox.mdia.minf.stbl.stsd) {
      return null;
    }
    var entry = trakBox.mdia.minf.stbl.stsd.entries[0];
    if (!entry) return null;
    var box = mp4Codec === 'avc' ? entry.avcC : (mp4Codec === 'hevc' ? entry.hvcC : entry.av1C);
    if (!box || !window.MP4Box || !window.MP4Box.DataStream) return null;
    var stream = new window.MP4Box.DataStream(undefined, 0, window.MP4Box.DataStream.BIG_ENDIAN);
    box.write(stream);
    var arr = new Uint8Array(stream.buffer);
    return arr.length > 8 ? arr.subarray(8) : arr;
  }

  function extractAacAudioSpecificConfig(trakBox) {
    try {
      var entry = trakBox.mdia.minf.stbl.stsd.entries[0];
      var esd = entry.esds && entry.esds.esd;
      if (!esd || !esd.descs) return null;
      for (var i = 0; i < esd.descs.length; i++) {
        var d = esd.descs[i];
        if (d.descs) {
          for (var j = 0; j < d.descs.length; j++) {
            if (d.descs[j].data && d.descs[j].data.length) {
              return new Uint8Array(d.descs[j].data);
            }
          }
        }
      }
    } catch (_) {}
    return null;
  }

  async function extractAllMp4Samples(file) {
    var ab = await file.arrayBuffer();
    return await new Promise(function (resolve, reject) {
      if (!window.MP4Box) { reject(new Error('MP4Box unavailable')); return; }
      var mp4 = window.MP4Box.createFile();
      var infoObj = null;
      var collected = {};
      var expected = {};

      mp4.onError = function (e) { reject(new Error('MP4 parse error: ' + e)); };
      mp4.onReady = function (info) {
        infoObj = info;
        var vt = info.videoTracks && info.videoTracks[0];
        var at = info.audioTracks && info.audioTracks[0];
        if (!vt) { reject(new Error('No video track in MP4')); return; }
        collected[vt.id] = [];
        expected[vt.id] = vt.nb_samples || 0;
        mp4.setExtractionOptions(vt.id, vt.id, { nbSamples: Math.max(1000, vt.nb_samples || 50000) });
        if (at) {
          collected[at.id] = [];
          expected[at.id] = at.nb_samples || 0;
          mp4.setExtractionOptions(at.id, at.id, { nbSamples: Math.max(1000, at.nb_samples || 100000) });
        }
        mp4.start();
      };
      mp4.onSamples = function (id, user, samples) {
        if (!collected[id]) collected[id] = [];
        for (var i = 0; i < samples.length; i++) {
          collected[id].push(samples[i]);
        }
      };

      ab.fileStart = 0;
      mp4.appendBuffer(ab);
      mp4.flush();

      setTimeout(function () {
        if (!infoObj) { reject(new Error('MP4 header missing')); return; }
        resolve({ mp4: mp4, info: infoObj, samples: collected });
      }, 60);
    });
  }

  async function exportLosslessMp4(clips, options, progressCb, cancelCheck) {
    var plan = collectExportPlan(clips, options);
    if (!plan.length) throw new Error('No kept segments');

    var compat = checkLosslessCompatibility(clips, options);
    if (!compat.ok) {
      throw new LosslessIncompatibleError(compat.reasonKey);
    }

    if (progressCb) progressCb(0.08, 'stageReadMp4');

    // Parse unique files once
    var parsedByClip = {};
    for (var p = 0; p < plan.length; p++) {
      if (cancelCheck && cancelCheck()) throw new ExportCancelledError();
      var clip = plan[p].clip;
      if (!parsedByClip[clip.id]) {
        parsedByClip[clip.id] = await extractAllMp4Samples(clip.file);
      }
      if (progressCb) progressCb(0.12 + 0.35 * ((p + 1) / plan.length), 'stageReadMp4');
    }

    var firstClip = plan[0].clip;
    var firstParsed = parsedByClip[firstClip.id];
    var fVt = firstParsed.info.videoTracks[0];
    var fAt = firstParsed.info.audioTracks && firstParsed.info.audioTracks[0];
    var muxVCodec = buildMp4MuxerVideoCodec(fVt.codec);
    var muxACodec = fAt ? buildMp4MuxerAudioCodec(fAt.codec) : null;

    var muxCfg = {
      target: new window.Mp4Muxer.ArrayBufferTarget(),
      video: {
        codec: muxVCodec,
        width: firstClip.info.width,
        height: firstClip.info.height
      },
      fastStart: 'in-memory',
      firstTimestampBehavior: 'offset'
    };
    if (fAt && muxACodec) {
      muxCfg.audio = {
        codec: muxACodec,
        numberOfChannels: fAt.audio ? fAt.audio.channel_count : 2,
        sampleRate: fAt.audio ? fAt.audio.sample_rate : 48000
      };
    }

    var muxer = new window.Mp4Muxer.Muxer(muxCfg);
    var firstVTrak = firstParsed.mp4.getTrackById(fVt.id);
    var vDesc = extractAvcOrHevcDesc(firstVTrak, muxVCodec);
    var aDesc = fAt ? extractAacAudioSpecificConfig(firstParsed.mp4.getTrackById(fAt.id)) : null;

    var vMetaSent = false;
    var aMetaSent = false;
    var outOffsetUs = 0;

    for (var sIdx = 0; sIdx < plan.length; sIdx++) {
      if (cancelCheck && cancelCheck()) throw new ExportCancelledError();
      var seg = plan[sIdx];
      var parsed = parsedByClip[seg.clip.id];
      var vt = parsed.info.videoTracks[0];
      var at = parsed.info.audioTracks && parsed.info.audioTracks[0];
      var vSamples = parsed.samples[vt.id] || [];
      var aSamples = at ? (parsed.samples[at.id] || []) : [];

      var vScale = vt.timescale || 90000;
      // Align cut start cleanly to preceding keyframe so video never artifacts at splice
      var startIdx = 0;
      for (var vi = 0; vi < vSamples.length; vi++) {
        var ptsSec = vSamples[vi].cts / vScale;
        if (ptsSec <= seg.srcStart + 0.005) {
          if (vSamples[vi].is_sync) startIdx = vi;
        } else {
          break;
        }
      }
      var alignedStartSec = vSamples[startIdx] ? (vSamples[startIdx].dts / vScale) : seg.srcStart;
      var maxVDurUs = 0;

      for (var vk = startIdx; vk < vSamples.length; vk++) {
        var sm = vSamples[vk];
        var ctsSec = sm.cts / vScale;
        if (ctsSec > seg.srcEnd + 0.002) break;
        var relPtsUs = Math.max(0, Math.round((ctsSec - alignedStartSec) * 1000000));
        var durUs = Math.max(1000, Math.round((sm.duration / vScale) * 1000000));
        var ctoUs = Math.round(((sm.cts - sm.dts) / vScale) * 1000000);
        if (relPtsUs + durUs > maxVDurUs) maxVDurUs = relPtsUs + durUs;

        var metaV = !vMetaSent ? {
          decoderConfig: {
            codec: fVt.codec,
            codedWidth: firstClip.info.width,
            codedHeight: firstClip.info.height,
            description: vDesc || undefined
          }
        } : undefined;
        vMetaSent = true;
        muxer.addVideoChunkRaw(sm.data, sm.is_sync ? 'key' : 'delta', outOffsetUs + relPtsUs, durUs, metaV, ctoUs);
      }

      if (at && muxACodec && aSamples.length) {
        var aScale = at.timescale || 48000;
        for (var ak = 0; ak < aSamples.length; ak++) {
          var asm = aSamples[ak];
          var aSec = asm.cts / aScale;
          if (aSec < alignedStartSec - 0.02) continue;
          if (aSec > seg.srcEnd + 0.002) break;
          var aRelUs = Math.max(0, Math.round((aSec - alignedStartSec) * 1000000));
          var aDurUs = Math.max(1000, Math.round((asm.duration / aScale) * 1000000));
          var metaA = !aMetaSent ? {
            decoderConfig: {
              codec: fAt.codec,
              numberOfChannels: muxCfg.audio.numberOfChannels,
              sampleRate: muxCfg.audio.sampleRate,
              description: aDesc || undefined
            }
          } : undefined;
          aMetaSent = true;
          muxer.addAudioChunkRaw(asm.data, 'key', outOffsetUs + aRelUs, aDurUs, metaA);
        }
      }

      outOffsetUs += Math.max(10000, maxVDurUs || Math.round((seg.srcEnd - seg.srcStart) * 1000000));
      if (progressCb) progressCb(0.5 + 0.45 * ((sIdx + 1) / plan.length), 'stageMux');
    }

    if (!vMetaSent) {
      throw new LosslessIncompatibleError('compatNoSamples');
    }
    muxer.finalize();
    if (progressCb) progressCb(1.0, 'stageDone');

    var outBuf = muxer.target.buffer;
    var totalDur = outOffsetUs / 1000000;
    return {
      blob: new Blob([outBuf], { type: 'video/mp4' }),
      mimeType: 'video/mp4',
      ext: 'mp4',
      width: firstClip.info.width,
      height: firstClip.info.height,
      duration: totalDur,
      codecLabel: 'Lossless Stream-Copy (MP4)'
    };
  }

  function resolutionCap(resKey) {
    if (resKey === '1080') return 1080;
    if (resKey === '720') return 720;
    if (resKey === '480') return 480;
    return 0;
  }

  function qualityVideoBitrate(qualityKey, width, height) {
    var px = width * height;
    var base = px > 1500000 ? 5500000 : (px > 700000 ? 2800000 : 1400000);
    if (qualityKey === 'high') return Math.round(base * 1.75);
    if (qualityKey === 'compact') return Math.round(base * 0.48);
    return base;
  }

  async function detectExactEncoderBackend(width, height, fps, bitrate) {
    if (typeof VideoEncoder === 'function' && typeof VideoFrame === 'function') {
      if (typeof window.Mp4Muxer === 'object') {
        var h264Candidates = ['avc1.640028', 'avc1.4d4028', 'avc1.42001f'];
        for (var i = 0; i < h264Candidates.length; i++) {
          try {
            var s = await VideoEncoder.isConfigSupported({
              codec: h264Candidates[i], width: width, height: height, bitrate: bitrate, framerate: fps
            });
            if (s && s.supported) {
              return { container: 'mp4', vCodec: h264Candidates[i], muxCodec: 'avc', label: 'H.264 / MP4' };
            }
          } catch (_) {}
        }
      }
      if (typeof window.WebMMuxer === 'object') {
        var webmCandidates = [
          { codec: 'vp09.00.10.08', muxCodec: 'V_VP9', label: 'VP9 / WebM' },
          { codec: 'vp8', muxCodec: 'V_VP8', label: 'VP8 / WebM' }
        ];
        for (var j = 0; j < webmCandidates.length; j++) {
          try {
            var sw = await VideoEncoder.isConfigSupported({
              codec: webmCandidates[j].codec, width: width, height: height, bitrate: bitrate, framerate: fps
            });
            if (sw && sw.supported) {
              return { container: 'webm', vCodec: webmCandidates[j].codec, muxCodec: webmCandidates[j].muxCodec, label: webmCandidates[j].label };
            }
          } catch (_) {}
        }
      }
    }
    return { container: 'mediarecorder', vCodec: 'webm', muxCodec: null, label: 'MediaRecorder (WebM)' };
  }

  async function exportExactVideo(clips, options, progressCb, cancelCheck) {
    var plan = collectExportPlan(clips, options);
    if (!plan.length) throw new Error('No kept segments');

    var settings = options.enhancement || M.defaultEnhancements();
    var firstClip = plan[0].clip;
    var resCap = resolutionCap(options.resolution);
    var outDims = F.computeOutputDimensions(firstClip.info.width, firstClip.info.height, settings, resCap);
    var outW = outDims.width;
    var outH = outDims.height;
    var fps = Math.min(30, Math.max(15, Math.round(firstClip.info.fps || 30)));
    var vBitrate = qualityVideoBitrate(options.quality || 'standard', outW, outH);
    var aBitrate = options.quality === 'high' ? 192000 : (options.quality === 'compact' ? 96000 : 128000);
    var sampleRate = 48000;

    var totalOutDur = 0;
    for (var i = 0; i < plan.length; i++) {
      totalOutDur = Math.max(totalOutDur, plan[i].outEnd);
    }

    var extraAudioArg = options.extraAudio && options.extraAudio.file && options.extraAudio.mode !== 'video'
      ? Object.assign({}, options.extraAudio, { timeBaseOffset: options.overlayTimeBase || 0 })
      : null;

    if (progressCb) progressCb(0.03, 'stageAudio');
    var masterAudio = await F.renderMasterAudioBuffer(plan, settings, {
      fadeDuration: options.fadeDuration || 0.5
    }, sampleRate, extraAudioArg);
    if (cancelCheck && cancelCheck()) throw new ExportCancelledError();

    // Optional Pass 1: Motion analysis per segment if stabilization is enabled
    var stabBySeg = {};
    var seekVideos = {};

    async function getSeekVideo(clip) {
      if (seekVideos[clip.id]) return seekVideos[clip.id];
      var el = document.createElement('video');
      el.muted = true;
      el.playsInline = true;
      el.preload = 'auto';
      el.src = clip.objectUrl;
      await new Promise(function (resolve) {
        var settled = false;
        var t = setTimeout(function () { if (!settled) { settled = true; resolve(); } }, 6000);
        el.onloadeddata = function () { if (!settled) { settled = true; clearTimeout(t); resolve(); } };
        el.onerror = function () { if (!settled) { settled = true; clearTimeout(t); resolve(); } };
      });
      seekVideos[clip.id] = el;
      return el;
    }

    try {
      if (settings.stabilization !== 'off') {
        for (var si = 0; si < plan.length; si++) {
          if (cancelCheck && cancelCheck()) throw new ExportCancelledError();
          var segS = plan[si];
          var sv = await getSeekVideo(segS.clip);
          stabBySeg[si] = await F.analyzeStabilizationMotion(
            sv,
            segS.srcStart,
            segS.srcEnd,
            fps,
            settings.stabilization,
            function (frac) {
              if (progressCb) progressCb(0.08 + ((si + frac) / plan.length) * 0.14, 'stageStabilize');
            },
            cancelCheck
          );
        }
      }

      var backend = await detectExactEncoderBackend(outW, outH, fps, vBitrate);
      if (backend.container === 'mediarecorder') {
        return await exportViaMediaRecorder(plan, masterAudio, outW, outH, fps, vBitrate, settings, totalOutDur, getSeekVideo, progressCb, cancelCheck, options);
      }

      // Check audio encoder support for container (AAC or Opus fallback on Linux MP4)
      var audioCodecWebCodecs = backend.container === 'mp4' ? 'mp4a.40.2' : 'opus';
      var audioMuxCodec = backend.container === 'mp4' ? 'aac' : 'A_OPUS';
      var useAudioEnc = Boolean(masterAudio && typeof AudioEncoder === 'function' && typeof AudioData === 'function');
      if (useAudioEnc) {
        var acOpts = backend.container === 'mp4'
          ? [{ wc: 'mp4a.40.2', mux: 'aac' }, { wc: 'opus', mux: 'opus' }]
          : [{ wc: 'opus', mux: 'A_OPUS' }];
        useAudioEnc = false;
        for (var ai = 0; ai < acOpts.length; ai++) {
          try {
            var asup = await AudioEncoder.isConfigSupported({
              codec: acOpts[ai].wc, numberOfChannels: 2, sampleRate: sampleRate, bitrate: aBitrate
            });
            if (asup && asup.supported) {
              audioCodecWebCodecs = acOpts[ai].wc;
              audioMuxCodec = acOpts[ai].mux;
              useAudioEnc = true;
              break;
            }
          } catch (_) {}
        }
      }

      var muxOpts = backend.container === 'mp4' ? {
        target: new window.Mp4Muxer.ArrayBufferTarget(),
        video: { codec: backend.muxCodec, width: outW, height: outH },
        fastStart: 'in-memory',
        firstTimestampBehavior: 'offset'
      } : {
        target: new window.WebMMuxer.ArrayBufferTarget(),
        video: { codec: backend.muxCodec, width: outW, height: outH, frameRate: fps }
      };
      if (useAudioEnc) {
        muxOpts.audio = { codec: audioMuxCodec, numberOfChannels: 2, sampleRate: sampleRate };
      }

      var MuxerCtor = backend.container === 'mp4' ? window.Mp4Muxer.Muxer : window.WebMMuxer.Muxer;
      var muxer = new MuxerCtor(muxOpts);

      var encodeError = null;
      var vEnc = new VideoEncoder({
        output: function (chunk, meta) { muxer.addVideoChunk(chunk, meta); },
        error: function (e) { encodeError = e; }
      });
      vEnc.configure({
        codec: backend.vCodec,
        width: outW,
        height: outH,
        bitrate: vBitrate,
        framerate: fps
      });

      var aEnc = null;
      if (useAudioEnc) {
        aEnc = new AudioEncoder({
          output: function (chunk, meta) { muxer.addAudioChunk(chunk, meta); },
          error: function (e) { encodeError = e; }
        });
        aEnc.configure({
          codec: audioCodecWebCodecs,
          numberOfChannels: 2,
          sampleRate: sampleRate,
          bitrate: aBitrate
        });
      }

      var outCanvas = document.createElement('canvas');
      outCanvas.width = outW;
      outCanvas.height = outH;
      var outCtx = outCanvas.getContext('2d');

      var totalFrames = Math.max(1, Math.round(totalOutDur * fps));
      var baseProgress = settings.stabilization !== 'off' ? 0.24 : 0.1;
      var spanProgress = 0.85 - baseProgress;

      for (var f = 0; f < totalFrames; f++) {
        if (cancelCheck && cancelCheck()) throw new ExportCancelledError();
        if (encodeError) throw encodeError;

        var outT = f / fps;
        // Find active plan item(s) covering outT (two overlapping items when crossfading)
        var active = [];
        for (var pi = 0; pi < plan.length; pi++) {
          var item = plan[pi];
          if (outT >= item.outStart - 0.0005 && outT <= item.outEnd + 0.0005) {
            active.push({ index: pi, item: item });
          }
        }
        if (!active.length) continue;

        outCtx.fillStyle = '#000000';
        outCtx.fillRect(0, 0, outW, outH);

        for (var ai = 0; ai < active.length; ai++) {
          var act = active[ai];
          var segItem = act.item;
          var localOffset = M.clamp(outT - segItem.outStart, 0, segItem.srcEnd - segItem.srcStart);
          var srcT = M.clamp(segItem.srcStart + localOffset, 0, segItem.clip.info.duration - 0.005);
          var vEl = await getSeekVideo(segItem.clip);
          await F.seekVideoTo(vEl, srcT);

          var stabArr = stabBySeg[act.index];
          var frameIdxInSeg = stabArr ? M.clamp(Math.floor(localOffset * fps), 0, stabArr.length - 1) : 0;
          var stabShift = stabArr ? stabArr[frameIdxInSeg] : null;

          var rendered = F.drawSourceToBuffer(
            vEl,
            segItem.clip.info.width,
            segItem.clip.info.height,
            outW,
            outH,
            settings,
            stabShift,
            false
          );

          var alpha = 1.0;
          if (segItem.crossfadeIn > 0 && outT < segItem.outStart + segItem.crossfadeIn) {
            alpha = M.clamp((outT - segItem.outStart) / segItem.crossfadeIn, 0, 1);
          } else {
            if (segItem.fadeIn > 0 && localOffset < segItem.fadeIn) {
              alpha *= M.clamp(localOffset / segItem.fadeIn, 0, 1);
            }
            if (segItem.fadeOut > 0 && outT > segItem.outEnd - segItem.fadeOut) {
              alpha *= M.clamp((segItem.outEnd - outT) / segItem.fadeOut, 0, 1);
            }
          }

          outCtx.save();
          outCtx.globalAlpha = alpha;
          outCtx.drawImage(rendered, 0, 0, outW, outH);
          outCtx.restore();
        }

        if (options.textOverlays && options.textOverlays.length) {
          F.drawTextOverlays(outCtx, outW, outH, options.textOverlays, (options.overlayTimeBase || 0) + outT);
        }

        var vf = new VideoFrame(outCanvas, {
          timestamp: Math.round((f * 1000000) / fps),
          duration: Math.round(1000000 / fps)
        });
        vEnc.encode(vf, { keyFrame: f % (fps * 2) === 0 });
        vf.close();

        if (vEnc.encodeQueueSize > 8) {
          await vEnc.flush();
        }
        if (progressCb && (f % 3 === 0 || f === totalFrames - 1)) {
          progressCb(baseProgress + ((f + 1) / totalFrames) * spanProgress, 'stageEncodeVideo');
          await new Promise(function (r) { setTimeout(r, 0); });
        }
      }

      if (progressCb) progressCb(0.88, 'stageEncodeAudio');
      await vEnc.flush();
      vEnc.close();

      if (aEnc && masterAudio) {
        var chL = masterAudio.getChannelData(0);
        var chR = masterAudio.numberOfChannels > 1 ? masterAudio.getChannelData(1) : chL;
        var aLen = masterAudio.length;
        var chunkSize = 1024;
        for (var pos = 0; pos < aLen; pos += chunkSize) {
          if (cancelCheck && cancelCheck()) throw new ExportCancelledError();
          var n = Math.min(chunkSize, aLen - pos);
          var planar = new Float32Array(n * 2);
          planar.set(chL.subarray(pos, pos + n), 0);
          planar.set(chR.subarray(pos, pos + n), n);
          var ad = new AudioData({
            format: 'f32-planar',
            sampleRate: sampleRate,
            numberOfFrames: n,
            numberOfChannels: 2,
            timestamp: Math.round((pos * 1000000) / sampleRate),
            data: planar
          });
          aEnc.encode(ad);
          ad.close();
        }
        await aEnc.flush();
        aEnc.close();
      }

      if (encodeError) throw encodeError;
      if (progressCb) progressCb(0.96, 'stageMux');
      muxer.finalize();
      if (progressCb) progressCb(1.0, 'stageDone');

      var mime = backend.container === 'mp4' ? 'video/mp4' : 'video/webm';
      return {
        blob: new Blob([muxer.target.buffer], { type: mime }),
        mimeType: mime,
        ext: backend.container,
        width: outW,
        height: outH,
        duration: totalOutDur,
        codecLabel: backend.label
      };
    } finally {
      Object.keys(seekVideos).forEach(function (id) {
        try {
          seekVideos[id].removeAttribute('src');
          seekVideos[id].load();
        } catch (_) {}
      });
    }
  }

  // Real-time fallback for browsers without WebCodecs VideoEncoder
  async function exportViaMediaRecorder(plan, masterAudio, outW, outH, fps, vBitrate, settings, totalOutDur, getSeekVideo, progressCb, cancelCheck, options) {
    var outCanvas = document.createElement('canvas');
    outCanvas.width = outW;
    outCanvas.height = outH;
    var outCtx = outCanvas.getContext('2d');
    var stream = outCanvas.captureStream(fps);

    var audioCtx = null;
    if (masterAudio) {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AC({ sampleRate: masterAudio.sampleRate });
        var dest = audioCtx.createMediaStreamDestination();
        var srcNode = audioCtx.createBufferSource();
        srcNode.buffer = masterAudio;
        srcNode.connect(dest);
        dest.stream.getAudioTracks().forEach(function (t) { stream.addTrack(t); });
        srcNode.start(0);
      } catch (_) {}
    }

    var mime = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(function (m) {
      return typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m);
    }) || 'video/webm';

    var rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: vBitrate });
    var chunks = [];
    rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    rec.start(250);

    var totalFrames = Math.max(1, Math.round(totalOutDur * fps));
    var tZero = performance.now();

    for (var f = 0; f < totalFrames; f++) {
      if (cancelCheck && cancelCheck()) {
        try { rec.stop(); } catch (_) {}
        if (audioCtx) try { audioCtx.close(); } catch (_) {}
        throw new ExportCancelledError();
      }
      var outT = f / fps;
      for (var pi = 0; pi < plan.length; pi++) {
        var seg = plan[pi];
        if (outT >= seg.outStart && outT <= seg.outEnd) {
          var vEl = await getSeekVideo(seg.clip);
          var localOffset = M.clamp(outT - seg.outStart, 0, seg.srcEnd - seg.srcStart);
          await F.seekVideoTo(vEl, M.clamp(seg.srcStart + localOffset, 0, seg.clip.info.duration - 0.005));
          var rendered = F.drawSourceToBuffer(vEl, seg.clip.info.width, seg.clip.info.height, outW, outH, settings, null, false);
          outCtx.drawImage(rendered, 0, 0, outW, outH);
          if (options && options.textOverlays && options.textOverlays.length) {
            F.drawTextOverlays(outCtx, outW, outH, options.textOverlays, (options.overlayTimeBase || 0) + outT);
          }
          break;
        }
      }
      if (progressCb && f % 4 === 0) progressCb(0.15 + ((f + 1) / totalFrames) * 0.8, 'stageEncodeVideo');
      var targetMs = tZero + (f + 1) * (1000 / fps);
      var waitMs = targetMs - performance.now();
      if (waitMs > 4) {
        await new Promise(function (r) { setTimeout(r, waitMs); });
      }
    }

    var blob = await new Promise(function (resolve) {
      rec.onstop = function () {
        resolve(new Blob(chunks, { type: mime.split(';')[0] }));
      };
      rec.stop();
    });
    if (audioCtx) try { audioCtx.close(); } catch (_) {}
    if (progressCb) progressCb(1.0, 'stageDone');

    return {
      blob: blob,
      mimeType: mime.split(';')[0],
      ext: 'webm',
      width: outW,
      height: outH,
      duration: totalOutDur,
      codecLabel: 'WebM (MediaRecorder)'
    };
  }

  function exportStillFrame(videoEl, clip, settings, format, textOverlays, overlayTimeSec) {
    if (!videoEl || !clip) return null;
    var srcW = videoEl.videoWidth || clip.info.width;
    var srcH = videoEl.videoHeight || clip.info.height;
    var dims = F.computeOutputDimensions(srcW, srcH, settings, 0);
    var c = document.createElement('canvas');
    c.width = dims.width;
    c.height = dims.height;
    var ctx = c.getContext('2d');
    var rendered = F.drawSourceToBuffer(videoEl, srcW, srcH, dims.width, dims.height, settings, null, false);
    ctx.drawImage(rendered, 0, 0, dims.width, dims.height);
    if (textOverlays && textOverlays.length) {
      F.drawTextOverlays(ctx, dims.width, dims.height, textOverlays, overlayTimeSec || 0);
    }

    var fmt = format === 'jpeg' ? 'image/jpeg' : 'image/png';
    var ext = format === 'jpeg' ? 'jpg' : 'png';
    return new Promise(function (resolve) {
      c.toBlob(function (blob) {
        resolve({ blob: blob, ext: ext, width: dims.width, height: dims.height });
      }, fmt, 0.93);
    });
  }

  function encodeWavBlob(audioBuffer) {
    var numCh = audioBuffer.numberOfChannels;
    var sr = audioBuffer.sampleRate;
    var len = audioBuffer.length;
    var byteLen = 44 + len * numCh * 2;
    var ab = new ArrayBuffer(byteLen);
    var dv = new DataView(ab);

    function writeStr(off, s) {
      for (var i = 0; i < s.length; i++) dv.setUint8(off + i, s.charCodeAt(i));
    }
    writeStr(0, 'RIFF');
    dv.setUint32(4, byteLen - 8, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    dv.setUint32(16, 16, true);
    dv.setUint16(20, 1, true);
    dv.setUint16(22, numCh, true);
    dv.setUint32(24, sr, true);
    dv.setUint32(28, sr * numCh * 2, true);
    dv.setUint16(32, numCh * 2, true);
    dv.setUint16(34, 16, true);
    writeStr(36, 'data');
    dv.setUint32(40, len * numCh * 2, true);

    var channels = [];
    for (var c = 0; c < numCh; c++) channels.push(audioBuffer.getChannelData(c));
    var offset = 44;
    for (var i = 0; i < len; i++) {
      for (var ch = 0; ch < numCh; ch++) {
        var sample = Math.max(-1, Math.min(1, channels[ch][i]));
        dv.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
        offset += 2;
      }
    }
    return new Blob([ab], { type: 'audio/wav' });
  }

  async function exportAudioWav(clips, options) {
    var plan = collectExportPlan(clips, options);
    if (!plan.length) throw new Error('No kept segments');
    var sr = 48000;
    var extraAudioArg = options.extraAudio && options.extraAudio.file && options.extraAudio.mode !== 'video'
      ? Object.assign({}, options.extraAudio, { timeBaseOffset: options.overlayTimeBase || 0 })
      : null;
    var audioBuf = await F.renderMasterAudioBuffer(plan, options.enhancement || M.defaultEnhancements(), {
      fadeDuration: options.fadeDuration || 0.5
    }, sr, extraAudioArg);
    if (!audioBuf) throw new Error('No audio available');
    var totalDur = plan[plan.length - 1].outEnd;
    return {
      blob: encodeWavBlob(audioBuf),
      ext: 'wav',
      duration: totalDur,
      mimeType: 'audio/wav'
    };
  }

  function estimateOutputBytes(clips, options) {
    var plan = collectExportPlan(clips, options);
    if (!plan.length) return 0;
    var totalDur = plan[plan.length - 1].outEnd;
    if (options.mode === 'lossless') {
      var origTotalBytes = 0;
      var origTotalDur = 0;
      var seen = {};
      for (var i = 0; i < plan.length; i++) {
        var c = plan[i].clip;
        if (!seen[c.id]) {
          seen[c.id] = true;
          origTotalBytes += c.sizeBytes;
          origTotalDur += c.info.duration;
        }
      }
      if (origTotalDur <= 0) return 0;
      return Math.round(origTotalBytes * (totalDur / origTotalDur));
    }
    var firstClip = plan[0].clip;
    var dims = F.computeOutputDimensions(
      firstClip.info.width,
      firstClip.info.height,
      options.enhancement || M.defaultEnhancements(),
      resolutionCap(options.resolution)
    );
    var vBps = qualityVideoBitrate(options.quality || 'standard', dims.width, dims.height);
    var aBps = options.quality === 'high' ? 192000 : (options.quality === 'compact' ? 96000 : 128000);
    return Math.round(((vBps + aBps) / 8) * totalDur * 1.03);
  }

  ns.Exporter = {
    LosslessIncompatibleError: LosslessIncompatibleError,
    ExportCancelledError: ExportCancelledError,
    probeVideoFile: probeVideoFile,
    probeAudioFile: probeAudioFile,
    extractWaveform: extractWaveform,
    extractThumbnails: extractThumbnails,
    collectExportPlan: collectExportPlan,
    checkLosslessCompatibility: checkLosslessCompatibility,
    exportLosslessMp4: exportLosslessMp4,
    exportExactVideo: exportExactVideo,
    exportStillFrame: exportStillFrame,
    exportAudioWav: exportAudioWav,
    estimateOutputBytes: estimateOutputBytes
  };
})(window.CLVideoEditor = window.CLVideoEditor || {});
