/* ==========================================================================
   Local ISO/IEC 18004 QR Code Encoder (Byte Mode, ECC Level M & H, Versions 1-12)
   Zero dependencies, zero eval, zero network calls.
   ========================================================================== */
(function (root) {
  'use strict';

  // GF(256) tables with primitive polynomial 0x11d
  var EXP = new Array(512);
  var LOG = new Array(256);
  (function initGF() {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (var j = 255; j < 512; j++) EXP[j] = EXP[j - 255];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  function rsGenerator(ecLen) {
    var poly = [1];
    for (var i = 0; i < ecLen; i++) {
      var next = new Array(poly.length + 1).fill(0);
      var factor = EXP[i];
      for (var j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecLen) {
    var gen = rsGenerator(ecLen);
    var res = data.slice().concat(new Array(ecLen).fill(0));
    for (var i = 0; i < data.length; i++) {
      var coef = res[i];
      if (coef !== 0) {
        for (var j = 0; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  // Version tables: [totalCodewords, ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data]
  var VER_TABLES = {
    M: {
      1:  [26,  10, 1, 16, 0, 0],
      2:  [44,  16, 1, 28, 0, 0],
      3:  [70,  26, 1, 44, 0, 0],
      4:  [100, 18, 2, 32, 0, 0],
      5:  [134, 24, 2, 43, 0, 0],
      6:  [172, 16, 4, 27, 0, 0],
      7:  [196, 18, 4, 31, 0, 0],
      8:  [242, 22, 2, 38, 2, 39],
      9:  [292, 22, 3, 36, 2, 37],
      10: [346, 26, 4, 43, 1, 44],
      11: [404, 30, 1, 50, 4, 51],
      12: [466, 22, 6, 36, 2, 37]
    },
    H: {
      1:  [26,  17, 1, 9,  0, 0],
      2:  [44,  28, 1, 16, 0, 0],
      3:  [70,  22, 2, 13, 0, 0],
      4:  [100, 16, 4, 9,  0, 0],
      5:  [134, 22, 2, 11, 2, 12],
      6:  [172, 28, 4, 15, 0, 0],
      7:  [196, 26, 4, 13, 1, 14],
      8:  [242, 26, 4, 14, 2, 15],
      9:  [292, 24, 4, 12, 4, 13],
      10: [346, 28, 6, 15, 2, 16],
      11: [404, 24, 3, 12, 8, 13],
      12: [466, 28, 7, 14, 4, 15]
    }
  };

  var ALIGN_POS = {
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
    12: [6, 32, 58]
  };

  function utf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') {
      return Array.prototype.slice.call(new TextEncoder().encode(str));
    }
    var out = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c < 128) out.push(c);
      else if (c < 2048) out.push(192 | (c >> 6), 128 | (c & 63));
      else out.push(224 | (c >> 12), 128 | ((c >> 6) & 63), 128 | (c & 63));
    }
    return out;
  }

  function pickVersion(byteLen, ecc) {
    var tbl = VER_TABLES[ecc] || VER_TABLES.M;
    for (var v = 1; v <= 12; v++) {
      var spec = tbl[v];
      var dataCap = spec[2] * spec[3] + spec[4] * spec[5];
      var headerBits = 4 + (v < 10 ? 8 : 16);
      var availBytes = Math.floor((dataCap * 8 - headerBits) / 8);
      if (byteLen <= availBytes) return v;
    }
    return -1;
  }

  function buildCodewords(bytes, version, ecc) {
    var tbl = VER_TABLES[ecc] || VER_TABLES.M;
    var spec = tbl[version];
    var dataCap = spec[2] * spec[3] + spec[4] * spec[5];
    var bits = [];
    function pushBits(val, len) {
      for (var i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    }

    // Mode 0100 (Byte)
    pushBits(4, 4);
    pushBits(bytes.length, version < 10 ? 8 : 16);
    for (var i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

    var maxBits = dataCap * 8;
    var term = Math.min(4, maxBits - bits.length);
    pushBits(0, term);
    while (bits.length % 8 !== 0) bits.push(0);

    var data = [];
    for (var b = 0; b < bits.length; b += 8) {
      var byteVal = 0;
      for (var k = 0; k < 8; k++) byteVal = (byteVal << 1) | bits[b + k];
      data.push(byteVal);
    }
    var pad = [0xec, 0x11];
    var pi = 0;
    while (data.length < dataCap) {
      data.push(pad[pi % 2]);
      pi++;
    }

    // Split into blocks & compute ECC
    var ecLen = spec[1];
    var blocks = [];
    var eccs = [];
    var offset = 0;
    var g1 = spec[2], g1Len = spec[3], g2 = spec[4], g2Len = spec[5];
    for (var b1 = 0; b1 < g1; b1++) {
      var blk1 = data.slice(offset, offset + g1Len);
      offset += g1Len;
      blocks.push(blk1);
      eccs.push(rsEncode(blk1, ecLen));
    }
    for (var b2 = 0; b2 < g2; b2++) {
      var blk2 = data.slice(offset, offset + g2Len);
      offset += g2Len;
      blocks.push(blk2);
      eccs.push(rsEncode(blk2, ecLen));
    }

    // Interleave data + ECC
    var finalBytes = [];
    var maxDataLen = Math.max(g1Len, g2Len);
    for (var col = 0; col < maxDataLen; col++) {
      for (var r = 0; r < blocks.length; r++) {
        if (col < blocks[r].length) finalBytes.push(blocks[r][col]);
      }
    }
    for (var ec = 0; ec < ecLen; ec++) {
      for (var r2 = 0; r2 < eccs.length; r2++) {
        finalBytes.push(eccs[r2][ec]);
      }
    }
    return finalBytes;
  }

  function createMatrix(version) {
    var size = version * 4 + 17;
    var mat = [];
    var fixed = [];
    for (var r = 0; r < size; r++) {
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
      for (var r = -1; r <= 7; r++) {
        for (var c = -1; c <= 7; c++) {
          var isSep = r === -1 || r === 7 || c === -1 || c === 7;
          var isDark = !isSep && (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
          setFixed(top + r, left + c, isDark);
        }
      }
    }

    placeFinder(0, 0);
    placeFinder(0, size - 7);
    placeFinder(size - 7, 0);

    // Alignment patterns
    var pos = ALIGN_POS[version];
    for (var i = 0; i < pos.length; i++) {
      for (var j = 0; j < pos.length; j++) {
        var ar = pos[i], ac = pos[j];
        if (fixed[ar][ac]) continue;
        for (var dr = -2; dr <= 2; dr++) {
          for (var dc = -2; dc <= 2; dc++) {
            var dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
            setFixed(ar + dr, ac + dc, dark);
          }
        }
      }
    }

    // Timing patterns
    for (var t = 8; t < size - 8; t++) {
      setFixed(6, t, t % 2 === 0);
      setFixed(t, 6, t % 2 === 0);
    }

    // Dark module & reserve format info
    setFixed(size - 8, 8, true);
    for (var f = 0; f < 9; f++) {
      if (!fixed[8][f]) { mat[8][f] = 0; fixed[8][f] = true; }
      if (!fixed[f][8]) { mat[f][8] = 0; fixed[f][8] = true; }
    }
    for (var f2 = 0; f2 < 8; f2++) {
      if (!fixed[8][size - 1 - f2]) { mat[8][size - 1 - f2] = 0; fixed[8][size - 1 - f2] = true; }
      if (f2 < 7 && !fixed[size - 1 - f2][8]) { mat[size - 1 - f2][8] = 0; fixed[size - 1 - f2][8] = true; }
    }

    // Reserve version info for version >= 7
    if (version >= 7) {
      var verBits = version << 12;
      var rem = verBits;
      for (var b = 17; b >= 12; b--) {
        if ((rem >>> b) & 1) rem ^= (0x1f25 << (b - 12));
      }
      var vInfo = verBits | rem;
      for (var k = 0; k < 18; k++) {
        var bit = (vInfo >>> k) & 1;
        var vr = Math.floor(k / 3);
        var vc = size - 11 + (k % 3);
        setFixed(vr, vc, bit === 1);
        setFixed(vc, vr, bit === 1);
      }
    }

    return { size: size, mat: mat, fixed: fixed };
  }

  function placeData(grid, codewords) {
    var size = grid.size;
    var mat = grid.mat;
    var fixed = grid.fixed;
    var bitIdx = 0;
    var totalBits = codewords.length * 8;
    var dir = -1;

    for (var col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      for (var step = 0; step < size; step++) {
        var row = dir === -1 ? size - 1 - step : step;
        for (var dx = 0; dx < 2; dx++) {
          var c = col - dx;
          if (!fixed[row][c]) {
            var bit = 0;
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
    var size = grid.size;
    var m = grid.mat.map(function (row) { return row.slice(); });
    var fixed = grid.fixed;

    for (var r = 0; r < size; r++) {
      for (var c = 0; c < size; c++) {
        if (fixed[r][c]) continue;
        var flip = false;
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

    // Format info: ECC M = 00 (0), ECC H = 10 (2) + maskId (3 bits)
    var eccBits = ecc === 'H' ? 2 : 0;
    var fmtData = (eccBits << 3) | maskId;
    var rem = fmtData << 10;
    for (var b = 14; b >= 10; b--) {
      if ((rem >>> b) & 1) rem ^= (0x537 << (b - 10));
    }
    var fmt = ((fmtData << 10) | rem) ^ 0x5412;

    for (var i = 0; i < 6; i++) m[8][i] = (fmt >>> (14 - i)) & 1;
    m[8][7] = (fmt >>> 8) & 1;
    m[8][8] = (fmt >>> 7) & 1;
    m[7][8] = (fmt >>> 6) & 1;
    for (var j = 0; j < 6; j++) m[5 - j][8] = (fmt >>> (5 - j)) & 1;

    for (var k = 0; k < 7; k++) m[size - 1 - k][8] = (fmt >>> (14 - k)) & 1;
    for (var l = 0; l < 8; l++) m[8][size - 8 + l] = (fmt >>> (7 - l)) & 1;

    return m;
  }

  function penaltyScore(m) {
    var size = m.length;
    var score = 0;
    // Rule 1: 5+ consecutive same color in row/col
    for (var r = 0; r < size; r++) {
      var runR = 1, runC = 1;
      for (var c = 1; c < size; c++) {
        if (m[r][c] === m[r][c - 1]) { runR++; if (runR === 5) score += 3; else if (runR > 5) score += 1; } else runR = 1;
        if (m[c][r] === m[c - 1][r]) { runC++; if (runC === 5) score += 3; else if (runC > 5) score += 1; } else runC = 1;
      }
    }
    // Rule 2: 2x2 blocks
    for (var r2 = 0; r2 < size - 1; r2++) {
      for (var c2 = 0; c2 < size - 1; c2++) {
        var v = m[r2][c2];
        if (v === m[r2][c2 + 1] && v === m[r2 + 1][c2] && v === m[r2 + 1][c2 + 1]) score += 3;
      }
    }
    // Rule 4: dark ratio
    var dark = 0;
    for (var r3 = 0; r3 < size; r3++) for (var c3 = 0; c3 < size; c3++) if (m[r3][c3]) dark++;
    var pct = (dark * 100) / (size * size);
    score += Math.floor(Math.abs(pct - 50) / 5) * 10;
    return score;
  }

  function encodeQR(text, eccLevel) {
    var ecc = eccLevel === 'H' ? 'H' : 'M';
    var bytes = utf8Bytes(text);
    var version = pickVersion(bytes.length, ecc);
    if (version === -1 && ecc === 'H') {
      ecc = 'M';
      version = pickVersion(bytes.length, ecc);
    }
    if (version === -1) {
      throw new Error('URL too long (max ~280 characters)');
    }
    var codewords = buildCodewords(bytes, version, ecc);
    var grid = createMatrix(version);
    placeData(grid, codewords);

    var bestMat = null;
    var bestScore = Infinity;
    for (var mask = 0; mask < 8; mask++) {
      var cand = applyMaskAndFormat(grid, mask, ecc);
      var sc = penaltyScore(cand);
      if (sc < bestScore) {
        bestScore = sc;
        bestMat = cand;
      }
    }
    bestMat.eccLevel = ecc;
    return bestMat;
  }

  root.LOCAL_QR = { encode: encodeQR };
})(typeof window !== 'undefined' ? window : globalThis);
