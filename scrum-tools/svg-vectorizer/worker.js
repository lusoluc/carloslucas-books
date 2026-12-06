/* Local Image-to-SVG Web Worker powered by visioncortex VTracer 1.0.0 (MIT/Apache-2.0) */
'use strict';

let wasmPromise = null;

function loadWasm() {
  if (!wasmPromise) {
    wasmPromise = (async function () {
      const resp = await fetch('./vtracer.wasm');
      if (!resp.ok) {
        throw new Error('Failed to load vtracer.wasm (HTTP ' + resp.status + ')');
      }
      const bytes = await resp.arrayBuffer();
      const mod = await WebAssembly.instantiate(bytes, {});
      return mod.instance.exports;
    })();
  }
  return wasmPromise;
}

function removeOuterBackground(rgba, width, height, tolerance) {
  const total = width * height;
  if (total === 0) return { removed: false, bgHex: null };

  const samples = [
    [0, 0],
    [width - 1, 0],
    [0, height - 1],
    [width - 1, height - 1],
    [width >> 1, 0],
    [width >> 1, height - 1],
    [0, height >> 1],
    [width - 1, height >> 1]
  ];

  let transparentCount = 0;
  const opaqueSamples = [];
  for (let i = 0; i < samples.length; i++) {
    const idx = (samples[i][1] * width + samples[i][0]) * 4;
    if (rgba[idx + 3] < 128) {
      transparentCount++;
    } else {
      opaqueSamples.push([rgba[idx], rgba[idx + 1], rgba[idx + 2]]);
    }
  }

  // Already has transparent borders -> preserve native transparency
  if (transparentCount >= 3 || opaqueSamples.length < 4) {
    return { removed: false, bgHex: null };
  }

  // Pick the sample color that has the most close neighbors among border samples
  const matchThr = Math.max(tolerance, 30);
  const matchThrSq = matchThr * matchThr * 3;
  let bestIdx = 0;
  let bestCount = 0;
  for (let i = 0; i < opaqueSamples.length; i++) {
    let count = 0;
    const a = opaqueSamples[i];
    for (let j = 0; j < opaqueSamples.length; j++) {
      const b = opaqueSamples[j];
      const dr = a[0] - b[0];
      const dg = a[1] - b[1];
      const db = a[2] - b[2];
      if (dr * dr + dg * dg + db * db <= matchThrSq) count++;
    }
    if (count > bestCount) {
      bestCount = count;
      bestIdx = i;
    }
  }

  // Require at least half of border samples to share the background color
  if (bestCount < 4) {
    return { removed: false, bgHex: null };
  }

  // Average the matching border samples for accurate bg estimate
  const ref = opaqueSamples[bestIdx];
  let sumR = 0, sumG = 0, sumB = 0, cnt = 0;
  for (let j = 0; j < opaqueSamples.length; j++) {
    const b = opaqueSamples[j];
    const dr = ref[0] - b[0];
    const dg = ref[1] - b[1];
    const db = ref[2] - b[2];
    if (dr * dr + dg * dg + db * db <= matchThrSq) {
      sumR += b[0];
      sumG += b[1];
      sumB += b[2];
      cnt++;
    }
  }
  const bgR = Math.round(sumR / cnt);
  const bgG = Math.round(sumG / cnt);
  const bgB = Math.round(sumB / cnt);

  const tolSq = tolerance * tolerance * 3;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  function trySeed(x, y) {
    const p = y * width + x;
    if (visited[p]) return;
    const idx = p * 4;
    if (rgba[idx + 3] < 128) {
      visited[p] = 1;
      queue[tail++] = p;
      return;
    }
    const dr = rgba[idx] - bgR;
    const dg = rgba[idx + 1] - bgG;
    const db = rgba[idx + 2] - bgB;
    if (dr * dr + dg * dg + db * db <= tolSq) {
      visited[p] = 1;
      queue[tail++] = p;
    }
  }

  for (let x = 0; x < width; x++) {
    trySeed(x, 0);
    trySeed(x, height - 1);
  }
  for (let y = 1; y < height - 1; y++) {
    trySeed(0, y);
    trySeed(width - 1, y);
  }

  let cleared = 0;
  while (head < tail) {
    const p = queue[head++];
    const idx = p * 4;
    if (rgba[idx + 3] !== 0) {
      rgba[idx + 3] = 0;
      cleared++;
    }
    const x = p % width;
    const y = (p - x) / width;

    if (x > 0) trySeed(x - 1, y);
    if (x + 1 < width) trySeed(x + 1, y);
    if (y > 0) trySeed(x, y - 1);
    if (y + 1 < height) trySeed(x, y + 1);
  }

  const hex = '#' +
    bgR.toString(16).padStart(2, '0') +
    bgG.toString(16).padStart(2, '0') +
    bgB.toString(16).padStart(2, '0');

  return { removed: cleared > 0, bgHex: hex.toUpperCase() };
}

function buildConfigString(opts) {
  const lines = [];
  if (opts.preset) lines.push('preset=' + opts.preset);
  if (opts.clustering) lines.push('clustering=' + opts.clustering);
  if (opts.hierarchical) lines.push('hierarchical=' + opts.hierarchical);
  if (opts.mode) lines.push('mode=' + opts.mode);
  if (opts.filterSpeckle !== undefined) lines.push('filter_speckle=' + opts.filterSpeckle);
  if (opts.colorPrecision !== undefined) lines.push('color_precision=' + opts.colorPrecision);
  if (opts.layerDifference !== undefined) lines.push('layer_difference=' + opts.layerDifference);
  if (opts.cornerThreshold !== undefined) lines.push('corner_threshold=' + opts.cornerThreshold);
  if (opts.lengthThreshold !== undefined) lines.push('length_threshold=' + opts.lengthThreshold);
  if (opts.spliceThreshold !== undefined) lines.push('splice_threshold=' + opts.spliceThreshold);
  if (opts.simplify !== undefined && Number(opts.simplify) > 0) {
    lines.push('simplify=' + opts.simplify);
  } else {
    lines.push('simplify=0');
  }
  if (opts.pathPrecision !== undefined) lines.push('path_precision=' + opts.pathPrecision);
  if (opts.maxColors !== undefined && Number(opts.maxColors) > 0) {
    lines.push('max_colors=' + opts.maxColors);
  } else {
    lines.push('max_colors=0');
  }
  lines.push('optimize=' + (opts.optimize !== undefined ? opts.optimize : 2));
  if (opts.binaryThreshold !== undefined) lines.push('binary_threshold=' + opts.binaryThreshold);
  if (opts.binaryAdaptive) {
    lines.push('binary_adaptive=true');
    if (opts.binaryAdaptiveT !== undefined) lines.push('binary_adaptive_t=' + opts.binaryAdaptiveT);
  } else {
    lines.push('binary_adaptive=false');
  }
  return lines.join('\n') + '\n';
}

function postProcessSvg(svg, width, height, opts) {
  // Ensure viewBox exists so SVG scales crisply everywhere
  if (!/\bviewBox\s*=/.test(svg)) {
    svg = svg.replace(/<svg\b([^>]*)>/, function (m, attrs) {
      return '<svg' + attrs + ' viewBox="0 0 ' + width + ' ' + height + '">';
    });
  }

  // Optional currentColor for single-color B&W icons
  if (opts.currentColor && opts.clustering === 'bw') {
    svg = svg.replace(/\bfill="(?!none\b)[^"]*"/g, 'fill="currentColor"');
  }

  // Count vector primitives
  const shapeMatches = svg.match(/<(path|polygon|rect|circle|ellipse)\b/g);
  const pathCount = shapeMatches ? shapeMatches.length : 0;

  // Extract palette swatches sorted by frequency
  const colorCounts = Object.create(null);
  const fillRe = /\bfill="(#[0-9A-Fa-f]{3,8}|currentColor)"/g;
  let match;
  while ((match = fillRe.exec(svg)) !== null) {
    const col = match[1] === 'currentColor' ? 'currentColor' : match[1].toUpperCase();
    colorCounts[col] = (colorCounts[col] || 0) + 1;
  }
  const colors = Object.keys(colorCounts)
    .sort(function (a, b) { return colorCounts[b] - colorCounts[a]; })
    .slice(0, 24);

  const svgBytes = new TextEncoder().encode(svg).length;
  return { svg: svg, pathCount: pathCount, colors: colors, svgBytes: svgBytes };
}

self.onmessage = async function (ev) {
  const msg = ev.data || {};
  const id = msg.id;

  if (msg.type === 'warmup') {
    try {
      await loadWasm();
      self.postMessage({ id: id, type: 'ready', ok: true });
    } catch (err) {
      self.postMessage({ id: id, type: 'ready', ok: false, error: String(err && err.message || err) });
    }
    return;
  }

  if (msg.type === 'trace') {
    const t0 = performance.now();
    try {
      const wasm = await loadWasm();
      const width = msg.width | 0;
      const height = msg.height | 0;
      const opts = msg.options || {};
      const rgba = new Uint8Array(msg.pixels);

      let bgInfo = { removed: false, bgHex: null };
      if (opts.removeBg && opts.clustering !== 'bw') {
        bgInfo = removeOuterBackground(rgba, width, height, Number(opts.bgTolerance) || 28);
      }

      const cfgStr = buildConfigString(opts);
      const cfgBytes = new TextEncoder().encode(cfgStr);

      const pPtr = wasm.alloc(rgba.length);
      const cPtr = wasm.alloc(cfgBytes.length);
      if (!pPtr || !cPtr) {
        if (pPtr) wasm.dealloc(pPtr, rgba.length);
        if (cPtr) wasm.dealloc(cPtr, cfgBytes.length);
        throw new Error('WASM memory allocation failed (try a smaller max size).');
      }

      let rc = 1;
      let outText = '';
      try {
        new Uint8Array(wasm.memory.buffer, pPtr, rgba.length).set(rgba);
        new Uint8Array(wasm.memory.buffer, cPtr, cfgBytes.length).set(cfgBytes);
        rc = wasm.trace_rgba(pPtr, width, height, cPtr, cfgBytes.length);
        const rPtr = wasm.result_ptr();
        const rLen = wasm.result_len();
        outText = new TextDecoder().decode(new Uint8Array(wasm.memory.buffer, rPtr, rLen));
      } finally {
        wasm.dealloc(pPtr, rgba.length);
        wasm.dealloc(cPtr, cfgBytes.length);
      }

      if (rc !== 0) {
        throw new Error(outText || 'Vectorization failed.');
      }

      const post = postProcessSvg(outText, width, height, opts);
      const ms = Math.round(performance.now() - t0);

      self.postMessage({
        id: id,
        type: 'result',
        ok: true,
        svg: post.svg,
        pathCount: post.pathCount,
        colors: post.colors,
        svgBytes: post.svgBytes,
        ms: ms,
        width: width,
        height: height,
        bgRemoved: bgInfo.removed,
        bgHex: bgInfo.bgHex
      });
    } catch (err) {
      self.postMessage({
        id: id,
        type: 'result',
        ok: false,
        error: String(err && err.message || err)
      });
    }
  }
};
