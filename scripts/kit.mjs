// design-craft kit: finds, shows, copies and runs the ready-made parts in ../kit.
// The parts and tools come from taste-skill 2.6 by Leonxlnx (MIT). This file is only the way in.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { common, group } from '../assets/ways/drawing.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), kit = path.join(here, '..', 'kit');
const waits = '<script>/* Safari: later scripts wait for the stylesheets */</script>', early = `After the last stylesheet in <head>, put this line, or Safari runs the script before anything has its size:\n${waits}\n`;
const fail = t => { console.error('design-craft kit: ' + t); process.exit(2); };
const parts = JSON.parse(fs.readFileSync(path.join(kit, 'parts.json'), 'utf8'));
const where = f => path.join(kit, f);
const commands = ['photos', 'type', 'icons', 'map'];   // belong to a photo, type, icon or map entry, and run like a tool
const tools = Object.fromEntries(parts.filter(p => p.type === 'tool').map(p => [p.id.replace(/^tool:/, ''), p]));

// ---------- find
const stop = new Set('a an and are as at be but by can do for from have i in into is it its me my of on or our show shows so some that the their them they this to us use want we what when which who with you your page site website section'.split(' '));
const stem = w => w.length > 4 ? w.replace(/(ies)$/, 'y').replace(/(ing|ed|es|s)$/, '') : w;
const split = s => String(s).toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ').split(' ').filter(w => w && !stop.has(w)).map(stem);
function find(query, type, limit = 10) {
  const q = [...new Set(split(query))]; if (type && !parts.some(p => p.type === type)) fail(`there is no type "${type}". Types: ${[...new Set(parts.map(p => p.type))].join(', ')}`);
  if (!q.length && type) return parts.filter(p => p.type === type).sort((x, y) => (y.grade || 3) - (x.grade || 3));
  if (!q.length) fail('find what? For example: design-craft kit find "compare two photos"');
  const docs = parts.filter(p => !type || p.type === type).map(p => ({ p, a: split(p.for), b: split(p.id), c: split(p.does) }));
  const rare = Object.fromEntries(q.map(w => [w, Math.log(1 + docs.length / (1 + docs.filter(d => d.a.includes(w) || d.b.includes(w) || d.c.includes(w)).length))]));
  const near = (list, w) => list.includes(w) ? 1 : w.length > 3 && list.some(x => x.length > 3 && (x.startsWith(w) || w.startsWith(x))) ? .6 : 0;
  return docs.map(d => { let s = 0, hits = 0; for (const w of q) { const v = Math.max(near(d.a, w) * 3, near(d.b, w) * 3, near(d.c, w) * 2); if (v) { hits++; s += v * rare[w]; } } const all = [d.a, d.b, d.c].some(l => l.length && ` ${l.join(' ')} `.includes(` ${q.join(' ')} `));
    return { ...d, s: s * (hits / q.length) ** .7 * (.7 + .1 * (d.p.grade || 3)) * (all ? 1.5 : 1) * (d.p.type === 'guide' ? .6 : 1) }; })
    .filter(d => d.s > 0).sort((x, y) => y.s - x.s).slice(0, limit).map(d => d.p);
}
const row = p => `  ${p.id.padEnd(34)} ${p.does}${p.watch ? ` Watch: ${p.watch}` : ''}`;

// ---------- every file a part loads
const text = /\.(html?|css|m?js|json|svg)$/i;
function closure(files) {
  const seen = new Set(), todo = [...files], missing = [];
  while (todo.length) {
    const f = path.posix.normalize(todo.pop().replace(/\\/g, '/')); if (seen.has(f)) continue;
    const full = where(f); if (f.startsWith('..') || !fs.existsSync(full)) { missing.push(f); continue; }
    if (fs.statSync(full).isDirectory()) { for (const n of fs.readdirSync(full)) todo.push(`${f}/${n}`); continue; }
    seen.add(f); const dir = path.posix.dirname(f);
    if (/\.woff2$/.test(f) && fs.existsSync(where(`${dir}/OFL.txt`))) todo.push(`${dir}/OFL.txt`);
    if (/^assets\/three\//.test(f)) todo.push('assets/three/vendor/LICENSE');
    if (!text.test(f) || fs.statSync(full).size > 3e6) continue;
    const src = fs.readFileSync(full, 'utf8');
    for (const m of src.matchAll(/(?:srcset|imagesrcset)\s*=\s*["']([^"']+)/gi)) for (const u of m[1].split(',')) {
      const ref = u.trim().split(/\s+/)[0], next = path.posix.normalize(`${dir}/${ref}`); if (/\.[a-z0-9]{2,5}$/i.test(ref) && !/^([a-z]+:|\/)/i.test(ref) && !next.startsWith('..') && fs.existsSync(where(next))) todo.push(next);
    }
    for (const m of src.matchAll(/(?:src|href|poster|data-src)\s*=\s*["']([^"'#?]+)|url\(\s*["']?([^"')#?]+)|(?:from|import)\s*\(?\s*["'](\.[^"']+)["']|new URL\(\s*["']([^"']+)["']/gi)) {
      const ref = (m[1] || m[2] || m[3] || m[4]).trim(); if (/^([a-z]+:|\/|data:|\$|\{|<)/i.test(ref) || !/\.[a-z0-9]{2,5}$/i.test(ref)) continue;
      const next = path.posix.normalize(`${dir}/${ref}`); if (!next.startsWith('..') && fs.existsSync(where(next))) todo.push(next);
    }
  }
  return { files: [...seen].sort(), missing };
}
// The entries name files as KIT/..., tools as "node KIT/tools/x.mjs". Say it the way this command works.
const plain = s => s.replace(/TASTE_SKILL_RECENT=off /g, '').replace(/node KIT\/(?:scripts|tools)\/([a-z-]+)\.mjs/g, 'design-craft kit $1').replace(/(^|[\s;:(,])((?:photos|type|sign|rates|button|share|chart|draw|icons|effects|ground|gradient|paint|poster|cast|ink|mascot|aperture))\.mjs (?=[a-z-])/g, '$1design-craft kit $2 ').replace(/KIT\//g, kit.replace(/\\/g, '/') + '/');
const get = id => parts.find(p => p.id === id) || parts.find(p => p.id.split(':').pop() === id) || fail(`there is no part "${id}". Search with: design-craft kit find "<what it should do>"`);

function show(id) {
  const p = get(id);
  console.log(`${p.id}  (${p.type}, graded ${p.grade} of 5)\n${p.does}\n\nUse:   ${plain(p.use)}${p.watch ? `\nWatch: ${plain(p.watch)}` : ''}\nFiles, in ${kit.replace(/\\/g, '/')}/:`);
  for (const f of p.files) console.log('  ' + f);
  if (!['tool', 'photo', 'icon', 'guide'].includes(p.type)) console.log(`Copy it with everything it loads: design-craft kit take ${p.id} --to <folder of the page>`);
}
// A small page beside a taken part that shows it running: markup, links and script in the right order, ready to copy from.
function sample(p, root) {
  const name = p.id.split(':').pop(), put = (head, body, script) => { const f = `sample-${name}.html`; if (!fs.existsSync(path.join(root, f))) fs.writeFileSync(path.join(root, f), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Sample: ${name}</title>
<!-- 1. the page's own colors and letters: put the output of "design-craft styles take" here -->
<style>:root { --paper: #fff; --ink: #14171a; --accent: #0b5c4a; --on: #fff; --muted: #565c63; }
body { margin: 0; padding: 5vw; background: var(--paper); color: var(--ink); font: 17px/1.5 system-ui, sans-serif; }</style>
<!-- 2. what the part needs -->
<link rel="stylesheet" href="page.css">
${head}
${waits}
</head><body><main data-kit>
${body.trim()}
</main>
${script ? `<script type="module">\n${script}\n</script>` : ''}</body></html>
`); return f; };
  if (p.type === 'component') { const d = `assets/components/${name}`; return put(`<link rel="stylesheet" href="assets/components/base.css">\n<link rel="stylesheet" href="${d}/component.css">`, fs.readFileSync(where(`${d}/component.html`), 'utf8').replace(/="(fx-[a-z-]+\/[^"]+\.\w+)"/g, '="assets/components/$1"'), `import start from './${d}/component.js';\ndocument.querySelectorAll('main .cx').forEach(root => start(root));`); }
  if (p.type === 'ui') { const d = `assets/ui/${name}`; if (!fs.existsSync(where(`${d}/fragment.html`))) return; return put(`<link rel="stylesheet" href="assets/ui/base.css">\n<link rel="stylesheet" href="${d}/fragment.css">`, fs.readFileSync(where(`${d}/fragment.html`), 'utf8'), `import ui from './assets/ui/ui.js';\nui.startAll(document);`); }
  const demo = p.files.find(f => /\/demo\.html$|\/demo\/[^/]+\.html$/.test(f)); if (demo) return demo;
  // Everything else whose instructions are the markup itself, unless it needs a picture of yours.
  // "{ the list, see coffee-mill.json }": the sample holds that file
  const code = p.use.replace(/ data-three-poster="[^"]*"/, '').replace(/\{ the list, see ([\w.-]+) \}/, (s, f) => fs.readFileSync(where(p.files.find(x => x.endsWith('/' + f))), 'utf8').trim()); if (!/^<[^]*>\s*$/.test(code) || /[\w-]+\.(jpg|jpeg|png|webp|html)\b/.test(code)) return;
  const heads = [...code.matchAll(/<link [^>]+>|<script src=[^>]+><\/script>/g)].map(m => m[0]), body = heads.reduce((s, h) => s.replace(h, ''), code).replace(/>words</i, '><div><h1>A headline on it</h1><p>One sentence of text, to see whether it can be read.</p></div><');
  return put(`<style>[data-fx], .ground, [class^="bg-"] { min-height: 70vh; padding: 6vw; display: grid; align-content: center; }</style>\n${heads.join('\n')}`, body, '');
}
// A page section is cut out of its sample page together with only its own rules, in the page's colors and letters.
function section(p, to, more) {
  const root = path.join(path.resolve(to), 'design-kit'), name = path.basename(p.piece, '.html'); fs.mkdirSync(root, { recursive: true });
  const file = path.join(root, `${name}.html`); if (fs.existsSync(file)) fail(`${file.replace(/\\/g, '/')} is there already. Delete or rename it first`);
  const dress = { bg: 'var(--paper, #fff)', ink: 'var(--ink, #14171a)', accent: 'var(--accent, #0b5c4a)', 'on-accent': 'var(--on, #fff)', display: 'var(--display, inherit)', text: 'var(--text, inherit)', weight: '600' };
  const args = Object.entries(dress).filter(([k]) => !more.includes(`--${k}`)).flatMap(([k, v]) => [`--${k}`, v]);
  const r = spawnSync(process.execPath, [where('tools/section/take.mjs'), where('assets'), p.piece, '--out', root, ...args, ...more, '--quiet'], { encoding: 'utf8', windowsHide: true }); if (r.status !== 0 || !fs.existsSync(file)) fail('that did not work: ' + (r.stderr || r.stdout || '').trim().split('\n').filter(l => /Error/.test(l)).slice(0, 1));
  // Pictures are named from the page's folder, so that the piece can be pasted as it is.
  const code = fs.readFileSync(file, 'utf8').replace(/(?<=["'(\s,])img\/(?=[\w.-]+\.(?:webp|jpe?g|png|svg|avif|mp4|webm))/g, 'design-kit/img/'); fs.writeFileSync(file, code);
  const pics = [...new Set([...code.matchAll(/design-kit\/img\/([\w.-]+)/g)].map(m => m[1]))];
  fs.writeFileSync(path.join(root, `sample-${name}.html`), `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Sample: ${name}</title><base href="../">\n<!-- the page's own colors and letters: put the output of "design-craft styles take" here -->\n<style>:root { --paper: #fff; --ink: #14171a; --accent: #0b5c4a; --on: #fff; }\nbody { margin: 0; background: var(--paper); color: var(--ink); font: 17px/1.5 system-ui, sans-serif; }</style></head><body>\n${code}\n</body></html>\n`);
  fs.copyFileSync(path.join(here, '..', 'licenses', 'taste-skill-MIT.txt'), path.join(root, 'LICENSE.txt'));
  console.log(`In ${root.replace(/\\/g, '/')}:\n  ${name}.html  ${Math.round(code.length / 1024)} KB, the section to paste${pics.length ? `, with ${pics.length} sample photos in img/` : ''}\n  sample-${name}.html  to look at it (opens with a double click)\n\nUse:   Paste the whole file ${name}.html into the page where the section belongs. It reads --paper, --ink, --accent, --on, --display and --text of the page and changes nothing else.${p.watch ? `\nWatch: ${plain(p.watch)}` : ''}\nMore:  --width 1080px --gutter 28px (as the rest of the page), --header 64px (height of a fixed header), --weight 700, --motion\n${/<script/.test(code) ? early : ''}Then replace every sample word, name, figure, photo and form address. For Arabic set dir="rtl" on the page and translate the words the script writes. Keep LICENSE.txt.`);
}
function take(id, to, more = []) {
  const p = get(id); if (p.piece) return section(p, to || fail('where to? Add --to <folder of the page>'), more); if (['photo', 'icon', 'guide'].includes(p.type)) return show(id); if (p.type === 'tool') fail(`${id} is a tool. Run it: design-craft kit ${p.id.replace(/^tool:/, '')} --help`);
  if (!to) fail('where to? Add --to <folder of the page>');
  const root = path.join(path.resolve(to), 'design-kit'); const { files, missing } = closure(['page.css', ...p.files]); let size = 0, kept = 0;
  for (const f of files) {
    const out = path.join(root, f); size += fs.statSync(where(f)).size;
    if (fs.existsSync(out)) { if (!fs.readFileSync(out).equals(fs.readFileSync(where(f)))) kept++; continue; } // never overwrite what was changed for this page
    fs.mkdirSync(path.dirname(out), { recursive: true }); fs.copyFileSync(where(f), out);
  }
  const page = sample(p, root);
  fs.mkdirSync(root, { recursive: true }); fs.copyFileSync(path.join(here, '..', 'licenses', 'taste-skill-MIT.txt'), path.join(root, 'LICENSE.txt'));
  console.log(`${files.length} files, ${Math.round(size / 1024)} KB, in ${root.replace(/\\/g, '/')}`);
  for (const f of files.slice(0, 40)) console.log('  design-kit/' + f); if (files.length > 40) console.log(`  and ${files.length - 40} more`);
  if (kept) console.log(`  ! ${kept} files were there already with changes, and stay as they are.`);
  if (missing.length) console.log('  ! not found: ' + missing.join(', '));
  console.log(`\n${page ? `Running example to copy from: design-kit/${page} (open it over http)\n` : ''}Use:   ${plain(p.use).replace(/(^|[^\w/.])(\.\/)?(assets|scripts|library)\//g, '$1$2design-kit/$3/')}${p.watch ? `\nWatch: ${plain(p.watch)}` : ''}\nLink design-kit/page.css before the part's own CSS: it gives the part the colors and letters of the page. ${files.some(f => /\.m?js$/.test(f)) ? early : ''}Then replace every sample word, name and figure. Keep LICENSE.txt with the files.`);
}
// Icons and brand marks from the kit's own files, without a network.
function icons(rest) {
  if (['--help', '-h'].includes(rest[0])) return console.log(`design-craft kit icons truck "shopping bag" whatsapp    which icons match, without a network
design-craft kit icons truck whatsapp --to icons      copies them as SVG files
Not among them? Any other Lucide icon or brand mark, from cdn.jsdelivr.net:
design-craft kit icons online fetch ui:calendar-plus --out icons      (icons online --help lists more)`);
  if (rest[0] === 'online') return run('icons', rest.slice(1));
  const to = opt('--to'), dir = where('assets/icons/demo'), index = JSON.parse(fs.readFileSync(where('assets/icons/index.json'), 'utf8')); rest = a;
  const all = [...index.ui.map(u => ({ file: `ui-${u.id}.svg`, id: u.id, kind: 'line icon', tags: u.tags })), ...index.apps.map(u => ({ file: `${u.id}.svg`, id: u.id, kind: 'brand mark', tags: [...(u.tags || []), u.name.toLowerCase()] })), ...index.files.map(u => ({ file: `${u.id}.svg`, id: u.id, kind: 'file type', tags: [...(u.tags || []), ...(u.ext || [])] }))].filter(i => fs.existsSync(path.join(dir, i.file)));
  if (!rest.length) { const tags = {}; for (const i of all.filter(i => i.kind === 'line icon')) for (const t of i.tags || []) tags[t] = (tags[t] || 0) + 1; return console.log(`${all.length} icons without a network. Search: design-craft kit icons truck "shopping bag" whatsapp    Copy: add --to <folder>\nGroups of line icons: ${Object.entries(tags).sort((x, y) => y[1] - x[1]).slice(0, 40).map(([t]) => t).join(', ')}`); }
  const picked = [];
  for (const w of rest) {
    const q = w.toLowerCase().trim(), slug = q.replace(/^ui[-:]/, '').replace(/[^a-z0-9]+/g, '-'), words = q.split(/[^a-z0-9]+/).filter(Boolean);
    const exact = all.filter(i => i.id === slug), near = all.filter(i => !exact.includes(i) && words.every(x => i.id.split('-').some(y => y.startsWith(x)) || (i.tags || []).some(t => t.toLowerCase().startsWith(x))));
    if (to && (exact[0] || near.length === 1)) picked.push(exact[0] || near[0]);
    else if (!exact.length && !near.length && words.length > 1) console.log(`  ${w}: not among them. Close: ${all.filter(i => i.kind === 'line icon' && words.some(x => i.id.split('-').includes(x))).slice(0, 10).map(i => i.id).join(', ') || 'none'}. Or from the network: design-craft kit icons online fetch ui:${slug} --out <folder>`);
    else console.log(`  ${w}: ${[...exact, ...near].slice(0, 18).map(i => `${i.id}${i.kind === 'line icon' ? '' : ` (${i.kind})`}`).join(', ') || 'none'}`);
  }
  if (!to) return console.log('Copy them: design-craft kit icons <name> <name> --to <folder>');
  fs.mkdirSync(path.resolve(to), { recursive: true });
  for (const i of picked) { fs.copyFileSync(path.join(dir, i.file), path.join(path.resolve(to), i.file)); console.log(`  ${i.file}  ${i.kind}`); }
  for (const [kind, file] of [['line icon', 'lucide-ISC.txt'], ['file type', 'vscode-icons-MIT.txt']]) if (picked.some(i => i.kind === kind)) fs.copyFileSync(path.join(here, '..', 'licenses', file), path.join(path.resolve(to), `LICENSE-${file}`));
  if (picked.length) console.log(`In ${path.resolve(to).replace(/\\/g, '/')}. Line icons take the text color when pasted inline. Brand marks stay unchanged, only for services the client really uses.`);
}
// The picture that WhatsApp and others show for a link, and the icon in the browser tab, both taken from the page itself.
function share() {
  const to = opt('--to'), drawing = opt('--drawing'), letter = opt('--letter'), colors = opt('--colors'), without = opt('--without'), now = opt('--now'), zone = opt('--zone'), page = a.find(x => !x.startsWith('-'));
  if (!page || a.includes('--help') || a.includes('-h')) return console.log(`design-craft kit share <page or address> [--to folder] [--drawing subject.svg | --letter A] [--colors "#ground,#shape,#second"]
                       [--without ".today,#notice"] [--now 2027-02-20T10:30] [--zone Europe/London]
  Writes share.png (1200x630, the first screen of the page) and icon.png (1024x1024) and prints the lines for the head.
  The icon is the drawing, if you give one, else the letter in the page's own typeface. Without either, only share.png is made.
  The picture stays the same for months. Words that are only true at this moment, such as today's date or "closed", are named:
  --without leaves parts of the page out of the picture, --now takes it at another day and time.
  Look at both: at 16 px only one bold shape survives.`);
  if (drawing && !(/\.svg$/i.test(drawing) && fs.existsSync(drawing))) fail(/\.svg$/i.test(drawing) ? `the drawing ${drawing} was not found` : `--drawing takes an SVG, not ${path.basename(drawing)}`);
  if (/,\s*\d{4}-/.test(now || '')) fail('kit share makes one picture: write one time after --now');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'design-craft-share-')), out = path.resolve(to || (/^[a-z]+:\/\//i.test(page) ? '.' : fs.statSync(page, { throwIfNoEntry: false })?.isDirectory() ? page : path.dirname(page))), [ground, ink, second] = (colors || '').split(',').map(c => c.trim());
  for (const c of [ground, ink, second]) if (c && !/^#[0-9a-f]{3,8}$/i.test(c)) fail('--colors takes two or three hex colors such as "#ffd21f,#14110a"');
  const open = (size, when, ...steps) => { const r = spawnSync(process.execPath, [path.join(here, 'browser.mjs'), 'try', page, '--at', size, '--reduced', '--out', dir, ...(when ? ['--now', when] : []), ...(zone ? ['--zone', zone] : []), ...steps], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 28 }), said = `${r.stdout || ''}\n${r.stderr || ''}`.split('\n'); return { said, last: said.filter(l => l.trim()).pop()?.trim(), list: JSON.parse(said.find(l => l.includes('-> ["dc-words"'))?.replace(/^.*?-> (?=\["dc-words")/, '') || '[]').slice(1) }; };
  const shot = (size, name, ...steps) => { const r = open(size, now, 'wait 900', "js document.documentElement.style.scrollbarWidth='none'", ...steps, `shot ${name}`), made = fs.readdirSync(dir).find(f => f.endsWith(`${name}.png`)), hole = r.said.find(l => /did not load/.test(l) && !/(icon|share)\.png/.test(l)), barred = name === 'share' && r.said.find(l => /note: opened from disk/.test(l)); const wrong = r.said.find(l => /^ *FAIL/.test(l)); if (!made || wrong) fail('no picture: ' + (wrong?.replace(/^.*?(?=nothing on the page is)/, '') || r.last || '').trim()); if (hole) console.log(`  ! The page is not complete in the picture: ${hole.trim()}`); if (barred) console.log(`  ${barred.trim().slice(6)}. If the picture lacks something, give the address there`); fs.copyFileSync(path.join(dir, made), path.join(out, `${name}.png`)); return r.list; };
  try {
    fs.mkdirSync(out, { recursive: true });
    const hide = without ? [`js (() => { const s = ${JSON.stringify(without)}; if (!document.querySelector(s)) throw new Error('nothing on the page is ' + s + ' (--without)'); __dc.style(s + '{display:none!important}'); return 'ok'; })()`, 'wait 200'] : [];
    const words = shot('1200x630', 'share', ...hide, `js (${wordsOf})(true)`);
    // The same page on other days and at other hours. What stands in the picture and nowhere on the page then is true only at this moment.
    const day = n => { const d = new Date(Date.parse(now || '') || Date.now()); d.setDate(d.getDate() + n); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
    if (words.some(w => w[2])) {
      const later = [day(101) + 'T11:00', day(207) + 'T23:30', day(299) + 'T14:00'].map(when => open('1200x630', when, 'wait 900', `js (${wordsOf})(false)`).list.map(w => w[0])).filter(l => l.length), gone = words.filter(([w]) => later.some(l => !l.includes(w)));
      if (gone.length) console.log(`  ! True only at this moment, and the picture stays for months: ${gone.slice(0, 6).map(w => `"${w[0].slice(0, 60)}"`).join(', ')}${gone.length > 6 ? ` and ${gone.length - 6} more` : ''}
    Leave such words out: --without "${[...new Set(gone.map(w => w[1]))].join(',')}"     Is only the hour wrong? --now ${day(0)}T and an hour when it is open, such as 11:00`);
    }
    if (drawing || letter) {
      const svg = drawing ? fs.readFileSync(path.resolve(drawing), 'utf8').replace(/<\?xml[^>]*>|<!DOCTYPE[^>]*>/gi, '') : ''; if (/<script|<[a-z](?:"[^"]*"|'[^']*'|[^"'>])*?(?<=[\s"'/])on\w+\s*=/i.test(svg)) fail('the drawing holds a script');
      // Parts of one thing, or things that stand for one another? The file does not say, and the icon has both at once
      // (what is hidden does not count, and the one layer that a drawing program puts around everything is no part)
      const seen = svg.replace(/<!--[\s\S]*?-->/g, ''), all = common(seen, []).map(id => ({ id, ...group(seen, id) })), holds = (o, g) => o.at < g.at && g.end <= o.end, off = all.filter(g => /display\s*(=\s*["']|:)\s*none/.test(g.tag)), outer = l => l.filter(g => !off.some(o => o === g || holds(o, g)) && !l.some(o => holds(o, g)));
      let parts = outer(all); while (parts.length === 1 && /["']layer/i.test(parts[0].tag)) parts = outer(all.filter(g => holds(parts[0], g))); parts = parts.map(g => g.id);
      if (parts.length > 1) console.log(`  The icon shows all ${parts.length} named groups of the drawing at once: ${parts.slice(0, 5).join(', ')}${parts.length > 5 ? ' ...' : ''}. If the page shows one at a time, give a file with that one alone.`);
      shot('512x512', 'icon', `js await (${iconOver})(${JSON.stringify({ svg, letter: letter || '', ground, ink, second, own: Boolean(colors) })})`);
    }
    console.log(`Saved in ${out.replace(/\\/g, '/')}: share.png${drawing || letter ? ', icon.png' : ''}. Look at them. In the head:
<meta property="og:image" content="https://the-real-address/share.png">   (needs the full address)
<meta property="og:title" content="..."><meta property="og:description" content="..."><meta name="twitter:card" content="summary_large_image">${drawing || letter ? '\n<link rel="icon" type="image/png" href="icon.png"><link rel="apple-touch-icon" href="icon.png">' : ''}`);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
// Both run inside the page. The words a person can see, in the first screen or on the whole page, with a selector for the part they stand in, and whether the page has scripts that could change them
function wordsOf(first) {
  const scripts = document.scripts.length > 0, list = ['dc-words'], one = s => { try { return document.querySelectorAll(s).length === 1; } catch { return false; } };
  const part = e => {
    while (getComputedStyle(e).display.startsWith('inline') && e.parentElement !== document.body && e.parentElement.textContent.trim() === e.textContent.trim()) e = e.parentElement; let tail = '';
    for (let p = e; p && p !== document.body; p = p.parentElement) { const s = [p.id && '#' + CSS.escape(p.id), ...[...p.classList].map(c => '.' + CSS.escape(c)), p.localName].find(s => s && one(s + tail)); if (s) return s + tail; tail = ` > ${p.localName}:nth-child(${[...p.parentElement.children].indexOf(p) + 1})${tail}`; }
    return 'body' + tail;
  };
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const n = walk.currentNode, e = n.parentElement, words = n.data.trim().replace(/\s+/g, ' '); if (!/[\p{L}\p{N}]/u.test(words) || e.closest('script,style,noscript,template') || !e.checkVisibility({ visibilityProperty: true })) continue;
    if (first) { const r = document.createRange(); r.selectNodeContents(n); if (![...r.getClientRects()].some(b => b.width > 2 && b.height > 2 && b.top < innerHeight && b.bottom > 0 && b.left < innerWidth && b.right > 0)) continue; }
    list.push(first ? [words, part(e), scripts] : [words]);
  }
  return list;
}
// The icon over the page, in a part of its own: the page gives its typeface and its colors, and none of its rules reaches in
async function iconOver({ svg, letter, ground, ink, second, own }) {
  const c = getComputedStyle(document.querySelector('h1') || document.body), b = getComputedStyle(document.body), host = document.createElement('kit-icon'), root = getComputedStyle(document.documentElement);
  const color = ink || c.color, paper = ground || (b.backgroundColor === 'rgba(0, 0, 0, 0)' ? '#fff' : b.backgroundColor), look = own || !root.getPropertyValue('--p1').trim() ? { '--p1': color, '--p2': second || color, '--p3': paper, '--p4': color } : Object.fromEntries(['--p1', '--p2', '--p3', '--p4'].map(p => [p, root.getPropertyValue(p)]));
  const family = c.fontFamily, weight = c.fontWeight, stretch = c.fontStretch; if (letter) await document.fonts.load(`${weight} 100px ${family}`, letter).catch(() => {});
  for (const [k, v] of Object.entries({ all: 'initial', position: 'fixed', inset: '0', 'z-index': '2147483647', display: 'grid', 'place-items': 'center', color, background: paper, ...look })) host.style.setProperty(k, v, 'important');
  const box = host.attachShadow({ mode: 'open' }), inner = document.createElement('div'); inner.style.cssText = svg ? 'width:78vmin;height:78vmin' : `font:${weight} 74vmin/1 ${family};font-stretch:${stretch}`;
  if (svg) { inner.innerHTML = svg; const s = inner.querySelector('svg'); if (s) { s.setAttribute('width', '100%'); s.setAttribute('height', '100%'); s.style.display = 'block'; } } else inner.textContent = letter;
  box.append(inner); document.body.style.setProperty('display', 'none', 'important'); document.documentElement.append(host); await new Promise(r => setTimeout(r, 120)); return 'ok';
}
function run(name, rest) {
  const p = tools[name]; const file = name === 'map' ? (rest.includes('--html') || rest.includes('--help') || rest.includes('-h') ? 'tools/map-html.mjs' : 'assets/components/fx-map/bake.mjs') : p ? p.files.find(f => f.endsWith('.mjs')) : /^[a-z-]+$/.test(name) && ['tools', 'scripts'].map(d => `${d}/${name}.mjs`).find(f => commands.includes(name) && fs.existsSync(where(f))); if (!file) return false;
  if (name === 'map' && /-h/.test(rest.find(x => /^--?h/.test(x) && x !== '--html') || '')) return console.log(fs.readFileSync(where(file), 'utf8').split('\nimport ')[0].replace(/^\/\/ ?/gm, '')), true;
  const r = spawnSync(process.execPath, [where(file), ...rest], { stdio: 'inherit', windowsHide: true, env: { ...process.env, TASTE_SKILL_RECENT: 'off' } }); process.exit(r.status ?? 1);
}
function overview() {
  const count = {}; for (const p of parts) count[p.type] = (count[p.type] || 0) + 1;
  console.log(`design-craft kit find "<what it should do>"      parts that fit, best first   (--type ${Object.keys(count).filter(t => t !== 'tool').join(' | ')})
design-craft kit show <part>                     what it is, how to use it, what to watch
design-craft kit take <part> --to <folder>       copies it with everything it loads
design-craft kit <tool> [options]                runs a tool; --help lists its options

${Object.entries(count).map(([t, n]) => `${n} ${t}${n > 1 ? 's' : ''}`).join(', ')}. The tools:`);
  for (const [n, p] of Object.entries(tools)) console.log(`  ${n.padEnd(11)} ${p.does}`);
}

const a = process.argv.slice(2); const opt = n => { const i = a.indexOf(n); if (i < 0) return; const v = a[i + 1]; a.splice(i, 2); return v || fail(`${n} needs a value`); };
const verb = a.shift();
if (!verb || ['help', '--help', '-h'].includes(verb)) overview();
else if (verb === 'find') { const type = opt('--type'), n = +(opt('--limit') || 8); const l = find(a.join(' '), type, n); console.log(l.length ? l.map(row).join('\n') + '\n\nLook closer: design-craft kit show <part>. A part must serve the idea of the page; if none fits, build it yourself.' : 'Nothing fits. Build it yourself, or try other words.'); }
else if (verb === 'show') show(a[0] || fail('show which part?'));
else if (verb === 'take') { const to = opt('--to'); take(a[0] || fail('take which part?'), to, a.slice(1)); }
else if (verb === 'icons') icons(a);
else if (verb === 'share') share();
else if (!run(verb, a)) fail(`"${verb}" is neither a command nor a tool. Tools: ${[...commands, ...Object.keys(tools)].join(', ')}`);
