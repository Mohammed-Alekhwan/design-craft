// node probe/run.mjs <engine>: opens the pages of probe/list.mjs and prints what their code gives
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import list from './list.mjs'; import pw from 'playwright';
const engine = process.argv[2], root = process.cwd(), kinds = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg', woff2: 'font/woff2', json: 'application/json', mp4: 'video/mp4' };
const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': kinds[f.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); }).listen(4600);
const b = await pw[engine].launch(engine === 'chromium' ? { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : {}); fs.mkdirSync('probe/out', { recursive: true });
for (const [i, { page, size = [1280, 800], wait = 1500, js = '1', before = '', actions = '', name = page.split('/').slice(-2).join('~').replace('.html', '') }] of list.entries()) {
  const c = await b.newContext({ viewport: { width: size[0], height: size[1] } }), t = await c.newPage(); const said = new Set(); t.on('pageerror', e => said.add('error ' + e.message.slice(0, 300))); t.on('console', m => /error|warn/.test(m.type()) && !/404/.test(m.text()) && said.add(m.type() + ' ' + m.text().slice(0, 300)));
  console.log(`== ${i + 1} ${name}`); try { if (before) await t.addInitScript(before); await t.goto('http://localhost:4600/' + page, { waitUntil: 'load' }); await t.waitForTimeout(wait); if (actions) await new Function('t', `return (async () => { ${actions} })()`)(t);
    const r = await t.evaluate(js); console.log(typeof r === 'string' ? r : JSON.stringify(r)); await t.screenshot({ path: `probe/out/${engine}-${i + 1}-${name}.jpg`, type: 'jpeg', quality: 70 }); } catch (e) { console.log('FAILED ' + e.message.split('\n')[0]); }
  for (const s of said) console.log('   ' + s); await c.close(); }
await b.close(); server.close();
