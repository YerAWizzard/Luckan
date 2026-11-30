// Genererar appikoner (PNG) utan externa beroenden: en röd kalenderlucka med guldstjärna.
// Kör: npm run icons
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const outDir = path.resolve(import.meta.dirname, '..', 'web', 'public', 'icons');
fs.mkdirSync(outDir, { recursive: true });

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const NAVY = hex('#0f1d33');
const RED = hex('#a4161a');
const RED_DARK = hex('#7d1015');
const CREAM = hex('#fbf3e4');
const GOLD = hex('#d6a425');

function roundRect(x, y, x0, y0, x1, y1, r) {
  const cx = Math.min(Math.max(x, x0 + r), x1 - r);
  const cy = Math.min(Math.max(y, y0 + r), y1 - r);
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
}

const star = (() => {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? 1 : 0.45;
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return pts;
})();
function inPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Färg i punkt (u,v) i 0..1. scale < 1 krymper motivet (för maskable-ikoner med säker zon). */
function sample(u, v, scale, rounded) {
  if (rounded && !roundRect(u, v, 0, 0, 1, 1, 0.22)) return null;
  const x = (u - 0.5) / scale + 0.5;
  const y = (v - 0.5) / scale + 0.5;
  let c = NAVY;
  const door = [0.22, 0.16, 0.78, 0.86];
  if (roundRect(x, y, door[0], door[1], door[2], door[3], 0.07)) {
    c = y > 0.5 ? RED_DARK.map((d, i) => Math.round(d + (RED[i] - d) * (1 - (y - 0.5) * 1.2))) : RED;
    const inner = [door[0] + 0.05, door[1] + 0.05, door[2] - 0.05, door[3] - 0.05];
    const onEdge =
      roundRect(x, y, inner[0], inner[1], inner[2], inner[3], 0.04) && !roundRect(x, y, inner[0] + 0.018, inner[1] + 0.018, inner[2] - 0.018, inner[3] - 0.018, 0.03);
    const along = (x + y) * 40;
    if (onEdge && Math.floor(along) % 2 === 0) c = CREAM;
    if ((x - 0.66) ** 2 + (y - 0.55) ** 2 < 0.035 ** 2) c = GOLD;
    const sx = (x - 0.5) / 0.15;
    const sy = (y - 0.4) / 0.15;
    if (inPoly(sx, sy, star)) c = GOLD;
  }
  return c;
}

function render(size, { scale = 1, rounded = false } = {}) {
  const ss = 3;
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let py = 0; py < size; py++) {
    raw[py * (size * 4 + 1)] = 0;
    for (let px = 0; px < size; px++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < ss; sy++)
        for (let sx = 0; sx < ss; sx++) {
          const c = sample((px + (sx + 0.5) / ss) / size, (py + (sy + 0.5) / ss) / size, scale, rounded);
          if (c) {
            r += c[0];
            g += c[1];
            b += c[2];
            a += 255;
          }
        }
      const n = ss * ss;
      const o = py * (size * 4 + 1) + 1 + px * 4;
      const cov = a / 255 || 1;
      raw[o] = Math.round(r / cov);
      raw[o + 1] = Math.round(g / cov);
      raw[o + 2] = Math.round(b / cov);
      raw[o + 3] = Math.round(a / n);
    }
  }
  return png(size, size, raw);
}

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(w, h, raw) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const targets = [
  ['icon-192.png', 192, { rounded: true }],
  ['icon-512.png', 512, { rounded: true }],
  ['icon-maskable-512.png', 512, { scale: 0.8 }],
  ['apple-touch-icon.png', 180, {}],
];
for (const [name, size, opts] of targets) {
  fs.writeFileSync(path.join(outDir, name), render(size, opts));
  console.log(`Skapade ${name}`);
}
