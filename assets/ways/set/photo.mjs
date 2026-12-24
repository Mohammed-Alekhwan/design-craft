// What a photo file says about itself without being drawn: its size, so that the shelf is right before the photo has loaded, and its ground,
// if it certainly has one. null for a file that says nothing. A phone photo that lies on its side in the file counts as people see it.
import zlib from 'node:zlib';
const hex = a => '#' + [...a].map(n => n.toString(16).padStart(2, '0')).join('');

function png(b) {
  const w = b.readUInt32BE(16), h = b.readUInt32BE(20), deep = b[24], kind = b[25], parts = {}; let at = 8;
  while (at + 8 <= b.length) { const n = b.readUInt32BE(at), name = b.toString('latin1', at + 4, at + 8), body = b.subarray(at + 8, at + 8 + n); parts[name] = parts[name] ? Buffer.concat([parts[name], body]) : body; if (name === 'IDAT' && parts.IDAT.length > 4096 || name === 'IEND') break; at += 12 + n; }
  // the first corner: nothing stands before it, so every filter leaves it as it is
  let p = null; try { p = zlib.inflateSync(parts.IDAT, { finishFlush: zlib.constants.Z_SYNC_FLUSH }).subarray(1); } catch { }
  const step = deep === 16 ? 2 : 1, tr = parts.tRNS; let color = '', clear = !p || kind !== 3 && deep < 8;
  if (!clear) { if (kind === 3) { const i = p[0] >> 8 - deep; clear = tr?.[i] < 255; color = parts.PLTE && hex(parts.PLTE.subarray(i * 3, i * 3 + 3)); } else { const n = kind & 2 ? 3 : 1, c = Array.from({ length: n }, (_, i) => p[i * step]); clear = kind & 4 ? p[n * step] < 255 : !!tr; color = hex(n === 1 ? [c[0], c[0], c[0]] : c); } }
  return { w, h, flat: !clear, color: clear ? '' : color || '' };
}
function jpg(b) {
  let at = 2, turned = false;
  while (at + 9 < b.length) {
    if (b[at] !== 0xff) { at++; continue; } const m = b[at + 1]; if (m === 0xff || m === 0 || m >= 0xd0 && m <= 0xd9) { at += m === 0xff ? 1 : 2; continue; }
    if (m === 0xe1 && b.toString('latin1', at + 4, at + 8) === 'Exif') { const t = at + 10, le = b[t] === 0x49, u16 = i => le ? b.readUInt16LE(i) : b.readUInt16BE(i), dir = t + (le ? b.readUInt32LE(t + 4) : b.readUInt32BE(t + 4)); for (let i = 0, n = u16(dir); i < n; i++) if (u16(dir + 2 + i * 12) === 0x112) turned = u16(dir + 10 + i * 12) > 4; }
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) { const h = b.readUInt16BE(at + 5), w = b.readUInt16BE(at + 7); return { w: turned ? h : w, h: turned ? w : h, flat: true, color: '' }; }
    at += 2 + b.readUInt16BE(at + 2);
  }
  return null;
}
function webp(b) {
  const kind = b.toString('latin1', 12, 16); if (kind === 'VP8X') return { w: b.readUIntLE(24, 3) + 1, h: b.readUIntLE(27, 3) + 1, flat: !(b[20] & 16), color: '' };
  if (kind === 'VP8L') { const n = b.readUInt32LE(21); return { w: (n & 0x3fff) + 1, h: (n >>> 14 & 0x3fff) + 1, flat: !(n >>> 28 & 1), color: '' }; }
  return kind === 'VP8 ' ? { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff, flat: true, color: '' } : null;
}
function avif(b) {
  let w = 0, h = 0; for (let i = b.indexOf('ispe'); i > 0; i = b.indexOf('ispe', i + 4)) { const x = b.readUInt32BE(i + 8), y = b.readUInt32BE(i + 12); if (x * y > w * h) { w = x; h = y; } } if (!w) return null;
  const i = b.indexOf('irot'), turned = i > 0 && b[i + 4] & 1; return { w: turned ? h : w, h: turned ? w : h, flat: !b.includes('auxiliary:alpha'), color: '' };
}
export function facts(b) {
  try { const f = b[0] === 0x89 ? png(b) : b[0] === 0xff ? jpg(b) : b.toString('latin1', 8, 12) === 'WEBP' ? webp(b) : b.toString('latin1', 4, 8) === 'ftyp' ? avif(b) : null; return f && f.w > 0 && f.h > 0 ? f : null; } catch { return null; }
}
