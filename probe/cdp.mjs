// Two pages under one hand: the web view on the simulated phone and Chrome on this computer at the phone's size.
import { execFileSync, spawn } from 'node:child_process'; import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path';
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const adb = (...a) => { try { return execFileSync('adb', a, { timeout: 60e3, maxBuffer: 1e8 }).toString().replaceAll('\r', '').trim(); } catch (e) { return 'adb: ' + String(e.message).slice(0, 160); } };
export const sh = c => adb('shell', c);
export const shot = f => { fs.writeFileSync(f, execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1e8, timeout: 60e3 })); return f; };
const K = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', avif: 'image/avif', woff2: 'font/woff2', mp4: 'video/mp4', webm: 'video/webm', glb: 'model/gltf-binary', wasm: 'application/wasm' };
export const PORT = 4603; export const serve = () => new Promise(r => http.createServer((q, s) => { const f = '.' + decodeURIComponent(q.url.split('?')[0]); fs.readFile(f, (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': K[path.extname(f).slice(1)] || 'application/octet-stream' }); s.end(d); }); }).listen(PORT, r));
export async function join(port) {
  let t; for (let i = 0; i < 40 && !t; i++) { try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page' && x.webSocketDebuggerUrl); } catch {} if (!t) await wait(500); } if (!t) throw new Error('no page at ' + port);
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error('no socket')); }); let n = 0; const open = new Map(), errors = [];
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { const p = open.get(d.id); open.delete(d.id); d.error ? p?.[1](new Error(d.error.message)) : p?.[0](d.result); } else if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description?.split('\n')[0] || d.params.exceptionDetails.text); };
  const send = (method, params = {}, most = 40e3) => new Promise((r, j) => { const id = ++n; const t = setTimeout(() => { open.delete(id); j(new Error('no answer to ' + method)); }, most); open.set(id, [v => { clearTimeout(t); r(v); }, e => { clearTimeout(t); j(e); }]); ws.send(JSON.stringify({ id, method, params })); });
  const run = async (js, most) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true, userGesture: true }, most); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description?.split('\n')[0] || r.exceptionDetails.text); return r.result.value; };
  await send('Runtime.enable'); await send('Page.enable');
  const go = async (u, rest = 1500) => { errors.length = 0; await send('Page.navigate', { url: u }); for (let i = 0; i < 60; i++) { await wait(250); try { if (await run(`location.href.startsWith(${JSON.stringify(u.split('#')[0])}) && document.readyState === 'complete'`)) break; } catch {} } await run('document.fonts.ready.then(() => 1)').catch(() => {}); await wait(rest); };
  return { send, run, go, errors, close: () => ws.close() };
}
export async function phone(url = `http://localhost:${PORT}/probe/empty.html`) {
  adb('reverse', `tcp:${PORT}`, `tcp:${PORT}`); sh(`am start -W -n lab.page/.Main -d '${url}'`); await wait(3000); const pid = sh('pidof lab.page').split(' ')[0]; if (!/^\d+$/.test(pid)) throw new Error('the app does not run: ' + pid);
  adb('forward', '--remove-all'); adb('forward', 'tcp:9333', `localabstract:webview_devtools_remote_${pid}`); const p = await join(9333); await p.go(url, 500);
  // where the page starts on the screen: one real tap tells it
  await p.run(`(() => { window.__t = null; addEventListener('pointerdown', e => window.__t = [e.clientX, e.clientY, e.pointerType, devicePixelRatio], { once: true, capture: true }); })()`); sh('input tap 540 1300'); await wait(1200); const t = await p.run('window.__t'); if (!t) throw new Error('the tap did not reach the page');
  p.ratio = t[3]; p.left = 540 - t[0] * t[3]; p.top = 1300 - t[1] * t[3]; p.kind = t[2];
  const at = (x, y) => [Math.round(p.left + x * p.ratio), Math.round(p.top + y * p.ratio)];
  p.tap = (x, y) => sh('input tap ' + at(x, y).join(' ')); p.swipe = (a, b, c, d, ms = 250) => sh(`input swipe ${at(a, b).join(' ')} ${at(c, d).join(' ')} ${ms}`); return p;
}
export async function computer(width, height, ratio) {
  const dir = fs.mkdtempSync('/tmp/c-'); const c = spawn('google-chrome', ['--headless=new', '--no-first-run', '--no-sandbox', '--hide-scrollbars', '--remote-debugging-port=9444', '--user-data-dir=' + dir, 'about:blank'], { stdio: 'ignore' });
  const p = await join(9444); p.stop = () => c.kill(); await p.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: ratio, mobile: true, screenWidth: width, screenHeight: height }); await p.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  const ua = (await p.run('navigator.userAgent')).replace(/\(X11[^)]*\)/, '(Linux; Android 10; K)').replace('Headless', '').replace('Safari/', 'Mobile Safari/'); await p.send('Emulation.setUserAgentOverride', { userAgent: ua, platform: 'Linux armv81' }); return p;
}
