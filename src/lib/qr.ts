/**
 * Tiny dependency-free QR encoder (byte mode, versions 1-10, error correction L/M).
 * Produces a boolean matrix that the UI renders as SVG.
 */

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

const mul = (a: number, b: number) => (a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]]);

function rsGenerator(degree: number) {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= mul(poly[j], 1);
      next[j + 1] ^= mul(poly[j], GF_EXP[i]);
    }
    poly = next;
  }
  return poly;
}

function rsEncode(data: number[], ecLen: number) {
  const gen = rsGenerator(ecLen);
  const res = new Array(ecLen).fill(0);
  for (const byte of data) {
    const factor = byte ^ res[0];
    res.shift();
    res.push(0);
    for (let i = 0; i < ecLen; i++) res[i] ^= mul(gen[i + 1], factor);
  }
  return res;
}

// [version][ecLevel L=0,M=1] -> [totalCodewords, ecPerBlock, group1Blocks, group1Data, group2Blocks, group2Data]
const RS_BLOCK: Record<number, Record<number, number[]>> = {
  1: { 0: [19, 7, 1, 19, 0, 0], 1: [16, 10, 1, 16, 0, 0] },
  2: { 0: [34, 10, 1, 34, 0, 0], 1: [28, 16, 1, 28, 0, 0] },
  3: { 0: [55, 15, 1, 55, 0, 0], 1: [44, 26, 1, 44, 0, 0] },
  4: { 0: [80, 20, 1, 80, 0, 0], 1: [64, 18, 2, 32, 0, 0] },
  5: { 0: [108, 26, 1, 108, 0, 0], 1: [86, 24, 2, 43, 0, 0] },
  6: { 0: [136, 18, 2, 68, 0, 0], 1: [108, 16, 4, 27, 0, 0] },
  7: { 0: [156, 20, 2, 78, 0, 0], 1: [124, 18, 4, 31, 0, 0] },
  8: { 0: [194, 24, 2, 97, 0, 0], 1: [154, 22, 2, 38, 2, 39] },
  9: { 0: [232, 30, 2, 116, 0, 0], 1: [182, 22, 3, 36, 2, 37] },
  10: { 0: [274, 18, 4, 68, 1, 69], 1: [216, 26, 4, 43, 1, 44] },
};

const ALIGNMENT: Record<number, number[]> = {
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
};

function bch15(data: number) {
  let d = data << 10;
  while (Math.floor(Math.log2(d)) >= 10) d ^= 0x537 << (Math.floor(Math.log2(d)) - 10);
  return ((data << 10) | d) ^ 0x5412;
}

export function encodeQR(text: string, ecLevel: 0 | 1 = 1) {
  const bytes = Array.from(new TextEncoder().encode(text));

  let version = 1;
  while (version <= 10) {
    const [, ecLen, g1, g1d, g2, g2d] = RS_BLOCK[version][ecLevel];
    void ecLen;
    const capacity = g1 * g1d + g2 * g2d;
    const lenBits = version < 10 ? 8 : 16;
    if (Math.ceil((4 + lenBits + bytes.length * 8) / 8) <= capacity) break;
    version++;
  }
  if (version > 10) throw new Error("QR payload too long");

  const [, ecLen, g1, g1d, g2, g2d] = RS_BLOCK[version][ecLevel];
  const totalData = g1 * g1d + g2 * g2d;
  const lenBits = version < 10 ? 8 : 16;

  const bits: number[] = [];
  const push = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };
  push(0b0100, 4);
  push(bytes.length, lenBits);
  bytes.forEach((b) => push(b, 8));
  push(0, Math.min(4, totalData * 8 - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);

  const data: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    data.push(parseInt(bits.slice(i, i + 8).join(""), 2));
  }
  const pad = [0xec, 0x11];
  let p = 0;
  while (data.length < totalData) data.push(pad[p++ % 2]);

  const blocks: number[][] = [];
  const ecBlocks: number[][] = [];
  let offset = 0;
  for (let i = 0; i < g1; i++) {
    const b = data.slice(offset, offset + g1d);
    offset += g1d;
    blocks.push(b);
    ecBlocks.push(rsEncode(b, ecLen));
  }
  for (let i = 0; i < g2; i++) {
    const b = data.slice(offset, offset + g2d);
    offset += g2d;
    blocks.push(b);
    ecBlocks.push(rsEncode(b, ecLen));
  }

  const finalBytes: number[] = [];
  const maxData = Math.max(...blocks.map((b) => b.length));
  for (let i = 0; i < maxData; i++) {
    for (const b of blocks) if (i < b.length) finalBytes.push(b[i]);
  }
  for (let i = 0; i < ecLen; i++) {
    for (const b of ecBlocks) finalBytes.push(b[i]);
  }

  const size = version * 4 + 17;
  const modules: (boolean | null)[][] = Array.from({ length: size }, () => Array(size).fill(null));

  const setFinder = (r: number, c: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const rr = r + dr;
        const cc = c + dc;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        const inRing =
          (dr >= 0 && dr <= 6 && (dc === 0 || dc === 6)) ||
          (dc >= 0 && dc <= 6 && (dr === 0 || dr === 6)) ||
          (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4);
        modules[rr][cc] = inRing;
      }
    }
  };
  setFinder(0, 0);
  setFinder(0, size - 7);
  setFinder(size - 7, 0);

  for (let i = 8; i < size - 8; i++) {
    const v = i % 2 === 0;
    if (modules[6][i] === null) modules[6][i] = v;
    if (modules[i][6] === null) modules[i][6] = v;
  }

  const align = ALIGNMENT[version];
  for (const r of align) {
    for (const c of align) {
      if (modules[r][c] !== null) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          modules[r + dr][c + dc] = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
        }
      }
    }
  }

  modules[size - 8][8] = true;

  const reserved = (r: number, c: number) =>
    (r === 8 && (c < 9 || c >= size - 8)) || (c === 8 && (r < 9 || r >= size - 7));

  const mask = (r: number, c: number) => (r + c) % 2 === 0;

  let bitIdx = 0;
  const allBits: number[] = [];
  finalBytes.forEach((b) => {
    for (let i = 7; i >= 0; i--) allBits.push((b >> i) & 1);
  });

  let up = true;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (let i = 0; i < size; i++) {
      const row = up ? size - 1 - i : i;
      for (let k = 0; k < 2; k++) {
        const c = col - k;
        if (modules[row][c] !== null || reserved(row, c)) continue;
        const bit = bitIdx < allBits.length ? allBits[bitIdx++] === 1 : false;
        modules[row][c] = mask(row, c) ? !bit : bit;
      }
    }
    up = !up;
  }

  const formatBits = bch15((ecLevel === 0 ? 0b01 : 0b00) << 3);
  for (let i = 0; i < 15; i++) {
    const bit = ((formatBits >> i) & 1) === 1;
    if (i < 6) modules[i][8] = bit;
    else if (i < 8) modules[i + 1][8] = bit;
    else if (i === 8) modules[8][7] = bit;
    else modules[8][14 - i] = bit;

    if (i < 8) modules[8][size - 1 - i] = bit;
    else modules[size - 15 + i][8] = bit;
  }

  return modules.map((row) => row.map((v) => v === true));
}
