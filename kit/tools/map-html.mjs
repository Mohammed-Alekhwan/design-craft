// design-craft: a street map of one place as a single piece of HTML, to paste into a page. It needs no server and no other
// file, takes the colors of the page and stays sharp. The streets come from OpenStreetMap, once, while you build.
//
//   design-craft kit map --lat 18.2164 --lon 42.5053 --name "Low Tide" --html map.html
//   design-craft kit map --in map.json --name "Low Tide" --html map.html       from a map fetched before, without a network
//
//   --zoom 1.3    metres per pixel: 0.8 is close, 2 shows more of the town
//   --names 9     how many street names at most (0: none)
//   --pin head.svg   a drawing of your own that stands on the place
//   --dark        for a dark page: light streets on dark ground
//   --credit "Map: © OpenStreetMap contributors"      the line under the map. It may be translated, never left out
// Colors: --map-land --map-street --map-water --map-green --map-name --map-pin. Without them it mixes them from --paper, --ink and --accent.
// Height: set block-size on .kit-map. The pin stays in the middle at every width.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : d; };
const out = opt('html'), name = opt('name', ''), m = +opt('zoom', 1.3), most = +opt('names', 9), dark = args.includes('--dark'), credit = opt('credit', 'Map: © OpenStreetMap contributors');
if (!(m >= .4 && m <= 4)) { console.error('kit map: --zoom goes from 0.4 to 4'); process.exit(2); }
let file = opt('in');
if (file && !fs.existsSync(file)) { console.error(`kit map: there is no file ${file}`); process.exit(2); }
if (!file) {
  const lat = opt('lat'), lon = opt('lon'); if (!lat || !lon) { console.error('kit map: --lat and --lon, please, or --in map.json'); process.exit(2); }
  // asked once: the answer is kept for a month in the temporary folder, so trying colors and sizes sends nothing again
  const kept = path.join(os.tmpdir(), `design-craft-map-${(+lat).toFixed(5)}_${(+lon).toFixed(5)}.json`), known = fs.existsSync(kept) && Date.now() - fs.statSync(kept).mtimeMs < 30 * 864e5;
  file = opt('out', kept);
  if (known) { if (file !== kept) { fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true }); fs.copyFileSync(kept, file); } console.log('The streets are still here from last time: nothing was sent.'); }
  const r = known ? { status: 0 } : spawnSync(process.execPath, [fileURLToPath(new URL('../assets/components/fx-map/bake.mjs', import.meta.url)), '--lat', lat, '--lon', lon, '--out', file], { stdio: ['ignore', 'ignore', 'inherit'], windowsHide: true });
  if (r.status !== 0) process.exit(r.status || 1);
  if (!known && file !== kept) fs.copyFileSync(file, kept);
}
const map = JSON.parse(fs.readFileSync(file, 'utf8')), px = n => +(n * m).toFixed(2), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
if (!map.box) { console.error('kit map: this file is not a map made with "kit map"'); process.exit(2); }

// Street names: straight text at the middle of the straightest piece of the street, which every browser and every script can draw.
const read = d => { const n = d.match(/-?\d+(?:\.\d+)?/g).map(Number), p = [[n[0], n[1]]]; for (let i = 2; i + 1 < n.length; i += 2) { const q = p.at(-1); p.push([q[0] + n[i], q[1] + n[i + 1]]); } return p; };
const at = (p, s) => { for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (s <= l && l) return [0, 1].map(k => p[i - 1][k] + (p[i][k] - p[i - 1][k]) * s / l); s -= l; } return p.at(-1); };
const size = 13 * m, tag = 17 * m, wide = (s, f) => [...s].length * f * (/[\u0600-\u06ff]/.test(s) ? .46 : .56);
let own = ''; const tall = 56 * m;
if (opt('pin')) {
  if (!fs.existsSync(opt('pin'))) { console.error(`kit map: there is no file ${opt('pin')}`); process.exit(2); }
  const s = fs.readFileSync(opt('pin'), 'utf8'), box = s.match(/viewBox="([^"]+)"/), size = box ? box[1].trim().split(/[\s,]+/).map(Number) : ['width', 'height'].map(k => parseFloat((s.match(new RegExp(`<svg[^>]*\\b${k}="([\\d.]+)`)) || [])[1])).reduce((a, v) => [...a, v], [0, 0]);
  if (!/<svg/.test(s) || size.length !== 4 || !size.every(Number.isFinite)) { console.error('kit map: --pin needs an SVG drawing with a viewBox'); process.exit(2); }
  if (/<script|\son\w+\s*=|<foreignObject|(?:href|src)\s*=\s*["']\s*(?:https?:|\/\/|javascript:)/i.test(s)) { console.error('kit map: the drawing holds a script or loads something from elsewhere'); process.exit(2); }
  const w = tall * size[2] / size[3]; own = `<svg x="${(-w / 2).toFixed(1)}" y="${(-tall - 4 * m).toFixed(1)}" width="${w.toFixed(1)}" height="${tall.toFixed(1)}" viewBox="${size.join(' ')}">${s.slice(s.indexOf('>', s.indexOf('<svg')) + 1, s.lastIndexOf('</svg>'))}</svg>`;
}
const taken = [{ x: 0, y: (own ? -46 : -26) * m, w: Math.max((own ? 76 : 40) * m, wide(name, tag) + 24 * m), h: (own ? 116 : 76) * m }], shown = new Set(), names = [];
for (const l of (map.labels || []).map(l => ({ ...l, p: read(l.d) })).map(l => ({ ...l, c: at(l.p, l.len / 2) })).sort((a, b) => ({ major: 0, street: 1 }[a.cls] ?? 2) - ({ major: 0, street: 1 }[b.cls] ?? 2) || Math.hypot(...a.c) - Math.hypot(...b.c))) {
  const w = wide(l.name, size); if (names.length >= most || shown.has(l.name) || w > l.len * 1.05) continue;
  const a = at(l.p, Math.max(0, l.len / 2 - w / 2)), z = at(l.p, Math.min(l.len, l.len / 2 + w / 2)); let r = Math.atan2(z[1] - a[1], z[0] - a[0]); if (Math.cos(r) < 0) r += Math.PI;
  const mid = [(a[0] + z[0]) / 2, (a[1] + z[1]) / 2], b = { x: mid[0], y: mid[1], w: Math.abs(Math.cos(r)) * w + size * 1.6, h: Math.abs(Math.sin(r)) * w + size * 1.6 };
  if (taken.some(t => Math.abs(t.x - b.x) * 2 < t.w + b.w && Math.abs(t.y - b.y) * 2 < t.h + b.h)) continue;
  taken.push(b); shown.add(l.name); names.push(`<text transform="translate(${mid.map(v => v.toFixed(0)).join(' ')}) rotate(${(r * 180 / Math.PI).toFixed(1)})" dy="${px(4.5)}">${esc(l.name)}</text>`);
}
const [bx, by, bw, bh] = map.box, area = (k, c) => map[k] ? `<path class="${c}" d="${map[k]}"/>` : '', line = (k, c, w) => map[k] ? `<path class="line ${c}" stroke-width="${px(w)}" d="${map[k]}"/>` : '';
const tone = dark
  ? { land: 'color-mix(in oklab, var(--ink, #f2f2ee) 7%, var(--paper, #14171a))', street: 'color-mix(in oklab, var(--ink, #f2f2ee) 26%, var(--paper, #14171a))' }
  : { land: 'color-mix(in oklab, var(--ink, #14171a) 9%, var(--paper, #fff))', street: 'color-mix(in oklab, #fff 70%, var(--paper, #fff))' };
const html = `<!-- Street map, made with design-craft. Data © OpenStreetMap contributors, ODbL: keep the credit line. -->
<figure class="kit-map">
<style>
.kit-map { --land: var(--map-land, ${tone.land}); --street: var(--map-street, ${tone.street}); margin: 0; block-size: clamp(320px, 56vh, 560px); display: grid; grid-template-rows: minmax(0, 1fr) auto; }
.kit-map > svg { inline-size: 100%; block-size: 100%; min-block-size: 0; display: block; background: var(--land); direction: ltr; }
.kit-map .line { fill: none; stroke: var(--street); stroke-linecap: round; stroke-linejoin: round; }
.kit-map .land { fill: var(--land); } .kit-map .plaza { fill: var(--street); }
.kit-map .water { fill: var(--map-water, color-mix(in oklab, #3f8fc0 38%, var(--land))); } .kit-map .water.line { fill: none; stroke: var(--map-water, color-mix(in oklab, #3f8fc0 38%, var(--land))); }
.kit-map .green { fill: var(--map-green, color-mix(in oklab, #5a9a4e 26%, var(--land))); }
.kit-map .rail { stroke: color-mix(in oklab, var(--ink, #14171a) 34%, var(--land)); }
.kit-map text { fill: var(--map-name, var(--ink, #14171a)); stroke: var(--land); stroke-linejoin: round; paint-order: stroke; text-anchor: middle; direction: ltr; unicode-bidi: plaintext; }
.kit-map .names { font-size: ${px(13)}px; stroke-width: ${px(3.5)}px; } .kit-map .here { font-size: ${px(17)}px; font-weight: 700; stroke-width: ${px(6)}px; }
.kit-map .pin { fill: var(--map-pin, var(--accent, #c8321f)); stroke: var(--paper, #fff); stroke-width: ${px(3)}px; }
.kit-map figcaption { font-size: 12px; padding: 6px 0; color: var(--muted, inherit); }
</style>
<svg role="img" aria-label="${esc(name ? `Street map: ${name}` : 'Street map')}" viewBox="${-450 * m} ${-260 * m} ${900 * m} ${520 * m}" preserveAspectRatio="xMidYMid slice">
<rect class="land" x="${bx}" y="${by}" width="${bw}" height="${bh}"/>${area('sea', 'water')}${area('land', 'land')}${area('green', 'green')}${area('plaza', 'plaza')}${area('water', 'water')}
${line('stream', 'water', 1.5)}${line('canal', 'water', 4)}${line('river', 'water', 7)}${line('path', 'path', 1)}${line('rail', 'rail', 1.5)}${line('tram', 'rail', 1)}${line('minor', '', 2.4)}${line('street', '', 5)}${line('major', '', 8)}
<g class="names">${names.join('')}</g>
<circle class="pin" r="${px(own ? 6 : 10)}"/>${own}${name ? `<text class="here" y="${px(own ? -70 : -20)}">${esc(name)}</text>` : ''}
</svg>
<figcaption>${esc(credit)}</figcaption>
<script>(function (f) { var s = f.querySelector('svg'), fit = function () { var w = s.clientWidth, h = s.clientHeight, m = Math.min(${m}, ${bw} / w, ${bh} / h); if (!w || !h) return; s.setAttribute('viewBox', [-w * m / 2, -h * m / 2, w * m, h * m].join(' ')); var r = s.getBoundingClientRect(); s.querySelectorAll('.names text').forEach(function (t) { t.style.visibility = ''; var b = t.getBoundingClientRect(); if (b.left < r.left + 4 || b.right > r.right - 4 || b.top < r.top + 4 || b.bottom > r.bottom - 4) t.style.visibility = 'hidden'; }); }; fit(); if (window.ResizeObserver) new ResizeObserver(fit).observe(s); })(document.currentScript.parentNode);</script>
</figure>
`;
// Which streets run by the pin? An address on another one means that one of the two is wrong.
const dist = p => Math.min(...p.slice(1).map((q, i) => { const [x, y] = p[i], dx = q[0] - x, dy = q[1] - y, t = Math.max(0, Math.min(1, -(x * dx + y * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x + t * dx, y + t * dy); }));
const by_ = new Map(); for (const l of map.near || (map.labels || []).map(l => ({ name: l.name, m: dist(read(l.d)) }))) by_.set(l.name, Math.min(by_.get(l.name) ?? Infinity, l.m));
const close = [...by_].sort((a, b) => a[1] - b[1]).slice(0, 3).map(([n, d]) => `${n} (${Math.round(d)} m)`).join(', ');
if (!out) { console.error('kit map: --html map.html, please'); process.exit(2); }
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true }); fs.writeFileSync(out, html);
console.log(`${close ? `Named streets nearest to the pin: ${close}. If the address names another one, ask which of the two is right: people walk to the pin.\n` : ''}${out}  ${(html.length / 1024).toFixed(0)} KB, ${names.length} street names. Paste it where the map belongs. Without a script the map still shows, only larger or smaller.\nBeside it: the address as text and a link such as https://www.google.com/maps/search/?api=1&query=${map.place ? `${map.place.lat},${map.place.lon}` : '<lat>,<lon>'}`);
