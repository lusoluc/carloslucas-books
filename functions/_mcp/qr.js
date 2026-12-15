/* ==========================================================================
   Local ISO/IEC 18004 QR Code Encoder (Byte Mode, ECC Level M & H, Versions 1-12)
   Zero dependencies, zero eval, zero network calls (shared logic with
   /scrum-tools/qr-generator/qr.js).
   ========================================================================== */

const EXP = new Array(512);
const LOG = new Array(256);
(function initGF() {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let j = 255; j < 512; j++) EXP[j] = EXP[j - 255];
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return EXP[LOG[a] + LOG[b]];
}

function rsGenerator(ecLen) {
  let poly = [1];
  for (let i = 0; i < ecLen; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsEncode(data, ecLen) {
  const gen = rsGenerator(ecLen);
  const res = data.slice().concat(new Array(ecLen).fill(0));
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return res.slice(data.length);
}

const VER_TABLES = {
  M: {
    1: [26, 10, 1, 16, 0, 0],
    2: [44, 16, 1, 28, 0, 0],
    3: [70, 26, 1, 44, 0, 0],
    4: [100, 18, 2, 32, 0, 0],
    5: [134, 24, 2, 43, 0, 0],
    6: [172, 16, 4, 27, 0, 0],
    7: [196, 18, 4, 31, 0, 0],
    8: [242, 22, 2, 38, 2, 39],
    9: [292, 22, 3, 36, 2, 37],
    10: [346, 26, 4, 43, 1, 44],
    11: [404, 30, 1, 50, 4, 51],
    12: [466, 22, 6, 36, 2, 37],
  },
  H: {
    1: [26, 17, 1, 9, 0, 0],
    2: [44, 28, 1, 16, 0, 0],
    3: [70, 22, 2, 13, 0, 0],
    4: [100, 16, 4, 9, 0, 0],
    5: [134, 22, 2, 11, 2, 12],
    6: [172, 28, 4, 15, 0, 0],
    7: [196, 26, 4, 13, 1, 14],
    8: [242, 26, 4, 14, 2, 15],
    9: [292, 24, 4, 12, 4, 13],
    10: [346, 28, 6, 15, 2, 16],
    11: [404, 24, 3, 12, 8, 13],
    12: [466, 28, 7, 14, 4, 15],
  },
};

const ALIGN_POS = {
  1: [],
  2: [6, 18],
  3: [6, 22],
  4: [6, 26],
  5: [6, 30],
  6: [6, 34],
  7: [6, 22, 38],
  8: [6, 24, 42],
  9: [6, 26, 46],
  10: [6, 28, 50],
  11: [6, 30, 54],
  12: [6, 32, 58],
};

function utf8Bytes(str) {
  return Array.from(new TextEncoder().encode(str));
}

function pickVersion(byteLen, ecc) {
  const tbl = VER_TABLES[ecc] || VER_TABLES.M;
  for (let v = 1; v <= 12; v++) {
    const spec = tbl[v];
    const dataCap = spec[2] * spec[3] + spec[4] * spec[5];
    const headerBits = 4 + (v < 10 ? 8 : 16);
    const availBytes = Math.floor((dataCap * 8 - headerBits) / 8);
    if (byteLen <= availBytes) return v;
  }
  return -1;
}

function buildCodewords(bytes, version, ecc) {
  const tbl = VER_TABLES[ecc] || VER_TABLES.M;
  const spec = tbl[version];
  const dataCap = spec[2] * spec[3] + spec[4] * spec[5];
  const bits = [];
  function pushBits(val, len) {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  }

  pushBits(4, 4);
  pushBits(bytes.length, version < 10 ? 8 : 16);
  for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

  const maxBits = dataCap * 8;
  const term = Math.min(4, maxBits - bits.length);
  pushBits(0, term);
  while (bits.length % 8 !== 0) bits.push(0);

  const data = [];
  for (let b = 0; b < bits.length; b += 8) {
    let byteVal = 0;
    for (let k = 0; k < 8; k++) byteVal = (byteVal << 1) | bits[b + k];
    data.push(byteVal);
  }
  const pad = [0xec, 0x11];
  let pi = 0;
  while (data.length < dataCap) {
    data.push(pad[pi % 2]);
    pi++;
  }

  const ecLen = spec[1];
  const blocks = [];
  const eccs = [];
  let offset = 0;
  const g1 = spec[2];
  const g1Len = spec[3];
  const g2 = spec[4];
  const g2Len = spec[5];
  for (let b1 = 0; b1 < g1; b1++) {
    const blk1 = data.slice(offset, offset + g1Len);
    offset += g1Len;
    blocks.push(blk1);
    eccs.push(rsEncode(blk1, ecLen));
  }
  for (let b2 = 0; b2 < g2; b2++) {
    const blk2 = data.slice(offset, offset + g2Len);
    offset += g2Len;
    blocks.push(blk2);
    eccs.push(rsEncode(blk2, ecLen));
  }

  const finalBytes = [];
  const maxDataLen = Math.max(g1Len, g2Len);
  for (let col = 0; col < maxDataLen; col++) {
    for (let r = 0; r < blocks.length; r++) {
      if (col < blocks[r].length) finalBytes.push(blocks[r][col]);
    }
  }
  for (let ec = 0; ec < ecLen; ec++) {
    for (let r2 = 0; r2 < eccs.length; r2++) {
      finalBytes.push(eccs[r2][ec]);
    }
  }
  return finalBytes;
}

function createMatrix(version) {
  const size = version * 4 + 17;
  const mat = [];
  const fixed = [];
  for (let r = 0; r < size; r++) {
    mat.push(new Array(size).fill(0));
    fixed.push(new Array(size).fill(false));
  }

  function setFixed(r, c, val) {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      mat[r][c] = val ? 1 : 0;
      fixed[r][c] = true;
    }
  }

  function placeFinder(top, left) {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const isSep = r === -1 || r === 7 || c === -1 || c === 7;
        const isDark =
          !isSep &&
          (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
        setFixed(top + r, left + c, isDark);
      }
    }
  }

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  const pos = ALIGN_POS[version];
  for (let i = 0; i < pos.length; i++) {
    for (let j = 0; j < pos.length; j++) {
      const ar = pos[i];
      const ac = pos[j];
      if (fixed[ar][ac]) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
          setFixed(ar + dr, ac + dc, dark);
        }
      }
    }
  }

  for (let t = 8; t < size - 8; t++) {
    setFixed(6, t, t % 2 === 0);
    setFixed(t, 6, t % 2 === 0);
  }

  setFixed(size - 8, 8, true);
  for (let f = 0; f < 9; f++) {
    if (!fixed[8][f]) {
      mat[8][f] = 0;
      fixed[8][f] = true;
    }
    if (!fixed[f][8]) {
      mat[f][8] = 0;
      fixed[f][8] = true;
    }
  }
  for (let f2 = 0; f2 < 8; f2++) {
    if (!fixed[8][size - 1 - f2]) {
      mat[8][size - 1 - f2] = 0;
      fixed[8][size - 1 - f2] = true;
    }
    if (f2 < 7 && !fixed[size - 1 - f2][8]) {
      mat[size - 1 - f2][8] = 0;
      fixed[size - 1 - f2][8] = true;
    }
  }

  if (version >= 7) {
    const verBits = version << 12;
    let rem = verBits;
    for (let b = 17; b >= 12; b--) {
      if ((rem >>> b) & 1) rem ^= 0x1f25 << (b - 12);
    }
    const vInfo = verBits | rem;
    for (let k = 0; k < 18; k++) {
      const bit = (vInfo >>> k) & 1;
      const vr = Math.floor(k / 3);
      const vc = size - 11 + (k % 3);
      setFixed(vr, vc, bit === 1);
      setFixed(vc, vr, bit === 1);
    }
  }

  return { size, mat, fixed };
}

function placeData(grid, codewords) {
  const size = grid.size;
  const mat = grid.mat;
  const fixed = grid.fixed;
  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  let dir = -1;

  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col--;
    for (let step = 0; step < size; step++) {
      const row = dir === -1 ? size - 1 - step : step;
      for (let dx = 0; dx < 2; dx++) {
        const c = col - dx;
        if (!fixed[row][c]) {
          let bit = 0;
          if (bitIdx < totalBits) {
            bit = (codewords[bitIdx >> 3] >>> (7 - (bitIdx & 7))) & 1;
            bitIdx++;
          }
          mat[row][c] = bit;
        }
      }
    }
    dir = -dir;
  }
}

function applyMaskAndFormat(grid, maskId, ecc) {
  const size = grid.size;
  const m = grid.mat.map((row) => row.slice());
  const fixed = grid.fixed;

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (fixed[r][c]) continue;
      let flip = false;
      if (maskId === 0) flip = (r + c) % 2 === 0;
      else if (maskId === 1) flip = r % 2 === 0;
      else if (maskId === 2) flip = c % 3 === 0;
      else if (maskId === 3) flip = (r + c) % 3 === 0;
      else if (maskId === 4) flip = (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      else if (maskId === 5) flip = ((r * c) % 2) + ((r * c) % 3) === 0;
      else if (maskId === 6) flip = (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      else if (maskId === 7) flip = (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      if (flip) m[r][c] ^= 1;
    }
  }

  const eccBits = ecc === 'H' ? 2 : 0;
  const fmtData = (eccBits << 3) | maskId;
  let rem = fmtData << 10;
  for (let b = 14; b >= 10; b--) {
    if ((rem >>> b) & 1) rem ^= 0x537 << (b - 10);
  }
  const fmt = ((fmtData << 10) | rem) ^ 0x5412;

  for (let i = 0; i < 6; i++) m[8][i] = (fmt >>> (14 - i)) & 1;
  m[8][7] = (fmt >>> 8) & 1;
  m[8][8] = (fmt >>> 7) & 1;
  m[7][8] = (fmt >>> 6) & 1;
  for (let j = 0; j < 6; j++) m[5 - j][8] = (fmt >>> (5 - j)) & 1;

  for (let k = 0; k < 7; k++) m[size - 1 - k][8] = (fmt >>> (14 - k)) & 1;
  for (let l = 0; l < 8; l++) m[8][size - 8 + l] = (fmt >>> (7 - l)) & 1;

  return m;
}

function penaltyScore(m) {
  const size = m.length;
  let score = 0;
  for (let r = 0; r < size; r++) {
    let runR = 1;
    let runC = 1;
    for (let c = 1; c < size; c++) {
      if (m[r][c] === m[r][c - 1]) {
        runR++;
        if (runR === 5) score += 3;
        else if (runR > 5) score += 1;
      } else {
        runR = 1;
      }
      if (m[c][r] === m[c - 1][r]) {
        runC++;
        if (runC === 5) score += 3;
        else if (runC > 5) score += 1;
      } else {
        runC = 1;
      }
    }
  }
  for (let r2 = 0; r2 < size - 1; r2++) {
    for (let c2 = 0; c2 < size - 1; c2++) {
      const v = m[r2][c2];
      if (v === m[r2][c2 + 1] && v === m[r2 + 1][c2] && v === m[r2 + 1][c2 + 1]) score += 3;
    }
  }
  let dark = 0;
  for (let r3 = 0; r3 < size; r3++) {
    for (let c3 = 0; c3 < size; c3++) if (m[r3][c3]) dark++;
  }
  const pct = (dark * 100) / (size * size);
  score += Math.floor(Math.abs(pct - 50) / 5) * 10;
  return score;
}

export function encodeQrMatrix(text, eccLevel = 'M') {
  let ecc = String(eccLevel || 'M').toUpperCase() === 'H' ? 'H' : 'M';
  const bytes = utf8Bytes(text);
  let version = pickVersion(bytes.length, ecc);
  if (version === -1 && ecc === 'H') {
    ecc = 'M';
    version = pickVersion(bytes.length, ecc);
  }
  if (version === -1) {
    throw new Error('Content too long for static QR v1-v12 encoder (max ~280 UTF-8 bytes).');
  }
  const codewords = buildCodewords(bytes, version, ecc);
  const grid = createMatrix(version);
  placeData(grid, codewords);

  let bestMat = null;
  let bestScore = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    const cand = applyMaskAndFormat(grid, mask, ecc);
    const sc = penaltyScore(cand);
    if (sc < bestScore) {
      bestScore = sc;
      bestMat = cand;
    }
  }
  return { matrix: bestMat, version, ecc, byteLength: bytes.length };
}

function safeHexColor(val, fallback) {
  const s = String(val || '').trim();
  return /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(s) ? s : fallback;
}

export function generateStaticQrSvg({ content, ecc = 'M', darkColor = '#1B2A4A', lightColor = '#FFFFFF' } = {}) {
  const text = String(content || '').trim();
  if (!text) {
    throw new Error('Parameter "content" must be a non-empty string (URL, text, email, or Wi-Fi string).');
  }
  const fg = safeHexColor(darkColor, '#1B2A4A');
  const bg = safeHexColor(lightColor, '#FFFFFF');
  const { matrix, version, ecc: usedEcc, byteLength } = encodeQrMatrix(text, ecc);
  const size = matrix.length;
  const quiet = 4;
  const total = size + quiet * 2;

  const paths = [];
  for (let r = 0; r < size; r++) {
    let runStart = -1;
    for (let c = 0; c <= size; c++) {
      const dark = c < size && matrix[r][c] === 1;
      if (dark && runStart === -1) {
        runStart = c;
      } else if (!dark && runStart !== -1) {
        paths.push(`M${runStart + quiet},${r + quiet}h${c - runStart}v1h-${c - runStart}z`);
        runStart = -1;
      }
    }
  }

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${total * 8}" height="${total * 8}" role="img" aria-label="Static QR code">` +
    `<rect width="100%" height="100%" fill="${bg}"/>` +
    `<path d="${paths.join('')}" fill="${fg}"/>` +
    `</svg>`;

  return {
    svg,
    qrVersion: version,
    modules: size,
    totalViewBox: total,
    ecc: usedEcc,
    byteLength,
    staticGuarantee: 'Direct encoding into SVG without redirect servers, expiry timers, or tracking pixels.',
    browserToolUrl: 'https://carloslucas.de/scrum-tools/qr-generator/',
  };
}
