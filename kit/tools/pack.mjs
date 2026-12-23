// design-craft: makes one plain script out of the kit's modules, so that scenes, moments and motion.js also run on a page
// that is opened by double click (file://), where browsers refuse <script type="module" src>.
//   design-craft kit pack page-motion.js motion scene:raster-cut moment:photo-chapters
// Then at the end of <body>: <script src="page-motion.js"></script>. Link the style sheets by hand, as in the demos.
// three:<id> packs a 3D piece together with three.js (about 750 KB): load that file only when the visitor comes near it.
// Many scenes fetch GSAP from cdn.jsdelivr.net. To avoid that, put its files beside the page and add --gsap <folder>.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const argv = process.argv.slice(2); let gsap = 'https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/';
const g = argv.indexOf('--gsap'); if (g >= 0) gsap = argv.splice(g, 2)[1].replace(/\/?$/, '/');
const assets = fileURLToPath(new URL('../assets', import.meta.url)), [out, ...want] = argv.filter(x => !x.startsWith('-')); if (!want.length) { console.log('usage: design-craft kit pack <out.js> motion scene:<id> moment:<id> three:<id> [--gsap <folder>]'); process.exit(argv.some(x => /help|-h/.test(x)) ? 0 : 2); }
const seen = new Map(), code = []; let classic = false, split = false, three = false;
function library() {                                   // three.js as a plain script: its one export line becomes window.THREE
  const t = fs.readFileSync(assets + '/three/vendor/three.module.min.js', 'utf8'), i = t.lastIndexOf('export{');
  return `(() => {${t.slice(0, i)}window.THREE={${t.slice(i + 7, t.lastIndexOf('}')).split(',').map(x => { const [a, b] = x.trim().split(/\s+as\s+/); return `${b || a}:${a}`; }).join(',')}};})();`;
}
function mod(file) {                                   // one module becomes one function that returns its exports
  file = path.resolve(file); if (seen.has(file)) return seen.get(file);
  const name = '__m' + seen.size; seen.set(file, name); const outNames = [];
  let s = fs.readFileSync(file, 'utf8');
  if (file.endsWith(path.join('three', 'kit.js'))) s = s.replace(/new URL\((['`][^'`]+['`]), import\.meta\.url\)\.href/g, '$1').replaceAll('import(', 'Promise.reject(');      // three.js comes in this same file
  if (/import\.meta|import\(/.test(s)) throw new Error(file + ' loads other files while it runs: serve the page over http instead');
  s = s.replace(/^\s*import\s+(?:\*\s+as\s+(\w+)|(\{[^}]*\}))\s+from\s+['"]([^'"]+)['"];?/gm, (m, star, list, from) => { const n = mod(path.join(path.dirname(file), from)); return `const ${star || list.replace(/\s+as\s+/g, ': ')} = ${n};`; });
  s = s.replace(/^export\s+default\s+(async\s+)?function\s*(\w*)/gm, (m, a, n) => `const __d = ${a || ''}function ${n}`).replace(/^export\s+default\s+/gm, 'const __d = ');
  s = s.replace(/^export\s+((?:async\s+)?function|const|let|class)\s+(\w+)/gm, (m, k, n) => { outNames.push(n); return k + ' ' + n; });
  s = s.replace(/^export\s*\{([^}]*)\};?/gm, (m, l) => { for (const p of l.split(',').map(x => x.trim()).filter(Boolean)) { const [a, b] = p.split(/\s+as\s+/); outNames.push(b ? `${b}: ${a}` : a); } return ''; });
  code.push(`const ${name} = (() => {\n${s}\nreturn { ${[...outNames, ...(/const __d = /.test(s) ? ['default: __d'] : [])].join(', ')} };\n})();`); return name;
}
const run = [];
for (const w of want) {
  const [kind, id] = w.split(':');
  if (kind === 'motion') { mod(assets + '/motion/motion.js'); continue; }
  if (kind === 'moment') { const L = mod(assets + '/moments/lib.js'), m = mod(`${assets}/moments/${id}/moment.js`);
    run.push(`all('[data-moment="${id}"]', 'mo', el => { const L = ${L}, m = ${m}, on = m.phone === true; const still = () => on ? L.reduced() : L.still(); if (still()) el.dataset.momentStill = 'still'; m.default(el, opts(el.dataset.momentOpts), { ...L, reduced: still }); });`); continue; }
  if (kind === 'three') { if (!three) { three = true; code.unshift(library()); } const k = mod(assets + '/three/kit.js'), m = mod(`${assets}/three/${id}/piece.js`);
    run.push(`window.Three = Object.assign(window.Three || {}, { kit: ${k}, ${JSON.stringify(id)}: ${m}.default }); for (const el of document.querySelectorAll('[data-three="${id}"]:not([data-three-wait])')) ${k}.mount(el, ${m}.default);`); continue; }
  const src = fs.readFileSync(`${assets}/scenes/${id}/scene.js`, 'utf8');
  if (/classic\/classic\.js/.test(src)) { classic = true; split ||= /split:\s*true/.test(src);
    run.push(`later.push(() => all('[data-big-scene="${id}"]', 'sc', el => { el.classList.add('scene'); if (!window.gsap) { el.classList.add('is-rest'); return; } window.Scenes['${id}'](el, opts(el.dataset.bigSceneOpts)); }));`);
    code.push(`later0.push(() => {\n${fs.readFileSync(`${assets}/scenes/${id}/classic.js`, 'utf8')}\n});`); }
  else { const L = mod(assets + '/scenes/lib.js'), m = mod(`${assets}/scenes/${id}/scene.js`); run.push(`all('[data-big-scene="${id}"]', 'sc', el => { ${m}.default(el, opts(el.dataset.bigSceneOpts), ${L}); ${L}.ready(); });`); }
}
const load = classic ? `const get = u => new Promise(r => { const s = document.createElement('script'); s.src = u; s.async = false; s.onload = s.onerror = r; document.head.append(s); });
Promise.all(['gsap', 'ScrollTrigger'${split ? ", 'SplitText'" : ''}].map(n => get(${JSON.stringify(gsap)} + n + '.min.js'))).then(() => { (() => {\n${fs.readFileSync(assets + '/scenes/classic/stage.js', 'utf8')}\n})(); for (const f of [...later0, ...later]) f(); window.Stage && window.Stage.ready(); });` : '';
fs.writeFileSync(out, `/* packed by design-craft: ${want.join(', ')}. Each part names its author and license; without one it is from taste-skill (MIT) */\n(() => {\nconst html = document.documentElement, later = [], later0 = [];
const opts = t => { try { return JSON.parse(t || '{}'); } catch { return {}; } };
const all = (q, cls, f) => { html.classList.add(cls + '-js'); setTimeout(() => html.classList.add(cls + '-safe'), 2500); for (const el of document.querySelectorAll(q)) { if (cls === 'sc') el.classList.add('sc'); try { f(el); } catch (e) { console.warn(q, e); el.classList.remove('is-live'); el.classList.add(cls === 'sc' ? 'is-rest' : 'mo-safe'); } } };
${code.join('\n')}\n${run.join('\n')}\n${load}\n})();\n`);
console.log(`${out}: ${(fs.statSync(out).size / 1024).toFixed(0)} KB${classic ? ', and GSAP from ' + gsap : ''}`);
