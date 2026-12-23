// Reads the PNG files Chrome captures (8-bit RGB or RGBA) without dependencies.
import { inflateSync } from "node:zlib";

/** Size and pixels. at(x, y) is [r, g, b]. */
export function readPng(file) {
  const width = file.readUInt32BE(16), height = file.readUInt32BE(20), n = { 2: 3, 6: 4 }[file[25]];
  if (file[24] !== 8 || !n || file[28]) throw new Error("a PNG format this cannot read");
  const parts = [];
  for (let at = 8; at < file.length; ) {
    const size = file.readUInt32BE(at);
    if (file.toString("latin1", at + 4, at + 8) === "IDAT") parts.push(file.subarray(at + 8, at + 8 + size));
    at += size + 12;
  }
  const raw = inflateSync(Buffer.concat(parts)), row = width * n, data = Buffer.alloc(row * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (row + 1)], from = y * (row + 1) + 1, to = y * row;
    for (let i = 0; i < row; i++) {
      const a = i >= n ? data[to + i - n] : 0, b = y ? data[to + i - row] : 0, c = i >= n && y ? data[to + i - row - n] : 0;
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      const guess = [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][filter];
      data[to + i] = raw[from + i] + guess;
    }
  }
  return { width, height, key: (x, y) => { const i = y * row + x * n; return (data[i] << 16) | (data[i + 1] << 8) | data[i + 2]; }, at: (x, y) => { const i = Math.floor(y) * row + Math.floor(x) * n; return [data[i], data[i + 1], data[i + 2]]; } };
}

const light = ([r, g, b]) => { const [x, y, z] = [r, g, b].map((v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * x + 0.7152 * y + 0.0722 * z; };
export const contrast = (p, q) => { const [a, b] = [light(p), light(q)].sort((m, n) => n - m); return (a + 0.05) / (b + 0.05); };

/** The contrast between the most common colour in a box (its background) and the colour farthest from it (its text). */
export function contrastIn(png, [left, top, right, bottom], scale) {
  const count = new Map();
  const [x0, y0, x1, y1] = [Math.max(0, Math.ceil(left * scale)), Math.max(0, Math.ceil(top * scale)), Math.min(png.width, Math.floor(right * scale)), Math.min(png.height, Math.floor(bottom * scale))];
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const k = png.key(x, y); count.set(k, (count.get(k) ?? 0) + 1); }
  const colors = [...count].sort((p, q) => q[1] - p[1]).map(([k]) => [k >> 16, (k >> 8) & 255, k & 255]);
  return colors.length ? Math.max(...colors.map((c) => contrast(colors[0], c))) : 0;
}
