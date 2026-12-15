(function (ns) {
  'use strict';

  var DEMO_TEXT = {
    en: {
      file: 'sprint_review_demo_sample.mp4',
      s1Eyebrow: 'SPRINT REVIEW CLIP',
      s1Title: 'Weekly Spare Parts Check',
      s1Sub: 'Clean camera intro (0s - 3s)',
      s2Eyebrow: 'NOISY ARCHIVE FOOTAGE',
      s2Title: 'Cut This Middle Section!',
      s2Sub: 'Try [S] Split + [Del] Cut OR VHS Restore',
      s3Eyebrow: 'READY TO SHIP',
      s3Title: 'Clear Backlog on the Wall',
      s3Sub: 'Trimmed locally with zero server uploads'
    },
    de: {
      file: 'sprint_review_demo_beispiel.mp4',
      s1Eyebrow: 'SPRINT-REVIEW-CLIP',
      s1Title: 'Wochen-Check Ersatzteillager',
      s1Sub: 'Sauberer Einstieg (0 - 3 Sek.)',
      s2Eyebrow: 'VERRAUSCHTE ARCHIV-SZENE',
      s2Title: 'Mitte herausschneiden!',
      s2Sub: 'Teste [S] Teilen + [Entf] ODER VHS-Filter',
      s3Eyebrow: 'FERTIG GEKÜRZT',
      s3Title: 'Klarheit statt Status-Theater',
      s3Sub: '100 % lokal im Browser geschnitten'
    },
    es: {
      file: 'ejemplo_sprint_review_demo.mp4',
      s1Eyebrow: 'CLIP DE REVISIÓN',
      s1Title: 'Control semanal de repuestos',
      s1Sub: 'Entrada limpia (0 - 3 s)',
      s2Eyebrow: 'TRAMO CON RUIDO DE CINTA',
      s2Title: '¡Recorta este tramo central!',
      s2Sub: 'Prueba [S] Dividir + [Supr] o filtro VHS',
      s3Eyebrow: 'LISTO PARA ENVIAR',
      s3Title: 'Tablero claro en la pared',
      s3Sub: 'Editado en tu ordenador sin subir archivos'
    },
    pt: {
      file: 'exemplo_sprint_review_demo.mp4',
      s1Eyebrow: 'CLIPE DE REVISÃO',
      s1Title: 'Ponto semanal de peças',
      s1Sub: 'Abertura limpa (0 - 3 s)',
      s2Eyebrow: 'TRECHO COM RUÍDO DE FITA',
      s2Title: 'Corta este trecho do meio!',
      s2Sub: 'Testa [S] Dividir + [Del] ou restauro VHS',
      s3Eyebrow: 'PRONTO A PARTILHAR',
      s3Title: 'Quadro claro na parede',
      s3Sub: 'Editado localmente sem enviar ficheiros'
    },
    lt: {
      file: 'sprinto_perziuros_pavyzdys.mp4',
      s1Eyebrow: 'SPRINTO PERŽIŪRA',
      s1Title: 'Savaitinis dalių patikrinimas',
      s1Sub: 'Švari pradžia (0 - 3 sek.)',
      s2Eyebrow: 'TRIUKŠMINGA ARCHYVO VIETA',
      s2Title: 'Iškirpk šį vidurinį intarpą!',
      s2Sub: 'Išbandyk [S] + [Del] arba VHS valymą',
      s3Eyebrow: 'PARUOŠTA SIUNTIMUI',
      s3Title: 'Aiškus darbas ant sienos',
      s3Sub: 'Apdorota naršyklėje be jokio įkėlimo'
    }
  };

  function drawDemoScene(ctx, w, h, tSec, strings) {
    var inMid = tSec >= 3.0 && tSec < 7.0;
    var endCard = tSec >= 7.0;

    if (!inMid) {
      ctx.fillStyle = '#FAF6F0';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#9B1B20';
      ctx.lineWidth = 8;
      ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.strokeStyle = '#1B2A4A';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(24, 24, w - 48, h - 48);

      ctx.fillStyle = '#9B1B20';
      ctx.font = '700 14px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(endCard ? strings.s3Eyebrow : strings.s1Eyebrow, w / 2, 74);

      ctx.fillStyle = '#1B2A4A';
      ctx.font = '700 28px Georgia, serif';
      ctx.fillText(endCard ? strings.s3Title : strings.s1Title, w / 2, 128);

      ctx.fillStyle = '#4A4A4A';
      ctx.font = '500 16px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillText(endCard ? strings.s3Sub : strings.s1Sub, w / 2, 166);

      // Moving editorial bar & Kanban cards
      var cardW = 110;
      var cardY = 205;
      var cols = ['Backlog', 'Doing', 'Waiting', 'Done'];
      for (var c = 0; c < 4; c++) {
        var cx = 68 + c * 130;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(cx, cardY, cardW, 74);
        ctx.strokeStyle = c === 3 ? '#2E6F40' : (c === 2 ? '#9B1B20' : '#1B2A4A');
        ctx.lineWidth = 2;
        ctx.strokeRect(cx, cardY, cardW, 74);
        ctx.fillStyle = '#1B2A4A';
        ctx.font = '700 12px sans-serif';
        ctx.fillText(cols[c], cx + cardW / 2, cardY + 22);
      }

      // Smooth progress bar
      var barW = 460;
      var bx = (w - barW) / 2;
      ctx.fillStyle = '#E5DDD0';
      ctx.fillRect(bx, 304, barW, 12);
      ctx.fillStyle = '#9B1B20';
      ctx.fillRect(bx, 304, Math.round(barW * (tSec / 10)), 12);

      // Subtle bouncing counter badge
      var ballX = 110 + ((tSec * 90) % (w - 220));
      ctx.fillStyle = '#1B2A4A';
      ctx.beginPath();
      ctx.arc(ballX, 260, 10, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Simulated noisy VHS middle scene so VHS enhancement + Split/Cut show a dramatic difference
      ctx.fillStyle = '#2A2622';
      ctx.fillRect(0, 0, w, h);

      // Faded tint block + analog noise speckles + bottom head-switching flicker bar
      ctx.fillStyle = '#3B342D';
      ctx.fillRect(36, 36, w - 72, h - 72);
      for (var n = 0; n < 90; n++) {
        var nx = ((n * 73 + Math.floor(tSec * 24) * 37) % (w - 80)) + 40;
        var ny = ((n * 41 + Math.floor(tSec * 19) * 53) % (h - 90)) + 40;
        ctx.fillStyle = n % 3 === 0 ? 'rgba(255,210,190,0.22)' : 'rgba(180,220,255,0.18)';
        ctx.fillRect(nx, ny, 3, 2);
      }

      // Simulated interlaced comb lines & bottom tape tracking snow
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      for (var y = 0; y < h - 18; y += 4) {
        ctx.fillRect(0, y, w, 1);
      }
      ctx.fillStyle = '#111111';
      ctx.fillRect(0, h - 12, w, 12);
      for (var hs = 0; hs < w; hs += 14) {
        ctx.fillStyle = ((hs + Math.floor(tSec * 60)) % 28 === 0) ? '#E2E8F0' : '#475569';
        ctx.fillRect(hs, h - 11, 8, 9);
      }

      ctx.fillStyle = '#F5B7B1';
      ctx.font = '700 13px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(strings.s2Eyebrow + '  [' + tSec.toFixed(1) + 's]', w / 2, 110);

      ctx.fillStyle = '#E5DDD0';
      ctx.font = '700 25px Georgia, serif';
      ctx.fillText(strings.s2Title, w / 2, 165);

      ctx.fillStyle = '#CBD5E1';
      ctx.font = '500 15px sans-serif';
      ctx.fillText(strings.s2Sub, w / 2, 205);
    }

    // Crisp timestamp corner
    ctx.fillStyle = 'rgba(27, 42, 74, 0.85)';
    ctx.fillRect(w - 116, 26, 86, 26);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 13px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('00:' + (tSec < 10 ? '0' : '') + tSec.toFixed(1), w - 73, 44);
  }

  function buildDemoAudioSamples(sampleRate, durationSec) {
    var total = Math.floor(sampleRate * durationSec);
    var left = new Float32Array(total);
    var right = new Float32Array(total);
    for (var i = 0; i < total; i++) {
      var t = i / sampleRate;
      var s = 0;
      if (t >= 0.15 && t < 2.8) {
        // Gentle warm chord pulse
        var env1 = Math.sin(Math.min(1, (t - 0.15) * 4) * Math.PI * 0.5) * Math.max(0, 1 - (t - 0.15) / 2.7);
        s = (Math.sin(2 * Math.PI * 330 * t) * 0.18 + Math.sin(2 * Math.PI * 440 * t) * 0.12) * env1;
      } else if (t >= 3.0 && t < 7.0) {
        // Audible hum + hiss in the middle clip so audio cleanup filter makes a real audible difference
        var hum = Math.sin(2 * Math.PI * 58 * t) * 0.18 + Math.sin(2 * Math.PI * 520 * t) * 0.08;
        var hiss = (Math.sin(i * 12.9898) * 43758.5453 % 1) * 0.06;
        s = hum + hiss;
      } else if (t >= 7.1 && t < 9.7) {
        var env3 = Math.max(0, 1 - (t - 7.1) / 2.6);
        s = (Math.sin(2 * Math.PI * 392 * t) * 0.18 + Math.sin(2 * Math.PI * 587.33 * t) * 0.12) * env3;
      }
      left[i] = s;
      right[i] = s;
    }
    return { left: left, right: right, total: total };
  }

  async function generateDemoClipFile(lang) {
    var strings = DEMO_TEXT[lang] || DEMO_TEXT.en;
    var w = 640;
    var h = 360;
    var fps = 24;
    var dur = 10;
    var totalFrames = fps * dur;

    var canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    var ctx = canvas.getContext('2d');

    var canWebCodecsMp4 = (
      typeof VideoEncoder === 'function' &&
      typeof VideoFrame === 'function' &&
      typeof window.Mp4Muxer === 'object'
    );

    if (canWebCodecsMp4) {
      try {
        var sup = await VideoEncoder.isConfigSupported({
          codec: 'avc1.42001f',
          width: w,
          height: h,
          bitrate: 900000,
          framerate: fps
        });
        if (sup && sup.supported) {
          var sr = 48000;
          var audioCfg = null;
          if (typeof AudioEncoder === 'function' && typeof AudioData === 'function') {
            var acCandidates = [
              { webCodecs: 'mp4a.40.2', mux: 'aac' },
              { webCodecs: 'opus', mux: 'opus' }
            ];
            for (var ai = 0; ai < acCandidates.length; ai++) {
              try {
                var aSup = await AudioEncoder.isConfigSupported({
                  codec: acCandidates[ai].webCodecs, numberOfChannels: 2, sampleRate: sr, bitrate: 96000
                });
                if (aSup && aSup.supported) {
                  audioCfg = acCandidates[ai];
                  break;
                }
              } catch (_) {}
            }
          }
          var useAudio = Boolean(audioCfg);

          var muxOpts = {
            target: new window.Mp4Muxer.ArrayBufferTarget(),
            video: { codec: 'avc', width: w, height: h },
            fastStart: 'in-memory',
            firstTimestampBehavior: 'offset'
          };
          if (useAudio) {
            muxOpts.audio = { codec: audioCfg.mux, numberOfChannels: 2, sampleRate: sr };
          }
          var muxer = new window.Mp4Muxer.Muxer(muxOpts);

          var encErr = null;
          var vEnc = new VideoEncoder({
            output: function (chunk, meta) { muxer.addVideoChunk(chunk, meta); },
            error: function (e) { encErr = e; }
          });
          vEnc.configure({
            codec: 'avc1.42001f',
            width: w,
            height: h,
            bitrate: 900000,
            framerate: fps
          });

          var aEnc = null;
          if (useAudio) {
            aEnc = new AudioEncoder({
              output: function (chunk, meta) { muxer.addAudioChunk(chunk, meta); },
              error: function (e) { encErr = e; }
            });
            aEnc.configure({ codec: audioCfg.webCodecs, numberOfChannels: 2, sampleRate: sr, bitrate: 96000 });
          }

          for (var f = 0; f < totalFrames; f++) {
            var t = f / fps;
            drawDemoScene(ctx, w, h, t, strings);
            var vf = new VideoFrame(canvas, {
              timestamp: Math.round((f * 1000000) / fps),
              duration: Math.round(1000000 / fps)
            });
            vEnc.encode(vf, { keyFrame: f % 24 === 0 });
            vf.close();
            if (f % 12 === 0 && vEnc.encodeQueueSize > 8) {
              await vEnc.flush();
            }
          }
          await vEnc.flush();
          vEnc.close();

          if (useAudio && aEnc) {
            var pcm = buildDemoAudioSamples(sr, dur);
            var chunkFrames = 1024;
            for (var pos = 0; pos < pcm.total; pos += chunkFrames) {
              var n = Math.min(chunkFrames, pcm.total - pos);
              var planar = new Float32Array(n * 2);
              planar.set(pcm.left.subarray(pos, pos + n), 0);
              planar.set(pcm.right.subarray(pos, pos + n), n);
              var ad = new AudioData({
                format: 'f32-planar',
                sampleRate: sr,
                numberOfFrames: n,
                numberOfChannels: 2,
                timestamp: Math.round((pos * 1000000) / sr),
                data: planar
              });
              aEnc.encode(ad);
              ad.close();
            }
            await aEnc.flush();
            aEnc.close();
          }

          if (!encErr) {
            muxer.finalize();
            var buf = muxer.target.buffer;
            return new File([buf], strings.file, { type: 'video/mp4' });
          }
        }
      } catch (_) {
        // Fall through to WebM / Canvas fallback below
      }
    }

    // Fallback: WebCodecs VP8 WebM or MediaRecorder WebM
    if (typeof VideoEncoder === 'function' && typeof window.WebMMuxer === 'object') {
      try {
        var supVp8 = await VideoEncoder.isConfigSupported({
          codec: 'vp8',
          width: w,
          height: h,
          bitrate: 800000,
          framerate: fps
        });
        if (supVp8 && supVp8.supported) {
          var wMuxer = new window.WebMMuxer.Muxer({
            target: new window.WebMMuxer.ArrayBufferTarget(),
            video: { codec: 'V_VP8', width: w, height: h, frameRate: fps }
          });
          var wEnc = new VideoEncoder({
            output: function (chunk, meta) { wMuxer.addVideoChunk(chunk, meta); },
            error: function () {}
          });
          wEnc.configure({ codec: 'vp8', width: w, height: h, bitrate: 800000, framerate: fps });
          for (var wf = 0; wf < totalFrames; wf++) {
            drawDemoScene(ctx, w, h, wf / fps, strings);
            var wFrame = new VideoFrame(canvas, { timestamp: Math.round((wf * 1000000) / fps) });
            wEnc.encode(wFrame, { keyFrame: wf % 24 === 0 });
            wFrame.close();
          }
          await wEnc.flush();
          wEnc.close();
          wMuxer.finalize();
          var webmName = strings.file.replace(/\.mp4$/, '.webm');
          return new File([wMuxer.target.buffer], webmName, { type: 'video/webm' });
        }
      } catch (_) {}
    }

    // Universal fallback: fast 3.5s real-time MediaRecorder demo clip
    return await new Promise(function (resolve, reject) {
      if (typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
        reject(new Error('Browser lacks canvas recording support'));
        return;
      }
      var stream = canvas.captureStream(24);
      var mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp8') ? 'video/webm;codecs=vp8' : 'video/webm';
      var rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 900000 });
      var chunks = [];
      rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      rec.onstop = function () {
        var blob = new Blob(chunks, { type: mime.split(';')[0] });
        resolve(new File([blob], strings.file.replace(/\.mp4$/, '.webm'), { type: 'video/webm' }));
      };
      rec.start();
      var startMs = performance.now();
      function step() {
        var elapsed = (performance.now() - startMs) / 1000;
        var simT = Math.min(10, elapsed * 2.5);
        drawDemoScene(ctx, w, h, simT, strings);
        if (elapsed < 4.0) {
          requestAnimationFrame(step);
        } else {
          rec.stop();
        }
      }
      step();
    });
  }

  function generateDemoSoundtrackFile(lang) {
    var fileMap = {
      en: 'demo_background_music.wav',
      de: 'hintergrundmusik_demo.wav',
      es: 'musica_fondo_demo.wav',
      pt: 'musica_fundo_demo.wav',
      lt: 'fonine_muzika_demo.wav'
    };
    var fname = fileMap[lang] || fileMap.en;
    var sr = 44100;
    var dur = 12;
    var numCh = 2;
    var len = sr * dur;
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

    // Warm 4-bar chord pad + gentle pluck beat (C - G - Am - F)
    var chords = [
      [261.63, 329.63, 392.00],
      [196.00, 293.66, 392.00],
      [220.00, 261.63, 329.63],
      [174.61, 261.63, 349.23]
    ];
    var offset = 44;
    for (var s = 0; s < len; s++) {
      var t = s / sr;
      var barIdx = Math.min(3, Math.floor(t / 3.0));
      var ch = chords[barIdx];
      var barT = t - barIdx * 3.0;
      var envBar = Math.sin(Math.min(1, barT * 2.5) * Math.PI * 0.5) * Math.min(1, (3.0 - barT) * 3.5);
      var masterFade = Math.min(1, t / 0.6) * Math.min(1, (dur - t) / 0.8);

      var pad = (
        Math.sin(2 * Math.PI * ch[0] * t) * 0.14 +
        Math.sin(2 * Math.PI * ch[1] * t) * 0.11 +
        Math.sin(2 * Math.PI * ch[2] * t) * 0.09
      ) * envBar;

      // Gentle rhythmic acoustic pulse every 0.5s
      var beatPhase = t % 0.5;
      var beatEnv = Math.exp(-beatPhase * 8.5);
      var arpFreq = ch[Math.floor((t * 2) % 3)] * 2;
      var pluck = Math.sin(2 * Math.PI * arpFreq * t) * 0.13 * beatEnv;

      var stereoWidener = Math.sin(2 * Math.PI * 0.35 * t) * 0.03;
      var l = (pad + pluck) * masterFade * (0.95 + stereoWidener);
      var r = (pad + pluck) * masterFade * (0.95 - stereoWidener);

      var il = Math.max(-1, Math.min(1, l));
      var ir = Math.max(-1, Math.min(1, r));
      dv.setInt16(offset, il < 0 ? il * 0x8000 : il * 0x7FFF, true);
      dv.setInt16(offset + 2, ir < 0 ? ir * 0x8000 : ir * 0x7FFF, true);
      offset += 4;
    }

    var blob = new Blob([ab], { type: 'audio/wav' });
    return new File([blob], fname, { type: 'audio/wav' });
  }

  ns.DemoGenerator = {
    generateDemoClipFile: generateDemoClipFile,
    generateDemoSoundtrackFile: generateDemoSoundtrackFile
  };
})(window.CLVideoEditor = window.CLVideoEditor || {});
