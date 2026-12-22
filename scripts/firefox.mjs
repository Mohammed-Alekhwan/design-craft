// Opens a page in Firefox too, when it is installed, and says what is different from Chrome or Edge. Part of design-craft (Apache-2.0).
// "design-craft walk" uses it by itself. Nothing is pressed there: the page is opened, measured and photographed in a hidden Firefox with an empty profile.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';

const sleep = ms => new Promise(r => setTimeout(r, ms));

export function findFirefox() {
  const env = process.env, own = env.DESIGN_CRAFT_FIREFOX; if (own !== undefined) return existsSync(own) ? own : '';      // empty: leave Firefox out
  const windows = [env.ProgramFiles, env['ProgramFiles(x86)'], env.LOCALAPPDATA].filter(Boolean).flatMap(d => ['Mozilla Firefox', 'Firefox Developer Edition'].map(n => join(d, n, 'firefox.exe')));
  const mac = ['/Applications', join(env.HOME || '/', 'Applications')].map(d => d + '/Firefox.app/Contents/MacOS/firefox'), linux = (env.PATH || '').split(delimiter).filter(Boolean).flatMap(d => ['firefox', 'firefox-esr'].map(n => join(d, n)));
  return (process.platform === 'win32' ? windows : process.platform === 'darwin' ? mac : linux).find(p => existsSync(p)) || '';
}

// Runs inside the page, in both browsers: the size of every box as the layout made it, whatever moves or turns it. It must not use anything from outside itself.
export function boxes() {
  const out = [], seen = new Map(), root = document.documentElement, label = e => (e.getAttribute('aria-label') || e.innerText || e.alt || '').trim().replace(/\s+/g, ' ').slice(0, 40);
  const name = e => { if (e === document.body) return 'body'; const known = seen.get(e); if (known) return known; const p = e.parentElement; if (!p) return e.localName; const n = `${name(p)}>${e.localName}${[...p.children].filter(c => c.localName === e.localName).indexOf(e)}`; seen.set(e, n); return n; };
  for (const e of document.querySelectorAll('body *')) {
    if (!(e instanceof HTMLElement) || /^(script|style|template|noscript|option|br|wbr|source|track)$/.test(e.localName)) continue; const s = getComputedStyle(e);
    const hidden = !e.offsetWidth || !e.offsetHeight || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    out.push([name(e), hidden ? 0 : e.offsetWidth, hidden ? 0 : e.offsetHeight, /^inline$|contents|none/.test(s.display) ? 1 : 0, `${e.localName}${e.id ? '#' + e.id : typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/)[0] : ''}${label(e) ? ` "${label(e)}"` : ''}`]);
  }
  return JSON.stringify({ boxes: out, wide: document.scrollingElement.scrollWidth - root.clientWidth, height: document.scrollingElement.scrollHeight });
}

// What a person would notice: something is missing, much wider or narrower, or the page scrolls sideways. A line that breaks elsewhere is normal.
export function differences(here, there) {
  const lines = [], mine = new Map(here.boxes.map(b => [b[0], b])), told = [], inside = n => told.some(t => n.startsWith(t + '>'));
  if (there.wide > 1 && !(here.wide > 1)) lines.push(`the page scrolls sideways by ${there.wide} px in Firefox`);
  for (const [n, w, h, inline, label] of there.boxes) {
    const b = mine.get(n); if (!b || inside(n)) continue; const [, W, H] = b;
    if (!w !== !W) { if (Math.max(w * h, W * H) > 400) { told.push(n); lines.push(`${label} is visible in ${w ? 'Firefox' : 'Chrome'} only`); } }
    else if (!inline && !b[3] && Math.abs(w - W) > 24 && Math.abs(w - W) / Math.max(w, W) > .12) { told.push(n); lines.push(`${label} is ${w} px wide in Firefox and ${W} px in Chrome`); }
    else if (/^(select|input|button|textarea|img|video|canvas|iframe)/.test(label) && Math.abs(h - H) > 12 && Math.abs(h - H) / Math.max(h, H) > .25) { told.push(n); lines.push(`${label} is ${h} px tall in Firefox and ${H} px in Chrome`); }
  }
  return lines;
}

// Gives { '390x844': { boxes, wide, height, errors, picture } }. script runs in the page before its own scripts.
export async function inFirefox(exe, url, sizes, { script = '', dark = false, reduced = false, phone = false, zone = '', folder = '' } = {}) {
  const profile = mkdtempSync(join(tmpdir(), 'design-craft-firefox-')), result = {}; let ff, ws, id = 0;
  const kill = () => { if (ff?.pid && ff.exitCode === null) { if (process.platform === 'win32') spawnSync('taskkill', ['/pid', ff.pid, '/T', '/F'], { windowsHide: true, stdio: 'ignore' }); else ff.kill('SIGKILL'); } try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {} };
  process.on('exit', kill); const waiting = new Map(), errors = [];
  // No program may be started by a page (mailto:, tel:), and Firefox itself asks nothing of the network.
  writeFileSync(join(profile, 'user.js'), Object.entries({ 'network.protocol-handler.external-default': false, 'network.protocol-handler.warn-external-default': false, 'browser.shell.checkDefaultBrowser': false, 'app.update.disabledForTesting': true, 'datareporting.policy.dataSubmissionEnabled': false, 'toolkit.telemetry.reportingpolicy.firstRun': false, 'browser.startup.page': 0, 'browser.aboutwelcome.enabled': false, 'network.captive-portal-service.enabled': false, 'network.connectivity-service.enabled': false, 'extensions.systemAddon.update.enabled': false, 'services.settings.server': 'data:,', 'browser.safebrowsing.downloads.enabled': false, 'media.volume_scale': '0.0', 'webgl.force-enabled': true, 'ui.prefersReducedMotion': reduced ? 1 : 0, ...(phone && { 'ui.primaryPointerCapabilities': 1, 'ui.allPointerCapabilities': 1 }), 'layout.css.prefers-color-scheme.content-override': dark ? 0 : 1 }).map(([k, v]) => `user_pref(${JSON.stringify(k)}, ${JSON.stringify(v)});`).join('\n'));
  try {
    ff = spawn(exe, ['--headless', '--no-remote', '--wait-for-browser', '--profile', profile, '--remote-debugging-port', '0'], { stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true, env: { ...process.env, MOZ_REMOTE_SETTINGS_DEVTOOLS: '1' } });
    const at = await new Promise((yes, no) => { let words = ''; ff.stderr.on('data', d => { words = (words + d).slice(-4000); const m = words.match(/WebDriver BiDi listening on (ws:\/\/\S+)/); if (m) yes(m[1]); }); ff.on('error', no); ff.on('exit', () => no(new Error('it closed by itself'))); setTimeout(() => no(new Error('it did not start within 30 seconds')), 30000).unref(); });
    ws = new WebSocket(at + '/session'); await new Promise((yes, no) => { ws.onopen = yes; ws.onerror = () => no(new Error('no connection')); });
    ws.onmessage = ({ data }) => { const m = JSON.parse(data); if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); m.type === 'error' ? w?.no(new Error(m.message.slice(0, 200))) : w?.yes(m.result); } else if (m.method === 'log.entryAdded' && m.params.type === 'javascript' && m.params.level === 'error') errors.push(m.params.text); };
    const ask = (method, params = {}) => new Promise((yes, no) => { const n = ++id; waiting.set(n, { yes, no }); ws.send(JSON.stringify({ id: n, method, params })); setTimeout(() => waiting.delete(n) && no(new Error(method + ' took too long')), 25000).unref(); });
    await ask('session.new', { capabilities: {} }); await ask('session.subscribe', { events: ['log.entryAdded'] }); if (script) await ask('script.addPreloadScript', { functionDeclaration: `() => { ${script} }` });
    for (const [width, height] of sizes) {
      const { context } = await ask('browsingContext.create', { type: 'tab' }); await ask('browsingContext.setViewport', { context, viewport: { width, height } }); if (zone) await ask('emulation.setTimezoneOverride', { timezone: zone, contexts: [context] }).catch(() => {}); errors.length = 0;
      await ask('browsingContext.navigate', { context, url, wait: 'complete' }); const run = async expression => (await ask('script.evaluate', { expression, target: { context }, awaitPromise: true })).result?.value;
      await run('document.fonts.ready.then(() => 1)'); await sleep(1500); const key = `${width}x${height}`; result[key] = { ...JSON.parse(await run(`(${boxes})()`)), errors: [...new Set(errors)] };
      if (folder) { const file = join(folder, `${width}-firefox.png`); writeFileSync(file, Buffer.from((await ask('browsingContext.captureScreenshot', { context, origin: 'document' })).data, 'base64')); result[key].picture = file; }
      await ask('browsingContext.close', { context }).catch(() => {});
    }
    await Promise.race([ask('browser.close').catch(() => {}), sleep(3000)]);
  } finally {
    try { ws?.close(); } catch {} for (let i = 0; i < 20 && ff?.exitCode === null; i++) await sleep(100); kill(); process.off('exit', kill);
  }
  return result;
}
