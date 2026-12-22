// node tests/browsers.mjs <webkit|firefox|chromium|safari> <out folder> [pages...]: opens pages in another browser and says what differs from Chromium's idea of them.
// "safari" is the real Safari of a Mac, through safaridriver. The others need the npm package playwright.
import { spawn, spawnSync } from 'node:child_process'; import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url))), [engine, out, ...given] = process.argv.slice(2), wait = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(out, { recursive: true });
const pages = given.length ? given : ['tests/parts.html', 'tests/page.html', ...(fs.existsSync(root + '/pages') ? fs.readdirSync(root + '/pages').filter(f => f.endsWith('.html')).map(f => 'pages/' + f) : [])];
const kinds = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg', woff2: 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': kinds[f.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); }).listen(0); await new Promise(r => server.once('listening', r)); const base = `http://localhost:${server.address().port}/`;
// what the page says about itself; runs inside the page
const inside = `(() => { const W = innerWidth, r = { wide: document.scrollingElement.scrollWidth - document.documentElement.clientWidth, height: document.scrollingElement.scrollHeight, out: [], boxes: {}, report: window.report || null, errors: window.__errors || [] };
  const own = e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
  for (const e of document.querySelectorAll('h1,h2,h3,p,a,button,input,select,label,li,td,legend,summary,canvas,svg,img')) { const b = e.getBoundingClientRect(), s = getComputedStyle(e); if (!b.width || !b.height || s.visibility === 'hidden' || +s.opacity === 0) continue;
    if (own(e) && b.right > W + 3 && b.left < W && !e.closest('[style*=overflow]') && r.out.length < 5) { let c = 0; for (let p = e.parentElement; p; p = p.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowX)) { c = 1; break; } if (!c) r.out.push(e.localName + ' "' + e.textContent.trim().slice(0, 40) + '" ends ' + Math.round(b.right - W) + ' px outside'); }
    const name = e.localName + ' ' + (e.textContent.trim().replace(/\\s+/g, ' ').slice(0, 40) || e.id || e.className.baseVal || e.className || ''); if (!(name in r.boxes)) r.boxes[name] = [b.left, b.top + scrollY, b.width, b.height].map(Math.round); }
  return r; })()`;
const errorsFirst = `window.__errors = []; addEventListener('error', e => __errors.push((e.message || 'did not load: ' + (e.target.src || e.target.href)) + (e.lineno ? ' line ' + e.lineno : '')), true); addEventListener('unhandledrejection', e => __errors.push('promise: ' + (e.reason && e.reason.message || e.reason)));`;
const sizes = [[390, 844], [1440, 900]], results = {};
const settle = async run => { for (let i = 0; i < 60; i++) { const r = await run('window.report ? !!window.report.done : document.readyState === "complete"'); if (r) break; await wait(1000); } await wait(1800); };
const save = (page, w, r, png, extra = []) => { const name = path.basename(page, '.html') + '-' + w; fs.writeFileSync(path.join(out, `${engine}-${name}.png`), png); results[name] = r; r.errors = [...new Set([...r.errors, ...extra])];
  console.log(`${name}: ${r.height} px high${r.wide > 0 ? `, SCROLLS SIDEWAYS by ${r.wide} px` : ''}`); for (const e of r.errors) console.log('    error ' + String(e).slice(0, 300)); for (const o of r.out) console.log('    ' + o); if (r.report) for (const [k, v] of Object.entries(r.report)) console.log(`    ${k}: ${v}`); };

if (engine !== 'safari') {
  const { default: pw } = await import('playwright'); const b = await pw[engine].launch(engine === 'chromium' ? { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : {}); console.log(`${engine} ${b.version()}\n`);
  for (const p of pages) for (const [width, height] of sizes) { const c = await b.newContext({ viewport: { width, height }, deviceScaleFactor: 1, ...(engine !== 'firefox' && width < 600 ? { isMobile: true, hasTouch: true } : {}) }), t = await c.newPage(), extra = []; t.on('pageerror', e => extra.push(e.message)); t.on('console', m => m.type() === 'error' && extra.push(m.text()));
    try { await t.addInitScript(errorsFirst); await t.goto(base + p, { waitUntil: 'load', timeout: 60000 }); await settle(s => t.evaluate(s)); save(p, width, await t.evaluate(inside), await t.screenshot({ timeout: 60000 }), extra); await t.screenshot({ path: path.join(out, `${engine}-${path.basename(p, '.html')}-${width}-all.png`), fullPage: true, timeout: 60000 }).catch(e => console.log('    no full picture: ' + e.message.split('\n')[0])); } catch (e) { console.log(`${p} ${width}: ${e.message.split('\n')[0]}`); } await c.close(); }
  await b.close();
} else {
  const port = 4461, d = spawn('safaridriver', ['-p', port], { stdio: 'inherit' }); await wait(2500);
  const call = async (method, at, body) => { const r = await fetch(`http://localhost:${port}${at}`, { method, headers: { 'content-type': 'application/json' }, body: body && JSON.stringify(body) }), j = await r.json(); if (!r.ok) throw new Error(JSON.stringify(j.value).slice(0, 300)); return j.value; };
  const s = await call('POST', '/session', { capabilities: { alwaysMatch: { browserName: 'safari' } } }), at = '/session/' + s.sessionId; console.log(`Safari ${s.capabilities.browserVersion} on macOS ${spawnSync('sw_vers', ['-productVersion'], { encoding: 'utf8' }).stdout.trim()}\n`);
  const run = code => call('POST', at + '/execute/sync', { script: 'return ' + code, args: [] }); await call('POST', at + '/timeouts', { script: 90000, pageLoad: 90000 });
  for (const p of pages) for (const [w, h] of [[390, 844], [1280, 800]]) try {
    await call('POST', at + '/window/rect', { x: 0, y: 0, width: w, height: h + 80 }); await call('POST', at + '/url', { url: base + p }); await settle(run); const r = await run(inside), size = await run('[innerWidth, innerHeight]'); r.window = size; const png = Buffer.from(await call('GET', at + '/screenshot'), 'base64'); save(p, w, r, png); console.log(`    window ${size.join(' x ')}`);
  } catch (e) { console.log(`${p} ${w}: ${e.message}`); }
  await call('DELETE', at).catch(() => {}); d.kill();
}
fs.writeFileSync(path.join(out, engine + '.json'), JSON.stringify(results)); server.close();
