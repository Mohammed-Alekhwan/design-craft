// node tests/run.mjs [tools] [engine] [pages] [ways] [hooks]: runs the tools and hooks of this folder as Claude Code would. Works on Windows, macOS and Linux.
// Without names it runs all five parts. They do not depend on each other, so they may run side by side; each opens one browser at a time, the ways up to four.
// On macOS and Linux "--engine" fetches the design engine into a folder for this test (about 30 MB) and tries everything that needs it.
import { spawn, spawnSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.dirname(here), windows = process.platform === 'win32', slash = p => p.replaceAll('\\', '/');
const tmp = slash(fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), 'dc-test-'))), record = process.argv.includes('--record'); const parts = process.argv.slice(2).filter(a => !a.startsWith('--')), part = p => !parts.length || parts.includes(p); let bad = 0, n = 0;
const ok = (name, good, detail = '') => { n++; if (!good) bad++; console.log(`${good ? 'ok  ' : 'FAIL'} ${name}${good || !detail ? '' : '\n' + String(detail).trim().slice(0, 1500).replace(/^/gm, '       | ')}`); };
const own = tmp + '/own', withEngine = windows || process.argv.includes('--engine'), env = { ...process.env, DESIGN_CRAFT_REMINDER: '1', DESIGN_CRAFT_HOME: own, IMPECCABLE_HOME: tmp + '/none' }, bare = { DESIGN_CRAFT_HOME: tmp + '/bare' };
const dc = (args, cwd = tmp) => { const at = Date.now(), r = spawnSync('sh', [slash(root) + '/scripts/design-craft', ...args], { cwd, env, encoding: 'utf8', timeout: 180e3 }); return { code: r.status, out: (r.stdout || '').replace(/\r\n/g, '\n'), err: r.stderr || '', all: `code ${r.status} ${r.error || ''}\n${r.stdout}\n${r.stderr}`, ms: Date.now() - at }; };
// the same without waiting, and a list of such jobs with a few at a time
const dcSoon = (args, cwd = tmp) => new Promise(done => { const p = spawn('sh', [slash(root) + '/scripts/design-craft', ...args], { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] }), t = setTimeout(() => p.kill(), 180e3); let out = '', err = ''; p.stdout.setEncoding('utf8').on('data', x => { out += x; }); p.stderr.setEncoding('utf8').on('data', x => { err += x; }); p.on('close', code => { clearTimeout(t); done({ code, out: out.replace(/\r\n/g, '\n'), err, all: `code ${code}\n${out}\n${err}` }); }); });
const few = async (list, job, at = Math.max(2, Math.min(4, os.availableParallelism() >> 1))) => { const out = [], left = [...list.entries()]; await Promise.all(Array.from({ length: at }, async () => { for (let x; (x = left.shift());) out[x[0]] = await job(x[1]); })); return out; };
const has = f => fs.existsSync(path.join(tmp, f)) && fs.statSync(path.join(tmp, f)).size > 0;
console.log(`${process.platform} ${os.release()}, Node ${process.version}, ${spawnSync('sh', ['-c', 'awk --version 2>/dev/null | head -1 || echo awk'], { encoding: 'utf8' }).stdout.trim() || 'awk without a version'}\n`);

if (part('tools')) {
// ---- colors: the same answer on every system
const colors = [['palette', '150'], ['palette', '#b3402a', '--dark'], ['palette', '265', '--drenched'], ['palette', '30', '--white', '--chroma', '0.12'], ['contrast', '#ffffff', '#2f7d4f', 'oklch(0.3 0.05 150)', 'hsl(40 60% 90%)', 'rgb(120 120 120)', '#fff']];
const told = colors.map(c => `$ ${c.join(' ')}\n${dc(c).out}`).join('\n'), file = path.join(here, 'colors.txt');
if (record) fs.writeFileSync(file, told);
{ const want = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n'), got = told.split('\n'), i = want.findIndex((l, i) => l !== got[i]); ok('palette and contrast give the recorded values', i < 0 && got.length === want.length, `line ${i + 1}\nwant ${want[i]}\ngot  ${got[i]}`); }
{ const r = dc(['contrast', '#fff']); ok('contrast explains a missing color', r.code === 2 && /Usage/.test(r.err), r.all); }
{ const r = dc(['help']); ok('help', r.code === 0 && /walk <page>/.test(r.out), r.all); }
{ const a = dc(['spark', '--seed', '7']), b = dc(['spark', '--seed', '7']); ok('spark draws, and repeats a draw', a.code === 0 && a.out.length > 100 && a.out === b.out, a.all); }

}

// ---- the design engine: part of the skill on Windows, one file to fetch elsewhere
if (!windows && part('engine')) {
  for (const c of [['detect', 'file://' + slash(here) + '/page.html'], ['live']]) { const r = dc(c); ok(`${c[0]} says what is missing, and to ask first`, r.code !== 0 && /not on this computer yet/.test(r.err) && /Ask the user/.test(r.err), r.all); }
  { const r = dc(['engine']); ok('engine names file, source and size, and fetches nothing', r.code === 0 && /github\.com\/pbakaus\/impeccable\/releases/.test(r.out) && /\d\d\.\d MB/.test(r.out) && !fs.existsSync(own), r.all); }
  // Stand-ins for curl: one brings something else, one has no network.
  const with_ = (curl, args) => { fs.mkdirSync(tmp + '/bin', { recursive: true }); fs.writeFileSync(tmp + '/bin/curl', '#!/bin/sh\n' + curl, { mode: 0o755 }); const before = env.PATH; env.PATH = tmp + '/bin:' + before; const r = dc(args); env.PATH = before; return r; };
  { const r = with_('while [ $# -gt 0 ]; do [ "$1" != -o ] || out=$2; shift; done; echo "not the engine" > "$out"\n', ['engine', 'get']); ok('engine refuses a file with another fingerprint', r.code !== 0 && /not the one this skill expects/.test(r.err) && !fs.readdirSync(own).length, r.all + (fs.existsSync(own) ? fs.readdirSync(own) : '')); }
  { const r = with_('exit 6\n', ['engine', 'get']); ok('engine leaves nothing behind when the download fails', r.code !== 0 && /did not work/.test(r.err) && !fs.readdirSync(own).length, r.all); }
}
if (windows && part('engine')) { const r = dc(['engine', 'get']); ok('engine has nothing to fetch on Windows', r.code === 0 && /nothing to fetch/.test(r.out) && !fs.existsSync(own), r.all); }
if (!windows && withEngine && (part('engine') || part('hooks'))) { const r = dc(['engine', 'get']); ok('engine fetches the file for this computer', r.code === 0 && /^Done, fetched from/.test(r.out) && fs.readdirSync(own).join() === 'engine-0.1.51', r.all); }
const faulty = tmp + '/faulty.html'; fs.writeFileSync(faulty, '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Bakery</title><link rel="canonical" href="/"><link rel="alternate" hreflang="ar" href="https://example.com/ar/"><link rel="icon" href="/none.ico"><style>body{background:#fff;color:#222;font:18px/1.5 Georgia,serif}.pale{color:#ccc}</style></head><body><main><h1>Fresh bread</h1><p class="pale">This text is much too pale to read on white.</p><img src="50%.png" alt="Bread"></main></body></html>');
if (withEngine && part('engine')) {
  { const r = dc(['detect', (windows ? 'file:///' : 'file://') + faulty]); ok('detect finds pale text at the address', r.code === 2 && /low-contrast\] 1\.6:1/.test(r.all), r.all); }
  { const r = dc(['shot', (windows ? 'file:///' : 'file://') + faulty, '--viewport', '390x844', '--out', 'quick']); ok('shot takes a picture', r.code === 0 && fs.existsSync(tmp + '/quick') && fs.readdirSync(tmp + '/quick').some(f => f.endsWith('.png')), r.all); }
  { const r = dc(['hooks', 'status']); ok('hooks status', r.code === 0 && /enabled/.test(r.out), r.all); }
}

if (part('tools')) {
// ---- styles and kit
{ const r = dc(['styles', '--for', 'shop']); ok('styles lists looks', r.code === 0 && /poster/i.test(r.out), r.all); }
fs.writeFileSync(tmp + '/apple.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><circle cx="100" cy="110" r="70" fill="var(--p1)"/><path d="M100 50q10-30 30-30" stroke="var(--p4)" stroke-width="8" fill="none"/></svg>');
fs.writeFileSync(tmp + '/choice.json', JSON.stringify({ kind: 'page', lang: 'en', brand: 'Test bakery', title: 'Bread for tomorrow', text: 'Order tonight.', action: 'Order', menu: ['Bread', 'Find us'], items: [['Rye', '4 €'], ['Wheat', '3 €']], picture: 'apple.svg', looks: ['poster', 'quiet', 'workshop'] }));
{ const r = dc(['styles', 'choice.json', '--out', 'looks']); ok('styles draws previews and one picture', r.code === 0 && has('looks/choice.html') && has('looks/choice.png'), r.all); }
{ const r = dc(['styles', 'take', '2', 'choice.json']); ok('styles take prints CSS', r.code === 0 && /--/.test(r.out), r.all); }
{ const r = dc(['kit', 'find', 'a street map']); ok('kit find', r.code === 0 && /fx-map/.test(r.out), r.all); }
{ const r = dc(['kit', 'show', 'component:fx-map']); ok('kit show', r.code === 0 && r.out.length > 100, r.all); }
{ const r = dc(['kit', 'take', 'component:fx-map', '--to', 'taken']); ok('kit take copies files', r.code === 0 && fs.existsSync(tmp + '/taken') && fs.readdirSync(tmp + '/taken').length > 0, r.all); }
{ const r = dc(['kit', 'icons', 'truck', 'whatsapp', '--to', 'icons']); ok('kit icons', r.code === 0 && fs.existsSync(tmp + '/icons') && fs.readdirSync(tmp + '/icons').length >= 2, r.all); }
{ const r = dc(['kit', 'chart', '--preset', 'bars', '--values', '12,18,9', '--labels', 'Mon,Tue,Wed', '--format', 'svg']); ok('kit chart', r.code === 0, r.all); }
{ const r = dc(['kit', 'share', slash(here) + '/page.html', '--to', 'share', '--letter', 'B']); ok('kit share draws a link picture and an icon', r.code === 0 && has('share/share.png') && has('share/icon.png'), r.all); }
{ const r = dc(['kit', 'gradient-css', '--help']); ok('kit tools open', r.code === 0 && r.out.length > 50, r.all); }
{ fs.copyFileSync(here + '/page.html', tmp + '/page.html'); const r = dc(['kit', 'look', 'page.html', '--quick', '--name', 'first']); ok('kit look photographs a page', /overview\.jpg|look/.test(r.out) && has('.taste-skill/look/first/report.json'), r.all); }

}

if (part('pages')) {
// ---- using a page
{ const r = dc(['try', slash(here) + '/page.html', '--at', '390x844,1440x900', '--now', '2027-02-20T19:30', '--zone', 'Europe/London', '--out', 'shots', 'see Saturday 20 February', 'click Add a loaf', 'click Add a loaf', 'see 2 loaves', 'type Your name = Zoë', 'press Enter', 'see Thank you, Zoë', 'text 1.6', 'shot big', 'sheet all', 'click Text 555 0142']);
  ok('try uses a page at two sizes', r.code === 0 && has('shots/390-big.png') && has('shots/1440-all.png') && /would open: sms:/.test(r.out), r.all); }
{ const r = dc(['try', slash(here) + '/page.html', 'see Something that is not there']); ok('try fails when something is missing', r.code !== 0, r.all); }
{ const r = dc(['walk', slash(here) + '/page.html']); ok('walk finds nothing on a sound page', r.code === 0 && !/^ +LOOK/m.test(r.out), r.all); }
{ const p = tmp + '/header.html'; fs.writeFileSync(p, '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Inn</title><style>body{margin:0;background:#fff;color:#222;font:18px/1.5 Georgia,serif}.skip{position:absolute;left:-999px;background:#fff;color:#fff;padding:12px}.skip:focus{left:8px}nav a{color:#bbb}@media(max-width:700px){nav{display:none}}a:focus-visible{outline:3px solid #06c}</style></head><body><a class="skip" href="#in">Skip to content</a><nav><a href="#in">Rooms</a></nav><main id="in"><h1>Twelve rooms</h1></main></body></html>');
  const r = dc(['check', p]); ok('check sees a white skip link, and pale text that only a wide screen shows', /"Skip to content": #ffffff on #ffffff[^\n]*once the Tab key/.test(r.out) && /"Rooms": #bbbbbb[^\n]*on a wide screen/.test(r.out) && r.out.split('Skip to content').length === 2, r.all); }
{ const deep = tmp + '/other/a/b'; fs.mkdirSync(deep, { recursive: true }); fs.writeFileSync(tmp + '/other/look.css', 'body{color:#222}'); fs.writeFileSync(deep + '/in.html', '<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width"><title>Inn</title><link rel="stylesheet" href="../../look.css"></head><body><p>Twelve rooms</p></body></html>');
  const r = dc(['check', deep + '/in.html'], slash(here)); ok('check says so when a page uses files it may not hand over', /outside its own folder/.test(r.all) && !/404/.test(r.all), r.all); }
{ const r = dc(['walk', faulty, '--at', '1440x900']); ok('walk measures contrast on a wide screen too', /LOOK contrast: [^\n]*\n[^\n]*1\.6:1/.test(r.out), r.all); }
{ const r = dc(['walk', slash(here) + '/safari.html']); ok('walk finds what only Safari shows', ['before the stylesheets have arrived', 'wider than its column in Safari', 'only 23 px high in Safari', 'only 31 px high on an iPhone'].every(w => r.out.includes(w)), r.all); }
{ const r = dc(['walk', slash(here) + '/moving.html']); ok('walk sees the page a visitor gets, with its motion', ['too close to the end of t" stays invisible', '"Appears when scrolled to" is invisible until', 'px out of its button'].every(w => r.out.includes(w)), r.all); }
{ const r = dc(['walk', slash(here) + '/words.html', '--at', '390x844']), l = r.out.split('\n').filter(x => x.includes('is read as')), m = r.out.split('\n').filter(x => x.includes('is meant to be read as')); ok('walk names labels that a screen reader leaves out', m.length === 2 && ['span "–"', 'span "24"'].every(w => m.some(x => x.includes(w))), r.all); ok('walk names boxes and group rows that are read wrong', /div labeled "Boats for rent" around "Dinghy Canoe"/.test(r.out) && /"In summer" is a group name/.test(r.out) && !/Two prices|In winter/.test(r.out), r.all); ok('walk names words that a screen reader runs together', l.length === 6 && ['"aboveeach"', '"Besideanother"', '"moreabout"', '"linestogether"', '"MayPaid"', '"SmallFree"'].every(w => l.some(x => x.includes(w))), r.all); }
{ const r = dc(['walk', slash(here) + '/phone.html', '--at', '390x844']); const want = ['"22 m²" is read under "Loft suite" instead of "Fjord room"', '"Stamped knife" and "Forged knife" stand above', /"The ferry leaves at noon\." lies over h2|lies over p "The ferry leaves/, '"Harbour" is cut off inside its box', 'keeps every swipe to itself', 'div.held stays pinned, but ends above the lower edge', 'div.stored stays pinned, but ends above the lower edge', 'the words of button "Reserve" stick'], lack = want.filter(w => w.test ? !w.test(r.out) : !r.out.includes(w)); ok('walk finds what only a phone shows', !lack.length && !/19 m²|Garden room|div\.same/.test(r.out), 'missing: ' + lack.join(' | ') + '\n' + r.out.split('\n').slice(-40).join('\n'));
  const c = dc(['check', slash(here) + '/phone.html']); ok('check finds a section that lies over the next, and shifted headings', /lies over h2 "Which room fits you": the section above holds/.test(c.out) && /is read under "Loft suite"/.test(c.out), c.all); }
{ const r = dc(['walk', slash(here) + '/scenes.html']), l = r.out.split('\n').filter(x => x.includes('is switched off')); ok('walk finds words that are switched off while someone is elsewhere', l.length >= 3 && ['h2 "The second words"', 'a "A link in the scene"'].every(w => l.some(x => x.includes(w))) && !l.some(x => /Always here|Book now|Closed panel/.test(x)), r.all); }
{ const r = dc(['try', slash(here) + '/moving.html', '--at', '900x600', '--out', slash(tmp), 'see Appears when scrolled to', 'js scrollY', 'scroll Appears when scrolled to', 'shot-full long']); ok('try reaches a part that fades in on the way', !/FAIL/.test(r.out) && /appears once it is scrolled to/.test(r.out) && /js scrollY\s+-> 0/.test(r.out) && /holds still here/.test(r.out), r.all); }
{ const r = dc(['check', slash(here) + '/page.html', slash(here) + '/moving.html', faulty]); ok('check names the sure faults, and only those', r.code === 1 && !r.out.includes('/page.html') && ['faulty.html', '1.6:1', 'viewport', 'stays invisible', '50%.png'].every(w => r.out.includes(w)), r.all); }
{ // A page nobody here wrote must not reach the network: a small server notes who comes.
  const hits = tmp + '/hits', port = tmp + '/port', server = spawn(process.execPath, ['-e', 'const fs = require("fs"), s = require("http").createServer((q, r) => { fs.appendFileSync(process.argv[1], q.url); r.end("ok"); }).listen(0, "127.0.0.1", () => fs.writeFileSync(process.argv[2], String(s.address().port)))', hits, port], { stdio: 'ignore' });
  for (let i = 0; i < 100 && !fs.existsSync(port); i++) spawnSync(process.execPath, ['-e', 'setTimeout(() => {}, 100)']);
  fs.writeFileSync(tmp + '/calls.html', `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Calls</title><p>Text<script>const at = 'http:' + '//127.0.0.1:' + ${fs.readFileSync(port, 'utf8')}; fetch(at + '/fetch', { mode: 'no-cors' }).catch(() => {}); new Image().src = at + '/picture';</script>`);
  const a = dc(['check', '--offline', tmp + '/calls.html']), quiet = !fs.existsSync(hits), b = dc(['check', tmp + '/calls.html']); ok('check --offline keeps a page off the network', !a.out && quiet && fs.existsSync(hits), `${quiet ? '' : 'it got out\n'}${a.all}\n${b.all}`); server.kill(); }
{ const r = dc(['walk', slash(here) + '/faults.html']); ok('walk finds the faults of a bad page', ['focus is visible', 'mouse-only', 'sideways'].every(w => new RegExp(`LOOK[^\\n]*${w}`).test(r.out)), r.all); }

}

if (part('ways')) {
// ---- how a site can work: every way with its two examples, in every look
const at = f => import(pathToFileURL(path.join(root, f)).href), { looks } = await at('assets/looks/looks.mjs'), { ways } = await at('assets/ways/ways.mjs'), { resolve, ratio } = await at('assets/ways/frame.mjs'), { example } = await at('tests/starters.mjs');
ok('sixteen looks and twelve ways', looks.length === 16 && ways.length === 12, looks.length + ' ' + ways.map(w => w.id));
{ const need = [['on-surface', 'surface', 4.5], ['on-stage', 'stage', 4.5], ['on-band', 'band', 4.5], ['on', 'accent', 4.5], ['ink', 'paper', 4.5], ['muted', 'paper', 4.5], ...['paper', 'surface', 'stage'].flatMap(g => [['soft', g, 4.5], ['link', g, 4.5], ['mark', g, 3], ['rule', g, 3]])], low = [];
  // with a color of the client's own too, light, dark and in between
  for (const l of looks) for (const own of [{}, { accent: '#ffd400' }, { accent: '#0b1f4d' }, { accent: '#d9534f' }, { paper: '#fff3c4' }, { paper: '#14213d', ink: '#ffffff' }]) { const r = resolve({ look: l.id, ...own }), v = { ...r.v, ...r.more }; for (const [a, b, least] of need) if (ratio(v[a], v[b]) < least && !r.notes.length) low.push(`${l.id} ${JSON.stringify(own)}: ${a} on ${b} ${ratio(v[a], v[b]).toFixed(2)}`); }
  ok('every look keeps its contrast in every role, also with the client’s own color', !low.length, low.join('\n')); }
{ const holes = ways.flatMap(w => [...['name', 'ar', 'line', 'arLine', 'answers', 'needs', 'cost', 'phone', 'without', 'data'].filter(k => !w[k]), ...(w.asks?.en && w.asks?.ar ? [] : ['asks']), ...['en', 'ar', 'de', 'fr', 'es'].filter(l => Object.keys(w.words.en).some(k => !w.words[l]?.[k])).map(l => 'words in ' + l), ...(w.looks[0] === 'any' ? [] : w.looks.filter(l => !looks.some(x => x.id === l)))].map(k => w.id + ': ' + k)); ok('every way tells what it needs, costs and says in five languages', !holes.length, holes.join('\n')); }
{ const r = dc(['styles', '--for', 'place']), a = dc(['styles', '--way', 'story']), b = dc(['styles', '--way', 'nothing']); ok('styles lists and explains the ways', /HOW IT WORKS/.test(r.out) && /inside/.test(r.out) && /In choice\.json/.test(a.out) && b.code === 2 && /Known: page/.test(b.err), r.all + a.all + b.all); }
{ const r = dc(['styles', '--for', 'tool']); ok('a tool is offered looks only', r.code === 0 && !/HOW IT WORKS/.test(r.out), r.all); }
const starts = [];
await few(ways.flatMap(w => ['en', 'ar'].map(lang => [w, lang])), async ([w, lang]) => { const f = slash(path.join(root, 'assets/ways', w.id, 'example', lang + '.json')), to = `start/${w.id}-${lang}`, copy = `${tmp}/${w.id}-${lang}/`; fs.cpSync(path.dirname(f), copy, { recursive: true });
  const { d } = example(w, lang, [w.looks[0] === 'any' ? 'friendly' : w.looks[0], 'quiet']); fs.writeFileSync(copy + 'choice.json', JSON.stringify(d));
  const r = await dcSoon(['styles', 'take', '1', copy + 'choice.json', '--to', to]), html = has(to + '/index.html') ? fs.readFileSync(`${tmp}/${to}/index.html`, 'utf8') : '', plain = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
  ok(`${w.id}: the ${lang} example becomes a page`, r.code === 0 && has(to + '/style.css') && has(to + '/way.js') && plain.includes('<h1') && !/undefined|NaN|\[object/.test(plain) && has(to + '/three.js') === html.includes('data-three='), r.all + (/.{60}(undefined|NaN|\[object).{60}/.exec(plain) || [''])[0]); if (html) starts.push(`${tmp}/${to}/index.html`); }); starts.sort();
{ const again = dc(['styles', 'take', '1', tmp + '/page-en/choice.json', '--to', 'start/page-en']); ok('styles take never writes over a page', again.code === 2 && /already holds a page/.test(again.err), again.all); }
{ const r = dc(['check', ...starts]); ok('no sure fault on any starter page', r.code === 0, r.all); }
await few(starts, async f => { const name = f.split('/').at(-2), r = await dcSoon(['try', f, '--at', '1280x800,390x844', '--out', 'shots/' + name, 'js await Way.ready', ...[1, 2, 3].flatMap(k => [`js await Way.show(${k})`, 'wait 250']), 'shot end', 'js document.documentElement.scrollWidth - innerWidth']); ok(`${name}: goes through its moments on a computer and a phone`, r.code === 0 && (r.out.match(/innerWidth {2}-> (0|-\d+)$/gm) || []).length === 2, r.all); });
{ const mix = JSON.parse(fs.readFileSync(tmp + '/story-en/choice.json', 'utf8')); mix.page = JSON.parse(fs.readFileSync(tmp + '/page-en/choice.json', 'utf8')).page; mix.object = JSON.parse(fs.readFileSync(tmp + '/object-en/choice.json', 'utf8')).object; mix.looks = [{ look: 'workshop', way: 'story' }, { look: 'instrument', way: 'object' }, { look: 'magazine', way: 'page' }]; fs.writeFileSync(tmp + '/story-en/mix.json', JSON.stringify(mix));
  { const { page, resolve } = await import(new URL('../assets/ways/frame.mjs', import.meta.url)), d = { brand: 'B', title: 'T', action: 'A', object: { model: { parts: [], pieces: [] } } }, bare = still => page(resolve({ look: 'quiet', way: 'object' }), d, { svg: '<svg id="own"></svg>' }, { still, three: 'three.js' }).html; ok('object: without a still picture the client\'s own stands in', bare('').includes('<svg id="own"') && !bare('still.webp').includes('<svg id="own"'), bare('')); }
  const r = dc(['styles', 'story-en/mix.json', '--out', 'mix']), h = has('mix/choice.html') ? fs.readFileSync(tmp + '/mix/choice.html', 'utf8') : ''; ok('styles shows three pairs, with their moments', r.code === 0 && has('mix/choice.png') && (h.match(/data:image\/jpeg/g) || []).length >= 9 && !/ ! /.test(r.out), r.all);
  const live = "js [...document.querySelectorAll('iframe')].map(f => f.contentDocument.documentElement.hasAttribute('data-rest') ? '' : 'awake ' + f.contentDocument.querySelectorAll('canvas').length).filter(Boolean).join(', ') || 'all at rest'";
  const t = dc(['try', tmp + '/mix/choice.html', '--at', '1440x900', 'wait 800', live, "js document.querySelectorAll('.play')[1].click()", 'wait 3500', live, "js document.querySelectorAll('.play')[0].click()", 'wait 1500', live]); ok('only one preview is awake at a time', /all at rest[\s\S]*"awake 1"[\s\S]*"awake 0"/.test(t.out), t.all); }
{ const d = JSON.parse(fs.readFileSync(tmp + '/story-en/choice.json', 'utf8')); d.story.steps[1].show = ['#nowhere']; fs.writeFileSync(tmp + '/story-en/hole.json', JSON.stringify(d)); const r = dc(['styles', 'story-en/hole.json', '--out', 'hole']); ok('styles names what a way still lacks', r.code === 2 && /no #nowhere in the picture/.test(r.err) && /--way story/.test(r.err), r.all); }
if (process.env.KEEP) for (const d of ['start', 'shots', 'mix']) if (fs.existsSync(`${tmp}/${d}`)) fs.cpSync(`${tmp}/${d}`, `${process.env.KEEP}/${d}`, { recursive: true });   // for looking at them, and for tests/browsers.mjs

}

// ---- hooks, called the way Claude Code calls them
const fire = (mode, event, more = {}) => { const at = Date.now(), r = spawnSync('sh', [slash(root) + '/scripts/turn', mode], { input: event === undefined ? '' : JSON.stringify(event), encoding: 'utf8', env: { ...env, TMPDIR: tmp, ...more }, timeout: 60e3 }); let said = ''; try { said = r.stdout.trim() ? JSON.parse(r.stdout).hookSpecificOutput.additionalContext : ''; } catch { said = mode === 'start' ? r.stdout : 'NOT JSON ' + r.stdout; } return { said, code: r.status, err: r.stderr, ms: Date.now() - at }; };
let s = 0; if (part('hooks')) { const ask = (prompt, id = 'test-' + ++s) => fire('prompt', { session_id: id, hook_event_name: 'UserPromptSubmit', prompt });
{ const r = fire('start'); ok('hook: the reminder at the start of a session', /design-craft/.test(r.said) && r.code === 0, JSON.stringify(r)); }
for (const p of ['build me a website for my bakery', 'The dropdown feels slow', 'line one\nlanding page please', 'say "hello"\non the login page', 'صمم لي موقع لمتجر عطور']) { const r = ask(p); ok('hook: reminds at   ' + p.replace(/\n/g, ' / '), /design-craft/.test(r.said), JSON.stringify(r)); }
for (const p of ['fix the failing test in parser.py', 'what is the capital of France?', 'اكتب لي رسالة للعميل']) { const r = ask(p); ok('hook: is silent at ' + p, !r.said && !r.err, JSON.stringify(r)); }
{ let c = 0; for (let i = 0; i < 5; i++) if (ask('change the button', 'often').said) c++; ok('hook: at most three reminders in one session', c === 3, c); }
{ fire('loaded', { session_id: 'loaded', tool_name: 'Skill', tool_input: { skill: 'design-craft' } }); ok('hook: silent once the skill is loaded', !ask('change the button', 'loaded').said); }
{ const r = fire('agent', { session_id: 'helper', agent_id: 'a1', agent_type: 'general-purpose', hook_event_name: 'SubagentStart' }); ok('hook: a helper agent is told', /design-craft/.test(r.said), JSON.stringify(r)); }
{ const page = tmp + '/page.html', r = fire('edit', { session_id: 'edit', cwd: tmp, hook_event_name: 'PostToolUse', tool_name: 'Write', tool_use_id: 't1', tool_input: { file_path: page, content: 'x' }, tool_response: { success: true } }); ok('hook: an edit without the skill gets a note', /not loaded/.test(r.said), JSON.stringify(r)); }
{ const r = fire('end', { session_id: 'edit', cwd: tmp, hook_event_name: 'Stop' }); ok('hook: the end of a turn is quiet and quick', r.code === 0 && !/NOT JSON/.test(r.said) && r.ms < 20e3, JSON.stringify(r)); }

// ---- the automatic check, after an edit and at the end of a turn
const edit = (id, file, more) => fire('edit', { session_id: id, cwd: tmp, hook_event_name: 'PostToolUse', tool_name: 'Write', tool_use_id: 't1', tool_input: { file_path: file, content: 'x' }, tool_response: { success: true } }, more), load = id => fire('loaded', { session_id: id, tool_name: 'Skill', tool_input: { skill: 'design-craft' } });
if (withEngine) {
  load('check'); { const r = edit('check', faulty); ok('hook: an edit is checked', /low-contrast/.test(r.said) && !/not loaded|not set up/.test(r.said), JSON.stringify(r)); }
  { const r = edit('check', faulty, { IMPECCABLE_HOOK_DISABLED: '1' }); ok('hook: the checks can be switched off', !r.said, JSON.stringify(r)); }
  const work = tmp + '/work'; fs.mkdirSync(work); load('command'); fire('prompt', { session_id: 'command', cwd: work, prompt: 'go on' }); spawnSync('sh', ['-c', 'sleep 1.1']); fs.copyFileSync(faulty, work + '/by command.html'); fs.utimesSync(work + '/by command.html', new Date(), new Date());
  { const r = fire('end', { session_id: 'command', cwd: work, hook_event_name: 'Stop', stop_hook_active: false }, { CLAUDE_PROJECT_DIR: work }); ok('hook: both checks speak about a page written by a command', /by command\.html/.test(r.said) && /low-contrast\]/.test(r.said) && /Short design check/.test(r.said) && /#cccccc on #ffffff is 1\.6:1/.test(r.said) && r.said.length < 9900, JSON.stringify(r)); }
}
if (!windows) {
  // Without the engine Claude is told once per session that it may ask for it, in three sessions at most, and never after a no.
  load('offer'); { const a = edit('offer', faulty, bare), b = edit('offer', faulty, bare); ok('hook: without the engine Claude is told to ask, once', /ask the user once.*'design-craft engine' prints.*'design-craft engine get' only after a clear yes/.test(a.said) && !b.said, JSON.stringify([a, b])); }
  { const said = ['offer2', 'offer3', 'offer4'].map(id => (load(id), !!edit(id, faulty, bare).said)); ok('hook: in three sessions at most', said.join() === 'true,true,false', said); }
  fs.rmSync(bare.DESIGN_CRAFT_HOME, { recursive: true }); env.DESIGN_CRAFT_HOME = bare.DESIGN_CRAFT_HOME; { const n = dc(['engine', 'no']); load('offer5'); const r = edit('offer5', faulty); env.DESIGN_CRAFT_HOME = own; ok('hook: never after a no', n.code === 0 && !r.said, n.all + JSON.stringify(r)); }
}
{ // The skill's own check: whole pages, opened once, at the end of the turn. Here without the engine where that is possible.
  const site = tmp + '/site', in_ = { ...bare, CLAUDE_PROJECT_DIR: site }, about = r => r.said.slice(Math.max(0, r.said.indexOf('Short design check'))), sad = fs.readFileSync(faulty, 'utf8'), end = id => fire('end', { session_id: id, cwd: site, hook_event_name: 'Stop', stop_hook_active: false }, in_);
  const turn = (id, work) => { load(id); fire('prompt', { session_id: id, cwd: site, prompt: 'go on' }, in_); spawnSync('sh', ['-c', 'sleep 1.1']); work(); return end(id); }; fs.mkdirSync(site);
  { // Silence would read as "no faults", so a page nobody could open is named, once per session.
    const good = () => { fs.copyFileSync(here + '/page.html', site + '/unseen.html'); fs.utimesSync(site + '/unseen.html', new Date(), new Date()); }; in_.DESIGN_CRAFT_BROWSER = tmp + '/none'; const a = turn('blind', good), b = turn('blind', good); delete in_.DESIGN_CRAFT_BROWSER; fs.rmSync(site + '/unseen.html');
    ok('hook: without a browser it names the page nobody looked at, once', /Not checked: [^"]*unseen\.html\. Reason: DESIGN_CRAFT_BROWSER points to/.test(a.said) && !/NOT JSON/.test(a.said) && !b.said && a.code === 0, JSON.stringify([a, b])); }
  { const r = turn('own', () => { fs.writeFileSync(site + '/by hand.html', sad); edit('own', site + '/by hand.html', in_); fs.writeFileSync(site + '/zö by command.html', sad); fs.writeFileSync(site + '/half.html', '<p style="color:#ccc">Only a part of a page</p>'); fs.writeFileSync(site + '/plate.html', sad.replace('Fresh', '{{ title }}')); });
    ok('hook: the end of a turn opens whole pages', ['Short design check', 'by hand.html', 'zö by command.html', '1.6:1'].every(w => about(r).includes(w)) && !/half|plate/.test(about(r)) && !/NOT JSON/.test(r.said), JSON.stringify(r)); const again = end('own'); ok('hook: and says each finding once', !again.said && again.code === 0, JSON.stringify(again));
    const same = turn('own', () => { fs.writeFileSync(site + '/by hand.html', sad + ' '); edit('own', site + '/by hand.html', in_); }); ok('hook: also after another edit', !same.said, JSON.stringify(same)); }
  { fs.mkdirSync(site + '/.impeccable', { recursive: true }); const f = site + '/.impeccable/config.json'; fs.writeFileSync(f, JSON.stringify({ detector: { ignoreFiles: ['old/**'], ignoreValues: [{ rule: 'low-contrast', value: '*', files: ['faint*.html'], reason: 'on purpose' }] } })); fs.mkdirSync(site + '/old');
    const r = turn('kept', () => ['faint one.html', 'old/page.html', 'loud.html'].forEach(p => { fs.writeFileSync(site + '/' + p, sad); edit('kept', site + '/' + p, in_); })), of = p => about(r).split('\n\n').find(s => s.includes(p)) || ''; fs.rmSync(f);
    ok('hook: exceptions recorded for the engine count for the opened page too', /1\.6:1/.test(of('loud.html')) && /viewport/.test(of('faint one.html')) && !/1\.6:1/.test(of('faint one.html')) && !of('old/page.html'), JSON.stringify(r)); }
  { const r = turn('good', () => { fs.copyFileSync(here + '/page.html', site + '/good.html'); fs.utimesSync(site + '/good.html', new Date(), new Date()); }); ok('hook: a sound page gets no word', !r.said && r.code === 0, JSON.stringify(r)); }
  { fs.mkdirSync(site + '/css'); fs.writeFileSync(site + '/css/look.css', '.pale{color:#ccc}'); fs.writeFileSync(site + '/shop.html', sad.replace(/<style>.*<\/style>/, '<link rel="stylesheet" href="css/look.css">')); fs.utimesSync(site + '/shop.html', 1e9, 1e9);
    const r = turn('sheet', () => { fs.writeFileSync(site + '/css/look.css', '.pale{color:#ddd}'); edit('sheet', site + '/css/look.css', in_); }); ok('hook: a changed stylesheet leads to the page that uses it', /shop\.html/.test(about(r)) && /#dddddd/.test(about(r)) && !/by hand/.test(about(r)), JSON.stringify(r)); }
  { const other = turn('mine', () => { fs.writeFileSync(site + '/theirs.html', sad); load('their'); fire('prompt', { session_id: 'their', cwd: site, prompt: 'go on' }, in_); edit('their', site + '/theirs.html', in_); }); ok('hook: a page another session is working on is left to that session', !/theirs/.test(about(other)), JSON.stringify(other)); }
  { const a = dc(['hooks', 'off'], site), b = dc(['hooks', 'status'], site), r = turn('off', () => fs.writeFileSync(site + '/more.html', sad)), c = dc(['hooks', 'on'], site), d = turn('on', () => fs.writeFileSync(site + '/last.html', sad)); ok('hooks off, status and on work', a.code === 0 && / is off |disabled/.test(b.out) && !r.said && c.code === 0 && /last\.html/.test(d.said), [a.all, b.all, r.said, c.all, d.said].join('\n')); }
}
// Which files does the end of a turn find? Stand-ins for the engine and for the skill's own check note what they are given.
{ const skill = tmp + '/stand-in/scripts', log = tmp + '/log', home = tmp + '/home', w = (f, s = '<p>x') => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
  w(skill + '/turn', fs.readFileSync(root + '/scripts/turn')); w(skill + '/design-craft', 'cat >> "$LOG"\n'); w(skill + '/browser.mjs', `import fs from 'node:fs'; for (const a of process.argv.slice(3)) if (a !== '--offline') fs.appendFileSync(process.env.LOG, JSON.stringify({ opened: a }) + '\\n');`);
  w(home + '/.dc/engine-0.1.51', ''); fs.chmodSync(home + '/.dc/engine-0.1.51', 0o755);
  const call = (mode, event) => spawnSync('sh', [skill + '/turn', mode], { input: JSON.stringify(event), env: { ...env, TMPDIR: tmp, LOG: log, HOME: home, USERPROFILE: home, DESIGN_CRAFT_HOME: home + '/.dc', CLAUDE_PROJECT_DIR: '' } }), git = (d, ...a) => spawnSync('git', ['-C', d, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a]);
  { const d = tmp + '/old-node'; fs.mkdirSync(d); const own = fs.readFileSync(skill + '/browser.mjs'); w(skill + '/browser.mjs', 'process.exit(1)'); const once = () => { call('prompt', { session_id: 'oldnode', prompt: 'hi', cwd: d }); spawnSync('sh', ['-c', 'sleep 1.1']); w(d + '/x.html'); return String(call('end', { session_id: 'oldnode', cwd: d, hook_event_name: 'Stop', stop_hook_active: false }).stdout); }, a = once(), b = once(); fs.writeFileSync(skill + '/browser.mjs', own);
    ok('hook: a check that breaks off says so, once', /could not be opened, so nobody has looked/.test(a) && !!JSON.parse(a) && !b, a + '\n' + b); }
  const g = tmp + '/git'; w(g + '/old.html'); w(g + '/.gitignore', 'secret/\n'); git(g, 'init', '-q'); git(g, 'add', '-A'); git(g, 'commit', '-qm', 'a');
  const turns = [
    ['a plain folder', tmp + '/plain', d => { for (const f of ['index.html', 'a b/ü.html', 's/Card.TSX', 'node_modules/x.html', 'dist/x.css', 'x.min.css', 'notes.txt', '.hidden/x.html']) w(d + '/' + f); }, ['a b/ü.html', 'index.html', 's/Card.TSX']],
    ['a git project', g, d => { w(d + '/new.html'); w(d + '/sub/ü.css'); w(d + '/secret/x.html'); }, ['new.html', 'sub/ü.css']],
    ['a commit', g, d => { w(d + '/done.html'); git(d, 'add', '-A'); git(d, 'commit', '-qm', 'b'); }, ['done.html']],
    ['a folder inside a git project', g + '/sub', d => w(d + '/inner.html'), ['inner.html']],
    ['the home folder', home, d => { w(d + '/page.html'); w(d + '/Library/x/page.html'); }, ['page.html']],
    ['sixty new pages', tmp + '/many', d => { for (let i = 0; i < 60; i++) w(`${d}/p${i}.html`); }, 8]];
  for (const [, cwd] of turns) fs.mkdirSync(cwd, { recursive: true });
  for (const [name, cwd, work, want] of turns) { const id = name.replace(/ /g, ''); fs.rmSync(log, { force: true }); call('prompt', { session_id: id, prompt: 'hi', cwd }); spawnSync('sh', ['-c', 'sleep 1.1']); work(cwd); call('end', { session_id: id, cwd, hook_event_name: 'Stop', stop_hook_active: false });
    const noted = fs.existsSync(log) ? fs.readFileSync(log, 'utf8') : '', got = k => [...noted.matchAll(new RegExp(`"${k}":"([^"]*)"`, 'g'))].map(m => m[1].replace(cwd + '/', '')).sort(), read = got('file_path'), opened = got('opened');
    ok(`hook: finds what commands wrote in ${name}`, typeof want === 'number' ? read.length === want && opened.length === want : read.join() === want.join() && opened.join() === want.filter(f => /\.html$/.test(f)).join(), `read\n${read.join('\n') || '(nothing)'}\nopened\n${opened.join('\n') || '(nothing)'}`); } }
}

fs.rmSync(tmp, { recursive: true, force: true }); console.log(`\n${bad ? `${bad} of ${n} FAILED` : `all ${n} passed`}`); process.exitCode = bad ? 1 : 0;
