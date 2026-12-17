/**
 * Identifierar filtyp utifrån filens innehåll (magiska bytes) i stället för filnamn eller
 * klientens Content-Type. SVG och HTML tillåts inte eftersom de kan innehålla skript.
 */
export interface SniffResult {
  kind: 'image' | 'audio';
  mime: string;
  ext: string;
  width?: number;
  height?: number;
}

function ascii(buf: Buffer, start: number, len: number) {
  return buf.subarray(start, start + len).toString('latin1');
}

function jpegSize(buf: Buffer): { width: number; height: number } | undefined {
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) {
      i++;
      continue;
    }
    const marker = buf[i + 1];
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      i += 2;
      continue;
    }
    const len = buf.readUInt16BE(i + 2);
    const isSof = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (isSof) return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    i += 2 + len;
  }
  return undefined;
}

function webpSize(buf: Buffer): { width: number; height: number } | undefined {
  const chunk = ascii(buf, 12, 4);
  if (chunk === 'VP8 ' && buf.length >= 30) return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
  if (chunk === 'VP8L' && buf.length >= 25) {
    const b = buf.readUInt32LE(21);
    return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
  }
  if (chunk === 'VP8X' && buf.length >= 30) return { width: buf.readUIntLE(24, 3) + 1, height: buf.readUIntLE(27, 3) + 1 };
  return undefined;
}

/** Videoformat utifrån innehållet. M4A (samma behållare som MP4) räknas inte som video. */
export function sniffVideo(buf: Buffer): 'mp4' | 'mov' | 'webm' | null {
  if (buf.length < 16) return null;
  if (buf.readUInt32BE(0) === 0x1a45dfa3) return buf.subarray(0, 64).includes('webm') ? 'webm' : null;
  if (ascii(buf, 4, 4) !== 'ftyp') return null;
  const brand = ascii(buf, 8, 4);
  if (brand === 'qt  ') return 'mov';
  return /^(isom|iso[2-9]|mp4[12]|avc1|M4V |dash)$/.test(brand) ? 'mp4' : null;
}

/** MP4/MOV med ett videospår: någon hdlr-ruta har hanterartypen vide (hdlr + 12 byte). */
function hasVideoTrack(buf: Buffer): boolean {
  for (let i = buf.indexOf('hdlr'); i >= 0 && i + 16 <= buf.length; i = buf.indexOf('hdlr', i + 4)) if (ascii(buf, i + 12, 4) === 'vide') return true;
  return false;
}

export function sniffFile(buf: Buffer): SniffResult | null {
  if (buf.length < 16) return null;
  // Tysta, loopande filmer som scenbakgrund (lucka 19): lagras som kind image med mime video/*, eftersom tabellen media saknar kind video (ingen migrering).
  const film = sniffVideo(buf);
  if (film === 'mp4' && hasVideoTrack(buf)) return { kind: 'image', mime: 'video/mp4', ext: 'mp4' };
  if (film === 'webm') return { kind: 'image', mime: 'video/webm', ext: 'webm' };
  if (buf.readUInt32BE(0) === 0x89504e47 && ascii(buf, 12, 4) === 'IHDR') {
    return { kind: 'image', mime: 'image/png', ext: 'png', width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { kind: 'image', mime: 'image/jpeg', ext: 'jpg', ...jpegSize(buf) };
  }
  if (ascii(buf, 0, 4) === 'RIFF' && ascii(buf, 8, 4) === 'WEBP') {
    return { kind: 'image', mime: 'image/webp', ext: 'webp', ...webpSize(buf) };
  }
  if (ascii(buf, 0, 6) === 'GIF87a' || ascii(buf, 0, 6) === 'GIF89a') {
    return { kind: 'image', mime: 'image/gif', ext: 'gif', width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
  }
  if (ascii(buf, 0, 3) === 'ID3' || (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0)) {
    return { kind: 'audio', mime: 'audio/mpeg', ext: 'mp3' };
  }
  if (ascii(buf, 0, 4) === 'OggS') return { kind: 'audio', mime: 'audio/ogg', ext: 'ogg' };
  if (ascii(buf, 0, 4) === 'RIFF' && ascii(buf, 8, 4) === 'WAVE') return { kind: 'audio', mime: 'audio/wav', ext: 'wav' };
  if (ascii(buf, 4, 4) === 'ftyp') {
    const brand = ascii(buf, 8, 4);
    if (brand.startsWith('M4A') || brand === 'isom' || brand === 'mp42' || brand === 'dash') return { kind: 'audio', mime: 'audio/mp4', ext: 'm4a' };
  }
  return null;
}
