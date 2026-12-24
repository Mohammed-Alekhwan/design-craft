// Uses a page the way a person would, in a hidden browser. Part of design-craft (Apache-2.0).
//   design-craft try  <page> [options] "step" "step" ...    act on the page and take pictures
//   design-craft walk <page> [--at 390x844,1440x900] ["step" ...]   look for faults a code scan cannot see
//   design-craft check <page> ... [--offline <page> ...]   the few sure faults of whole pages, within seconds. scripts/turn runs it at the end of a turn
// Needs Node and Edge, Chrome or Chromium. Nothing is installed, and nothing leaves this computer
// except what the page itself loads.
//
// Parts: 1 command line, 2 browser, 3 tab, 4 code that runs inside the page, 5 pictures, 6 try, 7 walk, 8 start.
import { spawn } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { inflateSync } from 'node:zlib';
import { boxes, differences, findFirefox, inFirefox } from './firefox.mjs';
import { safariTraps } from './safari.mjs';

const HELP = `Usage: design-craft try <page or address> [--at 390x844,1440x900] [--out folder] [--reduced] [--dark] [--no-scripts] [--now 2027-02-20T19:30,2027-02-21T10:00] [--zone Europe/London] "step" "step" ...
Put each step in quotes. All steps run once per size, each time in a fresh browser. Below 768 px wide, clicks and drags are touches.
--now lets the page believe it is another day and time: the evening before the last day, a closed day, out of season.
       The clock runs on from there, and a reload sets it back to that moment. Several times with commas: all steps run once for each.
--zone Europe/London lets it stand in the client's town. Without it, --now is the time on this computer.
--no-scripts shows the page as it is before its scripts come, or when they never do.
A target is the visible text or label of a control, or a CSS selector. Several matches: "Add >> 2" is the second, ".card >> Add" looks inside .card.
  click <target>              says so when nothing on the page changed
  hold <target>               keeps it pressed, to see the pressed state: "hold Buy" "shot pressed" "release"
  hover <target>                         press Tab [times]  (Enter, Escape, ArrowDown, Shift+Tab, Ctrl+K ...)
  type <target> = text        replaces the text. Also picks a <select> option, sets a date, or a file input's path
  drag <target> 0.5           a slider, to half its range
  drag <target> 120 0         by pixels, right and down     drag <target> to <target>
  scroll <target|px|end>      wait <ms>                     reload
  see <text>                  fail if a person cannot see this text (waits up to 2 seconds)      gone <text>  the opposite
  shot [name]                 the screen                    shot-full [name]   the whole page, small on long pages
  save <file.png | file.jpg>  the whole page, or the screen at half size, as that file; <file = expression> saves a data: address
  sheet [name]                the whole page as screens side by side, large enough to read
  print [name]                PDF as printed, A4 unless the page sets @page size
  text <factor> [setting|app] make text larger, as phones do, and list what no longer fits: text 2 (headlines already that big stay).
                              text 2 setting: the font size in the browser's settings instead, which also moves rem, em and queries that use them
                              text 1.3 app: every letter, big headlines too, as Android does with a page opened inside another app
  stress long|arabic          replace the words with longer ones, or with Arabic from right to left
  js <expression>             print a value
Links to another site or program (https://wa.me/..., mailto:, tel:), print and share are never opened. The run prints "would open: ..." and stays on the page.
What a page copies is printed as "copied: ..." and stays inside the test. The clipboard of this computer is neither read nor changed.
Every address on this computer counts as the same site. Pictures, fonts and frames from elsewhere load as usual. Downloads are not saved.
Usage: design-craft walk <page or address> [--at 390x844,1440x900] [--dark] [--now 2027-02-20T19:30] [--zone Europe/London] ["step" "step" ...]
With steps, walk does those first and then checks the screen they lead to: design-craft walk app.html "click Start visit"`;

const sleep = ms => new Promise(r => setTimeout(r, ms));
class Stop extends Error {}                       // ends the run: nothing after it could work

// ---------------------------------------------------------------- 1. command line

const VERBS = ['click', 'hold', 'release', 'hover', 'press', 'key', 'type', 'drag', 'scroll', 'wait', 'reload', 'see', 'gone', 'shot', 'shot-full', 'sheet', 'print', 'text', 'stress', 'js', 'save'];
const NEEDS_MORE = ['click', 'hold', 'hover', 'press', 'key', 'type', 'drag', 'scroll', 'see', 'gone', 'text', 'stress', 'js'];

function readCommand([mode, ...argv]) {
  if (mode === 'check' && argv.some(a => !a.startsWith('--')) && argv.every(a => a === '--offline' || !a.startsWith('--'))) { const cut = argv.indexOf('--offline'); return { mode, steps: [], pages: argv.filter(a => a !== '--offline').map((page, i) => ({ page, url: address(page), offline: cut >= 0 && i >= cut })) }; }
  const o = { mode, page: '', at: mode === 'walk' ? '390x844,1440x900' : '390x844', out: '', reduced: false, dark: false, steps: [] };
  while (argv.length) {
    const [, a, inline] = argv[0].match(/^(--[a-z]+)=(.*)$/s) || [, argv[0]]; argv.shift();
    if (a === '--help' || a === '-h') { console.log(HELP); process.exit(0); }
    if (a === '--at' || a === '--viewport') o.at = inline ?? argv.shift() ?? '';
    else if (a === '--out') o.out = inline ?? argv.shift() ?? '';
    else if (a === '--reduced') o.reduced = true;
    else if (a === '--dark') o.dark = true;
    else if (a === '--no-scripts') o.bare = true;
    else if (a === '--now') { o.times = (inline ?? argv.shift() ?? '').replace(/[,\s]+$/, '').split(/,\s*(?=\d{4}-\d\d-\d\d)/).map(t => t.trim().replace(/^(\d{4}-\d\d-\d\d)$/, '$1T12:00').replace(/^(\d{4}-\d\d-\d\d) /, '$1T')); o.now = o.times[0]; const bad = o.times.find(t => { const [, y, m, d] = t.match(/^(\d{4})-(\d\d)-(\d\d)/) || []; return !Number.isFinite(new Date(t).getTime()) || d > new Date(y, m, 0).getDate(); }); if (bad !== undefined) throw new Stop(`cannot read the time "${bad}". Write --now 2027-02-20T19:30`); }
    else if (a === '--zone') { o.zone = (inline ?? argv.shift() ?? '').trim(); try { new Intl.DateTimeFormat('en', { timeZone: o.zone || '-' }); } catch { throw new Stop(`cannot read the time zone "${o.zone}". Write it like --zone Europe/London`); } }
    else if (a.startsWith('--')) throw new Stop(`unknown option ${a}. Options are --at, --out, --reduced, --dark, --no-scripts, --now and --zone.`);
    else if (!o.page) o.page = a;
    else o.steps.push(a.trim());
  }
  if (!['try', 'walk'].includes(mode) || !o.page) { console.error(HELP); process.exit(2); }
  o.sizes = o.at.split(',').map(s => s.trim().split(/[x×]/i).map(Number));
  if (o.sizes.some(s => s.length !== 2 || !s.every(n => n >= 100 && n <= 8000))) throw new Stop(`cannot read the size "${o.at}". Write width x height, such as 390x844 or 390x844,1440x900.`);
  for (const step of o.steps) {
    const [verb] = step.split(/\s/, 1), rest = step.slice(verb.length).trim();
    if (!VERBS.includes(verb)) throw new Stop(`unknown step "${step}". Steps start with: ${VERBS.join(', ')}. Put each whole step in quotes.`);
    if (!rest && NEEDS_MORE.includes(verb)) throw new Stop(`the step "${verb}" needs more after it. Put each whole step in quotes, such as "click Menu".`);
    if (mode === 'walk' && /^(shot|shot-full|sheet|print|text|stress)$/.test(verb)) throw new Stop(`walk uses its steps only to get to a screen, so "${step}" belongs in try.`);
  }
  if (o.bare && mode === 'walk') throw new Stop('--no-scripts belongs in try.');
  if (o.times?.length > 1 && mode === 'walk') throw new Stop('walk checks one moment: write one time after --now. Several belong in try.');
  o.url = address(o.page);
  return o;
}

function address(page) {
  if (/^(https?|file|data):/i.test(page)) return page;
  if (/^(localhost|\d+\.\d+\.\d+\.\d+|[\w.-]{2,}:\d+)([:/?#]|$)/i.test(page)) return 'http://' + page;
  const [, file, tail = ''] = page.match(/^(.*?)([?#].*)?$/s);            // page.html?tab=2#prices works for local files too
  for (const [name, end] of [[page, ''], [file, tail]]) {
    let path = resolve(process.platform === 'win32' ? name.replace(/^\/([a-z])\//i, '$1:/').replace(/^\/tmp\//, () => tmpdir() + '/') : name);   // Git Bash paths
    if (name && existsSync(path) && statSync(path).isDirectory()) path = join(path, 'index.html');
    if (name && existsSync(path)) return pathToFileURL(path).href + end;
  }
  throw new Stop(`cannot find "${page}" from ${process.cwd()}. Give a path to a file, or an address such as http://localhost:3000.`);
}

// ---------------------------------------------------------------- 2. browser

const PROFILE = 'design-craft-run-';
let browser, profile, lastId = 0, closing = false;
const waiting = new Map(), tabs = new Map();

function findBrowser() {
  const env = process.env, own = env.DESIGN_CRAFT_BROWSER;
  if (own) { if (existsSync(own)) return own; throw new Stop(`DESIGN_CRAFT_BROWSER points to ${own}, which does not exist.`); }
  const windows = [env['ProgramFiles(x86)'], env.ProgramFiles, env.LOCALAPPDATA].filter(Boolean).flatMap(d => ['Microsoft/Edge/Application/msedge.exe', 'Google/Chrome/Application/chrome.exe'].map(p => join(d, p)));
  const mac = ['Google Chrome', 'Microsoft Edge', 'Chromium'].flatMap(n => ['/Applications', join(env.HOME || '/', 'Applications')].map(d => `${d}/${n}.app/Contents/MacOS/${n}`));
  const linux = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge', 'microsoft-edge-stable'].flatMap(n => (env.PATH || '').split(delimiter).filter(Boolean).map(d => join(d, n)));
  const found = (process.platform === 'win32' ? windows : process.platform === 'darwin' ? mac : linux).find(p => existsSync(p));
  if (!found) throw new Stop('no Edge, Chrome or Chromium found. Set DESIGN_CRAFT_BROWSER to the path of one.');
  return found;
}

// The browser talks over a pipe, not a port. It closes by itself however this process ends, and two runs cannot meet.
async function startBrowser() {
  const exe = findBrowser();
  for (const name of readdirSync(tmpdir())) {     // folders left by a run that was killed
    const pid = name.startsWith(PROFILE) && Number(name.slice(PROFILE.length).split('-')[0]);
    if (pid && !alive(pid)) try { rmSync(join(tmpdir(), name), { recursive: true, force: true }); } catch {}
  }
  profile = mkdtempSync(join(tmpdir(), `${PROFILE}${process.pid}-`));
  // A page must never start a program on this computer: mailto:, tel: and the like would open a window in front of the user.
  // The browser refuses every address outside this list before it looks for a program. Tab.open checks that it does.
  mkdirSync(join(profile, 'Default')); writeFileSync(join(profile, 'Default', 'Preferences'), JSON.stringify({ download: { default_directory: profile }, policy: { url_blocklist: ['*'], url_allowlist: ['http://*', 'https://*', 'file://*', 'data:*', 'blob:*', 'about:*'] } }));
  const flags = ['--headless=new', '--remote-debugging-pipe', `--user-data-dir=${profile}`, '--no-startup-window', '--no-first-run', '--no-default-browser-check', '--edge-skip-compat-layer-relaunch',
    '--disable-extensions', '--disable-sync', '--disable-background-networking', '--disable-component-update', '--disable-default-apps', '--disable-breakpad', '--mute-audio',
    '--disable-component-extensions-with-background-pages', '--disable-features=SpareRendererForSitePerProcess,Translate,LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests',      // half the processes, and a quicker end; a page may call a server on this computer
    '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling',    // two tabs work at full speed together
    '--force-color-profile=srgb', '--disable-lcd-text', '--enable-unsafe-swiftshader',      // the last one: 3D also on a computer without a graphics card
    // the administrator cannot use the sandbox, and a container is a closed box of its own that rarely allows one
    ...(process.platform === 'linux' && (process.getuid() === 0 || existsSync('/.dockerenv') || existsSync('/run/.containerenv')) ? ['--no-sandbox'] : [])];
  browser = spawn(exe, flags, { stdio: ['ignore', 'ignore', 'pipe', 'pipe', 'pipe'], windowsHide: true });
  let words = ''; browser.stderr.on('data', d => { words = (words + d).slice(-6000); });
  const gone = why => { if (!closing) for (const w of waiting.values()) w.no(new Stop(/sandbox/i.test(words) && process.platform === 'linux' ? `the browser ${exe} did not start, because this computer does not let it use its sandbox. A Chrome or Chromium installed from the system's own packages may. Set DESIGN_CRAFT_BROWSER to the path of one.` : `the browser ${why}. ${words.trim().split('\n').pop()}`)); waiting.clear(); };
  browser.on('error', e => gone('did not start: ' + e.message)); browser.on('exit', code => gone(`closed by itself (${code})`));
  browser.stdio[3].on('error', () => {});
  let parts = [];
  browser.stdio[4].on('data', chunk => {          // messages end with a zero byte
    for (let end; (end = chunk.indexOf(0)) >= 0; chunk = chunk.subarray(end + 1)) { const whole = Buffer.concat([...parts, chunk.subarray(0, end)]); parts = []; receive(JSON.parse(whole.toString())); }
    if (chunk.length) parts.push(chunk);
  });
  const { userAgent } = await send('Browser.getVersion'), edge = /Edg\//.test(userAgent), version = /Chrome\/(\d+)/.exec(userAgent)?.[1] || ''; visitor.userAgent = userAgent.replaceAll('Headless', '');
  visitor.userAgentMetadata = { brands: ['Chromium', edge ? 'Microsoft Edge' : 'Google Chrome'].map(brand => ({ brand, version })), platform: { win32: 'Windows', darwin: 'macOS' }[process.platform] || 'Linux', platformVersion: '', architecture: '', model: '', mobile: false };
  await send('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: true, flatten: true, filter: [{ type: 'page' }] });      // a new window waits until it is guarded
}
function alive(pid) { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } }

function send(method, params = {}, sessionId, patience = +process.env.DESIGN_CRAFT_PATIENCE || 20000) {
  return new Promise((ok, no) => {
    const id = ++lastId, timer = setTimeout(() => { waiting.delete(id); no(new Stop('the page stopped answering. A script on it may be running without end.')); }, patience);
    waiting.set(id, { ok: v => { clearTimeout(timer); ok(v); }, no: e => { clearTimeout(timer); no(e); } });
    browser.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0');
  });
}
function receive(m) {
  if (m.method === 'Target.attachedToTarget') return attached(m.params);
  if (!m.id) return tabs.get(m.sessionId)?.event(m.method, m.params);
  const w = waiting.get(m.id); waiting.delete(m.id);
  if (m.error) w?.no(new Error(m.error.message)); else w?.ok(m.result);
}

const visitor = {};                                // the name a visitor's browser gives. Pages may keep still for "HeadlessChrome", and then nobody sees what they really do
const born = new Map();                           // pages this program asked for: target, session
function attached({ sessionId, targetInfo: { targetId, browserContextId } }) {
  const from = [...tabs.values()].find(t => t.context === browserContextId); if (!from) return born.set(targetId, sessionId);
  const t = Object.assign(new Tab(), { w: from.w, h: from.h, phone: from.phone, home: from.home, context: browserContextId, sessionId, targetId, opener: from.opener || from, say: l => from.say(l) });
  tabs.set(sessionId, t); t.guard().then(() => t.opener.send('Page.bringToFront')).catch(() => {});      // it may load, behind the page under test
}

async function finish(code) {
  if (closing) return; closing = true;
  if (browser?.pid && browser.exitCode === null && browser.signalCode === null) { const over = new Promise(r => browser.once('exit', r)); browser.kill(); await Promise.race([over, sleep(2000)]); }
  let left = !!profile; for (let i = 0; left && i < 10; i++) try { rmSync(profile, { recursive: true, force: true }); left = false; } catch { await sleep(100); }
  // A busy Windows can hold the files for some seconds. Nobody has to wait for that: a small helper deletes them and ends.
  if (left) spawn(process.execPath, ['-e', `let n = 0; const again = () => { try { require('fs').rmSync(${JSON.stringify(profile)}, { recursive: true, force: true }); } catch { if (++n < 90) setTimeout(again, 1000); } }; again();`], { cwd: tmpdir(), detached: true, stdio: 'ignore', windowsHide: true }).unref();
  process.exit(code);
}

// ---------------------------------------------------------------- 3. tab

// One page at one size, with its own cookies and storage. `problems` collects what a visitor's console would show.
class Tab {
  problems = new Set(); warnings = new Set(); barred = new Set(); requests = new Map(); told = new Set(); drag = null; busy = false; pages = 0; awaited = 0; say = console.log;
  static async open(w, h, { reduced = false, dark = false, bare = false, now = '', zone = '', url = '', offline = false, soft = true } = {}) {
    const { browserContextId } = await send('Target.createBrowserContext', offline ? { proxyServer: '127.0.0.1:9', proxyBypassList: '<-loopback>' } : {});      // offline: every request, also to this computer, goes to a door where nobody answers
    const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId, newWindow: true });
    for (let i = 0; i < 500 && !born.has(targetId); i++) await sleep(10);
    const t = Object.assign(new Tab(), { w, h, phone: w < 768, home: site(url), context: browserContextId, sessionId: born.get(targetId), targetId }); tabs.set(t.sessionId, t);
    t.bare = bare; await t.guard(); if (bare) await t.scripts(false); if (zone) await t.send('Emulation.setTimezoneOverride', { timezoneId: zone });
    if (!soft) await t.send('Page.addScriptToEvaluateOnNewDocument', { source: 'window.TASTE_THREE = { ...window.TASTE_THREE, soft: false }' });      // the kit's 3D as visitors get it: only with a graphics card
    if (now) await t.send('Page.addScriptToEvaluateOnNewDocument', { source: `(${otherTime})(${JSON.stringify(now)})` });
    await Promise.all([
      ...['Runtime', 'Network', 'DOM'].map(d => t.send(d + '.enable')), t.resize(w, h),
      t.bars(!t.phone),                           // a desktop scroll bar takes room, and visitors see it
      t.send('Emulation.setFocusEmulationEnabled', { enabled: true }),
      t.send('Emulation.setTouchEmulationEnabled', { enabled: t.phone, maxTouchPoints: 5 }),
      t.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }, { name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' }] })]);
    if (!/BLOCKED_BY_ADMINISTRATOR/.test((await t.send('Page.navigate', { url: 'design-craft-check:' })).errorText)) throw new Stop('this browser would let a page start other programs, so nothing was opened. Set DESIGN_CRAFT_BROWSER to the path of another Edge or Chrome.');
    return t;
  }
  // What every window needs before its page runs: nothing appears on the user's screen, nothing is saved, no other site is opened.
  async guard() {
    await Promise.all([this.send('Page.enable'), this.send('Runtime.enable'), this.send('Browser.setDownloadBehavior', { behavior: 'deny', browserContextId: this.context, eventsEnabled: true }),
      this.send('Page.setInterceptFileChooserDialog', { enabled: true }), this.send('WebAuthn.enable'), this.send('Emulation.setUserAgentOverride', visitor), this.send('Fetch.enable', { patterns: [{ resourceType: 'Document' }] }),
      this.send('Runtime.addBinding', { name: '__dcWouldOpen' }), this.send('Page.addScriptToEvaluateOnNewDocument', { source: `(${insidePage})()`, runImmediately: true }), this.send('Runtime.runIfWaitingForDebugger')]);
  }
  send(method, params, patience) { return send(method, params, this.sessionId, patience); }
  close() { tabs.delete(this.sessionId); return send('Target.closeTarget', { targetId: this.targetId }).catch(() => {}); }
  async bars(shown) {                             // takes effect at the next layout, so ask for one, without a resize that could close a menu
    await this.send('Emulation.setScrollbarsHidden', { hidden: !shown });
    await this.eval(`{ const d = document.documentElement, was = d.style.overflow; d.style.overflow = 'hidden'; d.offsetWidth; d.style.overflow = was; d.offsetWidth; }`);
  }
  resize(width, height, mobile = this.phone) { return this.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: mobile ? 2 : 1, mobile }); }

  tell(what, more) {
    if (what.startsWith('\0copied ')) return this.say(`  copied: ${what.slice(8, 2000).replace(/\s*\n\s*/g, ' / ') || '(nothing)'}`);
    if (this.told.has(what)) return; this.told.add(what); let plain = what; try { plain = decodeURIComponent(what); } catch {}      // two events can report one link
    this.say(`  would open: ${what.slice(0, 2000)}${more.slice(0, 600)}`); if (plain !== what) this.say(`       it says: ${plain.replace(/\s*\n\s*/g, ' / ').slice(0, 2000)}`);
  }
  // A document is about to be loaded. Another site is not, unless the page only shows it in a frame.
  paused(p) {
    const { url, method, postData = '' } = p.request; if (this.disk && url.startsWith(DISK)) return this.fromDisk(p.requestId, url);
    const main = this.opener || this, away = site(url) !== main.home && (p.frameId === this.targetId || method === 'POST') && !main.free; main.awaited = 0;
    if (away) { main.away = url; main.tell(url, method === 'POST' ? ` (sent as a form: ${postData})` : ''); }
    if (!away && this.bare && p.frameId === this.targetId) this.scripts(false).catch(() => {});      // --no-scripts: the next page too
    this.send(away ? 'Fetch.failRequest' : 'Fetch.continueRequest', { requestId: p.requestId, ...(away && { errorReason: 'Aborted' }) }).catch(() => {});
  }

  // A page on this computer, handed over the way a server would: opened as a file, a browser refuses its script modules.
  fromDisk(requestId, url) {
    const file = this.disk(plainly(new URL(url).pathname)); let body = null; try { if (file) body = readFileSync(file); } catch {}
    this.send('Fetch.fulfillRequest', { requestId, responseCode: body ? 200 : 404, responseHeaders: [{ name: 'Content-Type', value: file && KINDS[extname(file).slice(1).toLowerCase()] || 'text/plain' }, { name: 'Access-Control-Allow-Origin', value: '*' }], body: (body || Buffer.from('not here')).toString('base64') }).catch(() => {});
  }

  event(name, p) {
    const note = text => this.problems.add(text.replace(/\s+/g, ' ').slice(0, 260)), icon = /\/favicon\.ico$/;
    const tell = (what, more = '') => (this.opener || this).tell(what, more);
    if (name === 'Runtime.exceptionThrown') { const d = p.exceptionDetails, at = d.url && !d.url.startsWith('data:') ? ` (${d.url.split('/').pop().slice(0, 60)}:${d.lineNumber + 1})` : ''; note('script error: ' + (d.exception?.description || d.text).split('\n')[0] + at); }
    else if (name === 'Runtime.consoleAPICalled' && p.type === 'error') note('console: ' + p.args.map(a => a.value ?? a.description ?? '').join(' '));
    else if (name === 'Runtime.consoleAPICalled' && p.type === 'warning') this.warnings.add(p.args.map(a => a.value ?? a.description ?? '').join(' ').replace(/\s+/g, ' ').trim().slice(0, 160));
    else if (name === 'Runtime.bindingCalled') { if (p.name === '__dcWouldOpen') tell(p.payload); }
    else if (name === 'Page.frameRequestedNavigation') { if (outside(p.url)) tell(p.url); }
    else if (name === 'Page.fileChooserOpened') tell('the file picker. To choose a file: type <field> = <path>');
    else if (name === 'Network.requestWillBeSent') { if (!outside(p.request.url)) this.requests.set(p.requestId, { url: p.request.url, slow: ['EventSource', 'Media', 'Ping'].includes(p.type) }); }
    else if (name === 'Network.responseReceived') { if (p.response.status >= 400 && !icon.test(p.response.url)) note(`did not load, answer ${p.response.status}: ${short(p.response.url)}`); }
    else if (name === 'Network.loadingFinished') this.requests.delete(p.requestId);
    else if (name === 'Network.loadingFailed') { const url = this.requests.get(p.requestId)?.url || ''; this.requests.delete(p.requestId); if (p.canceled || /ERR_ABORTED|BLOCKED_BY_ADMINISTRATOR/.test(p.errorText) || icon.test(url)) return; if (/^(Fetch|XHR)$/.test(p.type) && onDisk(url)) this.barred.add(url); else if (/ERR_FAILED/.test(p.errorText) && /\.(woff2?|ttf|otf)([?#]|$)/i.test(url) && onDisk(url)) note(`did not load, ERR_FAILED: ${plainly(url.split(/[?#]/)[0].split('/').pop())}. The file is there. A font preload always fails on a page opened from disk, even when the font itself loads: leave that line out if people open the page by double click`); else note(`did not load, ${p.errorText.replace('net::', '') || 'blocked'}: ${short(url)}`); }
    else if (name === 'Page.javascriptDialogOpening') { this.say(`  note: the page opened a browser ${p.type}: "${p.message}". Accepted.`); this.send('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); }
    else if (name === 'Fetch.requestPaused') this.paused(p);
    else if (name === 'Page.windowOpen') { if (outside(p.url)) tell(p.url); else { if (site(p.url) === this.home) this.say(`  note: this opens a new tab: ${p.url}`); if (/^(https?|file):/i.test(p.url)) this.awaited = Date.now(); } }
    else if (name === 'Page.downloadWillBegin') this.say(`  note: this downloads ${p.suggestedFilename}. Not saved.`);
    else if (name === 'Page.frameNavigated') { if (!p.frame.parentId) { this.pages++; this.frame = p.frame.id; } }
    else if (name === 'Page.frameStartedLoading') { if (p.frameId === this.frame) this.busy = true; }
    else if (name === 'Page.frameStoppedLoading') { if (p.frameId === this.frame) { this.busy = false; if (this.bare) this.built = this.withoutScripts().catch(unlessStuck); } }
    else if (name === 'Input.dragIntercepted') this.drag = p.data;
  }

  // Runs a function of this file inside the page. It can use __dc and its arguments, nothing else from here.
  run(fn, ...args) { return this.eval(`(${fn})(${args.map(a => a === undefined ? 'undefined' : JSON.stringify(a)).join(',')})`); }
  async eval(expression) {
    const r = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description?.split('\n')[0] || r.exceptionDetails.text);
    return r.result.value;
  }

  async goto(url) {
    if (this.disk) await this.send('Fetch.enable', { patterns: [{ resourceType: 'Document' }, { urlPattern: DISK + '*' }] });
    this.free = this.home !== LOCAL && !this.disk; const r = await this.send('Page.navigate', { url }, 15000).catch(() => { throw new Stop(`${url} did not answer in 15 seconds. Is the server running?`); });
    if (r.errorText && this.away) throw new Stop(`${url} leads to another site, ${short(this.away)}. That was not opened.`);
    if (r.errorText) throw new Stop(`cannot open ${url}: ${/REFUSED/.test(r.errorText) ? 'nothing answers there. Start the server, or check the port' : r.errorText.replace('net::', '')}.`);
    await this.ready(); if (this.free) { this.home = site(await this.eval('location.href')); this.free = false; }      // example.com may live at example.net
  }
  async reload() { const before = this.pages; await this.send('Page.reload'); for (let i = 0; i < 300 && this.pages === before; i++) await sleep(50); await this.ready(); }

  // Loaded, requests answered, fonts in, opening animations over. A page that never gets there is used as it is.
  async ready() {
    const start = Date.now(), late = ms => Date.now() - start > ms, open = () => [...this.requests.values()].filter(r => !r.slow); let state;
    while ((state = await this.eval('document.readyState').catch(unlessStuck)) !== 'complete' && !late(8000)) await sleep(30);
    if (state !== 'complete') this.problems.add(`still loading after 8 seconds, waiting for: ${open().map(r => short(r.url)).slice(0, 3).join(', ') || 'the page itself'}`);
    if (this.bare) { while (this.busy && !late(9000)) await sleep(20); await this.built; }
    for (let quiet = 0; quiet < 3 && !late(3000);) { await sleep(50); quiet = open().length ? 0 : quiet + 1; }
    await this.run(() => Promise.race([document.fonts.ready.then(() => 1), new Promise(r => setTimeout(r, 2000))])).catch(unlessStuck);
    await this.calm(1500);
  }
  scripts(on) { return this.send('Emulation.setScriptExecutionDisabled', { value: !on }); }
  // --no-scripts: the page is built, and none of its scripts ran. The steps need some of their own, so scripts are allowed again; @media (scripting: none) has to stay as it was.
  async withoutScripts() {
    await this.scripts(true); await this.send('CSS.enable'); const { medias } = await this.send('CSS.getMediaQueries'), place = r => r.startLine * 1e6 + r.startColumn;
    for (const m of medias.filter(m => m.source === 'mediaRule' && m.styleSheetId && /\(\s*scripting\b/.test(m.text)).sort((a, b) => place(b.range) - place(a.range)))
      await this.send('CSS.setMediaText', { styleSheetId: m.styleSheetId, range: m.range, text: m.text.replace(/\(\s*scripting\s*:\s*none\s*\)/g, '(min-width: 0)').replace(/\(\s*scripting\b[^)]*\)/g, '(max-width: 0)') });
  }
  calm(ms) { return this.run(ms => __dc.calm(ms), ms).catch(unlessStuck); }      // the page may be changing right now
  async after(ms) { await sleep(ms); while (this.awaited && Date.now() - this.awaited < 2000) await sleep(20); if (this.busy) await this.ready(); }

  // ---- mouse, touch and keys
  mouse(type, x, y, more) { const move = type === 'mouseMoved'; return this.send('Input.dispatchMouseEvent', { type, x, y, button: move ? 'none' : 'left', clickCount: move ? 0 : 1, ...more }); }
  touch(type, x, y) { return this.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); }
  async click({ x, y }) {
    if (this.phone) { await this.touch('touchStart', x, y); await this.touch('touchEnd'); return; }
    await this.mouse('mouseMoved', x, y); await this.mouse('mousePressed', x, y); await this.mouse('mouseReleased', x, y);
  }
  async slide(from, to) {
    const steps = 12, at = i => [from.x + (to.x - from.x) * i / steps, from.y + (to.y - from.y) * i / steps];
    if (this.phone) { await this.touch('touchStart', from.x, from.y); for (let i = 1; i <= steps; i++) { await this.touch('touchMove', ...at(i)); await sleep(16); } await this.touch('touchEnd'); return; }
    this.drag = null; let inside = false; await this.send('Input.setInterceptDrags', { enabled: true });      // for draggable="true"
    const carry = async (x, y) => { if (!inside) await this.send('Input.dispatchDragEvent', { type: 'dragEnter', x, y, data: this.drag }); inside = true; await this.send('Input.dispatchDragEvent', { type: 'dragOver', x, y, data: this.drag }); };
    await this.mouse('mouseMoved', from.x, from.y); await this.mouse('mousePressed', from.x, from.y);
    for (let i = 1; i <= steps; i++) {
      const [x, y] = at(i);
      if (!this.drag) await this.mouse('mouseMoved', x, y, { button: 'left', buttons: 1 });
      if (this.drag) await carry(x, y);
      await sleep(16);
    }
    if (this.drag) await this.send('Input.dispatchDragEvent', { type: 'drop', x: to.x, y: to.y, data: this.drag });
    await this.mouse('mouseReleased', to.x, to.y); await this.send('Input.setInterceptDrags', { enabled: false });
  }
  async key(combo) {
    const parts = combo === '+' ? ['+'] : combo.split(/\+(?=.)/), last = parts.pop(), held = { alt: 1, ctrl: 2, control: 2, meta: 4, cmd: 4, shift: 8 };
    let modifiers = 0; for (const p of parts) modifiers |= held[p.toLowerCase()] || fail(`unknown key "${p}"`);
    const codes = { Tab: 9, Enter: 13, Escape: 27, Space: 32, Backspace: 8, Delete: 46, Insert: 45, Home: 36, End: 35, PageUp: 33, PageDown: 34, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 };
    for (let i = 1; i <= 12; i++) codes['F' + i] = 111 + i;
    const low = last.toLowerCase(), long = { esc: 'escape', left: 'arrowleft', right: 'arrowright', up: 'arrowup', down: 'arrowdown', return: 'enter', del: 'delete' }[low] || low, name = Object.keys(codes).find(k => k.toLowerCase() === long);
    let key = last, code = '', vk = 0, text = last;
    if (name) { key = name === 'Space' ? ' ' : name; code = name; vk = codes[name]; text = name === 'Enter' ? '\r' : name === 'Space' ? ' ' : undefined; }
    else if ([...last].length > 1) fail(`unknown key "${last}". Use ${Object.keys(codes).slice(0, 15).join(', ')}, F1 to F12 or a single letter`);
    else if (/[a-z0-9]/i.test(last)) { vk = last.toUpperCase().charCodeAt(0); code = (/\d/.test(last) ? 'Digit' : 'Key') + last.toUpperCase(); }
    if (modifiers & 7) text = undefined;
    const base = { key, code, windowsVirtualKeyCode: vk, modifiers };
    await this.send('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', ...base, text }); await this.send('Input.dispatchKeyEvent', { type: 'keyUp', ...base });
  }

  // Warnings are shown, but do not count as faults. The same goes for a file beside a page opened from disk: a browser gives it to no script there, a server does.
  warned() { const all = [...this.warnings]; return [...(this.barred.size ? [`  note: opened from disk, so no script here could read ${[...this.barred].slice(0, 3).map(u => plainly(u.split(/[?#]/)[0].split('/').pop())).join(', ')}${this.barred.size > 3 ? ' and others' : ''}. From a server it can`] : []), ...all.slice(0, 3).map(w => `  note: the page warns: ${w}`), ...(all.length > 3 ? [`  note: and ${all.length - 3} more warnings`] : [])]; }
  async picture(options = {}) { return (await this.send('Page.captureScreenshot', { format: 'png', ...options })).data; }
}
const unlessStuck = e => { if (e instanceof Stop) throw e; };               // a page that stopped answering ends the run at once
// The site an address belongs to, near enough: shop.example.com and www.example.com are one, and so is everything on this computer.
const LOCAL = 'this computer';
function site(url) {
  let u; try { u = new URL(url); } catch { return LOCAL; } const host = u.hostname, parts = host.split('.');
  if (!/^https?:$/.test(u.protocol) || /^(localhost|.+\.(localhost|local|test)|127\.[\d.]+|0\.0\.0\.0|10\.[\d.]+|192\.168\.[\d.]+|172\.(1[6-9]|2\d|3[01])\.[\d.]+|\[::1?\])$/.test(host)) return LOCAL;
  return /^[\d.]+$|:/.test(host) ? host : parts.slice(parts.at(-1).length === 2 && parts.at(-2)?.length < 4 ? -3 : -2).join('.');
}
const onDisk = url => { try { return statSync(fileURLToPath(url)).isFile(); } catch { return false; } };
const outside = url => !/^(https?|file|data|blob|about|javascript|chrome-error):|^$/i.test(url);       // an address for another program
const short = url => url.startsWith('data:') ? 'data: address' : url.length > 110 ? url.slice(0, 50) + '...' + url.slice(-55) : url;
function fail(message) { throw new Error(message); }

// ---------------------------------------------------------------- 4. code that runs inside the page

// Installed in every page as __dc before the page's own scripts. It must not use anything from outside itself.
// The clock runs on from the given moment; dates the page names itself stay as they are.
function otherTime(start) {
  const D = Date, off = new D(start).getTime() - D.now(), now = () => D.now() + off, own = Intl.DateTimeFormat.prototype, format = Object.getOwnPropertyDescriptor(own, 'format');
  globalThis.Date = new Proxy(D, { construct: (d, a, n) => Reflect.construct(d, a.length ? a : [now()], n === globalThis.Date ? d : n), apply: () => new D(now()).toString(), get: (d, k) => k === 'now' ? now : Reflect.get(d, k) });
  D.prototype.constructor = globalThis.Date;
  Object.defineProperty(own, 'format', { ...format, get() { const f = format.get.call(this); return x => f(x === undefined ? now() : x); } });
  const parts = own.formatToParts; own.formatToParts = function (x) { return parts.call(this, x === undefined ? now() : x); };
}
function insidePage() {
  if (window.__dc) return;
  // What would leave the browser is told, not done, and the page stays as it is.
  const tell = window.__dcWouldOpen; if (tell) {
    window.navigation?.addEventListener('navigate', e => { const to = e.destination.url; if (e.cancelable && !/^(https?|file|data|blob|about|javascript):/i.test(to)) { e.preventDefault(); tell(to); } });
    const open = window.open; window.open = (...a) => { const w = open.apply(window, a); try { w.print = window.print; } catch {} return w; };      // a receipt written into a new window
    window.print = () => { dispatchEvent(new Event('beforeprint')); tell('the print dialog'); dispatchEvent(new Event('afterprint')); };
    const refuse = (o, name, what) => { if (o[name]) Object.defineProperty(o, name, { configurable: true, value: async () => { tell(what); throw new DOMException('Not opened by design-craft', 'AbortError'); } }); };
    refuse(navigator, 'share', 'the share sheet'); for (const n of ['showOpenFilePicker', 'showSaveFilePicker', 'showDirectoryPicker']) refuse(window, n, 'the file picker');
    // Copy and paste stay inside the page: the clipboard of this computer belongs to its user.
    let clip = ''; const keep = t => { clip = String(t ?? ''); tell('\0copied ' + clip); }, at = () => document.activeElement || document.body;
    const picked = () => { const e = at(); return typeof e.selectionStart === 'number' ? e.value.slice(e.selectionStart, e.selectionEnd) : String(getSelection()); };
    const event = (type, text = '') => { const d = new DataTransfer(); if (text) d.setData('text/plain', text); const took = !at().dispatchEvent(new ClipboardEvent(type, { clipboardData: d, bubbles: true, cancelable: true, composed: true })); return { took, text: d.getData('text/plain') }; };
    const copy = type => { const text = picked(), e = event(type); if (!e.took && !text) return false; keep(e.took ? e.text : text); if (type === 'cut' && !e.took) run.call(document, 'delete'); return true; };
    const run = Document.prototype.execCommand; Document.prototype.execCommand = function (name, ...a) { return /^(copy|cut)$/i.test(name) ? copy(name.toLowerCase()) : run.call(this, name, ...a); };
    if (navigator.clipboard) for (const [n, f] of Object.entries({ writeText: async t => keep(t), readText: async () => clip, read: async () => [new ClipboardItem({ 'text/plain': new Blob([clip], { type: 'text/plain' }) })],
      write: async l => { for (const i of l) keep(i.types.includes('text/plain') ? await (await i.getType('text/plain')).text() : i.types.join(', ')); } })) Object.defineProperty(navigator.clipboard, n, { configurable: true, value: f });
    window.addEventListener('keydown', e => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || !/^[cxv]$/i.test(e.key) || e.defaultPrevented) return; e.preventDefault();
      if (/v/i.test(e.key)) { if (!event('paste', clip).took && clip) run.call(document, 'insertText', false, clip); } else copy(/x/i.test(e.key) ? 'cut' : 'copy');
    });
  }
  const dc = window.__dc = {}, css = (e, p) => getComputedStyle(e, p);
  // For the reduced motion check: when will the last timer of a second or more go off for the first time? Slides wait for one.
  dc.due = 0; if (matchMedia('(prefers-reduced-motion:reduce)').matches) for (const n of ['setTimeout', 'setInterval']) { const f = window[n]; window[n] = (g, ms, ...a) => { if (ms >= 1000 && ms <= 8000) dc.due = Math.max(dc.due, performance.now() + +ms); return f(g, ms, ...a); }; }
  const frame = (most = 60) => new Promise(r => { const t = setTimeout(r, most); requestAnimationFrame(() => { clearTimeout(t); r(); }); });
  // Text as a person compares it: no invisible marks (Arabic numbers often carry them), single spaces, small letters.
  const plain = s => (s || '').replace(/[\u00ad\u061c\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, '').replace(/\s+/g, ' ').trim(), low = s => plain(s).toLowerCase().replace(/[\u2018\u2019\u02bc]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2010\u2011]/g, '-').replace(/\u2026/g, '...');      // nobody types a curly apostrophe into a step
  const ROLES = ['button', 'link', 'tab', 'option', 'menuitem', 'menuitemcheckbox', 'menuitemradio', 'checkbox', 'radio', 'switch', 'slider', 'treeitem', 'combobox', 'textbox', 'searchbox', 'spinbutton'].map(r => `[role=${r}]`).join();
  const NATIVE = 'button,a[href],area[href],input:not([type=hidden]),select,textarea,summary', CONTROL = `${NATIVE},label,[contenteditable]:not([contenteditable=false]),${ROLES}`;
  Object.assign(dc, { plain, low, NATIVE, ROLES });

  // ---- the tree, including open shadow roots
  dc.all = (selector, root = document) => { const out = []; const enter = e => { if (e.shadowRoot) for (const x of dc.all(selector, e.shadowRoot)) out.push(x); }; enter(root); for (const e of root.querySelectorAll('*')) { if (e.matches(selector)) out.push(e); enter(e); } return out; };
  dc.roots = () => [document, ...dc.all('*').map(e => e.shadowRoot).filter(Boolean)];
  dc.animations = (roots = dc.roots()) => roots.flatMap(r => r.getAnimations());      // the document alone leaves out shadow roots
  dc.up = e => e.assignedSlot || e.parentElement || e.getRootNode().host || null;
  dc.closest = (e, selector) => { for (; e; e = dc.up(e)) if (e.matches(selector)) return e; return null; };
  dc.holds = (a, b) => { for (; b; b = dc.up(b)) if (a === b) return true; return false; };
  dc.hit = (x, y) => { let e = document.elementFromPoint(x, y); while (e?.shadowRoot) { const i = e.shadowRoot.elementFromPoint(x, y); if (!i || i === e) break; e = i; } return e; };
  dc.active = () => { let e = document.activeElement; while (e?.shadowRoot?.activeElement) e = e.shadowRoot.activeElement; return !e || e === document.body || e === document.documentElement ? null : e; };
  dc.modal = () => dc.all('dialog:modal').pop() || null;
  dc.dialog = () => dc.modal() || dc.all('[aria-modal=true]').filter(e => dc.shown(e)).pop() || null;      // also one the page made by itself
  dc.same = (a, b) => dc.holds(a, b) || dc.holds(b, a) || [...(a.labels || [])].some(l => dc.holds(l, b)) || (a.localName === 'label' && a.control === b);
  dc.pinned = e => { for (; e; e = dc.up(e)) if (/fixed|sticky/.test(css(e).position)) return e; return null; };
  dc.lid = (bar, share) => bar.getBoundingClientRect().height >= innerHeight * share && dc.holds(bar, dc.hit(innerWidth / 2, innerHeight / 2));      // an open menu or box, not a bar at an edge

  // How far the text in an element, and the boxes directly in it, reach to the left and right. A glow or a photo deeper inside is decoration, and words kept for
  // listeners, in a box of one pixel, are no part of it either.
  dc.reach = e => { const r = document.createRange(), sides = (n, i, all, deep) => {
      if (n.nodeType === 3) { r.selectNodeContents(n); return n.data.trim() ? [...r.getClientRects()] : []; } if (n.nodeType !== 1) return []; const s = css(n), b = n.getBoundingClientRect();
      if (/inset\((50|100)%/.test(s.clipPath) || /rect\((0px,? ?|1px,? ?){4}\)/.test(s.clip)) return []; const box = deep && (s.overflowX === 'visible' || !n.textContent.trim()) ? [] : [b]; return s.overflowX === 'visible' ? [...box, ...[...n.childNodes].flatMap(c => sides(c, 0, 0, true))] : box; };
    const all = [...e.childNodes].flatMap(n => sides(n)).filter(b => b.width && b.height); return { left: Math.min(...all.map(b => b.left)), right: Math.max(...all.map(b => b.right)) }; };

  // The part of an element a person can see or scroll to, or null. `why` receives the reason.
  // A see-through slider, checkbox or file field laid over a drawing still takes the press.
  dc.overlay = e => { const b = e.getBoundingClientRect(); return e.matches('input[type=range],input[type=checkbox],input[type=radio],input[type=file]') && b.width >= 20 && b.height >= 20 && css(e).pointerEvents !== 'none' && !!e.checkVisibility() && css(e).visibility === 'visible' && +css(dc.up(e) || e).opacity > .1; };
  // A part that appears only once it is scrolled to: go there, as a visitor would. The caller looks again a moment later.
  dc.visit = e => { const b = e.getBoundingClientRect(); if (b.top >= innerHeight * .9 || b.bottom <= 0) e.scrollIntoView({ block: 'center', behavior: 'instant' }); };
  dc.shown = (e, why = {}) => {
    const no = r => { why.text = r; return null; };
    const closed = dc.closest(e, 'dialog:not([open]),[popover]:not(:popover-open)'); if (closed && css(closed).display === 'none') return no(`inside a closed ${closed.localName === 'dialog' ? '<dialog>' : 'popover'}`);
    if (!e.checkVisibility()) return no(dc.closest(e, 'details:not([open])') ? 'inside a closed <details>' : 'display: none');
    if (css(e).visibility !== 'visible') return no('visibility: hidden');
    let o = 1; for (let p = e; p; p = dc.up(p)) o *= +css(p).opacity; if (o < .1 && !dc.overlay(e)) return no('opacity: 0');
    const b = e.getBoundingClientRect(); let r = { left: b.left, top: b.top, right: b.right, bottom: b.bottom }, position = 'static';
    for (let p = e; p && p !== document.body && p !== document.documentElement; p = dc.up(p)) {
      const s = css(p), holder = s.transform !== 'none' || s.filter !== 'none';
      if (p !== e && ((position === 'fixed' && !holder) || (position === 'absolute' && s.position === 'static' && !holder))) continue;   // not held by this ancestor
      const c = p.getBoundingClientRect(); if (/inset\((50|100)%/.test(s.clipPath) || /rect\((0px,? ?|1px,? ?){4}\)/.test(s.clip)) return no('clipped away');
      if (p !== e || c.width <= 2 || c.height <= 2) for (const [axis, a, z] of [[s.overflowX, 'left', 'right'], [s.overflowY, 'top', 'bottom']]) {
        if (/hidden|clip/.test(axis)) { r[a] = Math.max(r[a], c[a]); r[z] = Math.min(r[z], c[z]); } else if (/auto|scroll/.test(axis)) { r[a] = c[a]; r[z] = c[z]; }
      }
      position = s.position;
    }
    if (r.right - r.left <= 2 || r.bottom - r.top <= 2) return no(b.width <= 2 || b.height <= 2 ? 'it has no size' : 'cut off by its container');
    const d = document.documentElement, rtl = css(document.body || d).direction === 'rtl' || css(d).direction === 'rtl', W = d.clientWidth, fixed = position === 'fixed', extra = fixed ? 0 : Math.max(0, d.scrollWidth - W), sx = fixed ? 0 : scrollX, sy = fixed ? 0 : scrollY;
    if (r.right + sx <= (rtl ? -extra : 0) + 1 || r.left + sx >= W + (rtl ? 0 : extra) - 1 || r.bottom + sy <= 1 || (fixed && r.top >= innerHeight - 1)) return no('outside the page');
    return { ...r, width: r.right - r.left, height: r.bottom - r.top };
  };
  const labelledBy = e => e.getAttribute('aria-labelledby')?.split(/\s+/).map(i => e.getRootNode().getElementById?.(i)?.innerText || '').join(' ');
  dc.label = e => `${e.localName} "${plain(labelledBy(e) || e.getAttribute('aria-label') || e.labels?.[0]?.innerText || (e.matches('select') ? '' : e.innerText) || e.alt || e.placeholder || e.value || e.title || e.name || e.id || e.getAttribute('class')).slice(0, 40)}"`;
  dc.where = e => `<${e.localName}${e.id ? '#' + e.id : typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/)[0] : ''}>`;

  // ---- waiting: until no animation with an end is running
  dc.calm = async ms => { const t = performance.now(), roots = dc.roots(); await frame(); await frame(); while (performance.now() - t < ms && dc.animations(roots).some(a => a.playState === 'running' && a.timeline === document.timeline && a.effect?.getComputedTiming().endTime < 5000)) await frame(); };

  // ---- finding a target
  const names = e => {
    const field = e.matches('input,select,textarea'), text = field ? (/^(submit|button|reset)$/.test(e.type) ? e.value : '') : e.innerText;
    return [e.getAttribute('aria-label'), labelledBy(e), ...[...(e.labels || [])].map(l => l.innerText), text, e.placeholder, e.title, e.alt, !field && e.querySelector('img[alt]')?.alt, !field && e.querySelector('svg title')?.textContent].map(low).filter(Boolean);
  };
  const usable = e => dc.shown(e) || [...(e.labels || [])].some(l => dc.shown(l));
  const innermost = list => list.filter(e => !list.some(o => o !== e && (dc.holds(e, o) || (e.localName === 'label' && e.control === o))));
  const smallestWith = (t, root) => {              // the smallest elements that contain the text
    const out = [], visit = e => { if (!low(e.innerText).includes(t)) return false; let inner = false; for (const c of e.children) inner = visit(c) || inner; if (!inner && !e.matches('script,style')) out.push(e); return true; };
    for (const r of [root === document ? document.body : root, ...dc.all('*', root).map(e => e.shadowRoot).filter(Boolean)]) for (const c of r.innerText === undefined ? r.children : [r]) if (c.innerText !== undefined) visit(c);
    return out;
  };
  // What is left of a name without the words asked for: a count, a price or a mark still makes it the same name ("Cheese 2", "Cheese, 24 SAR").
  const UNIT = String.raw`(?:\p{Sc}|(?:sar|sr|rs|aed|qar|kwd|bhd|omr|egp|usd|eur|gbp|try|inr|ر\.?\s?س|ريال|درهم|دينار|جنيه)(?!\p{L}))`, COUNT = new RegExp(`${UNIT}?\\.?\\s*\\p{Nd}[\\p{Nd}.,٫٬]*\\s*(?:${UNIT}|(?:x|g|kg|ml|cl|l|oz|pcs|items?|left)(?!\\p{L}))?`, 'gu');
  const near = (name, t) => {                      // 0 the same name, 1 has it as whole words, 2 has it inside a word, 3 not at all
    const at = name.indexOf(t); if (at < 0) return 3; const letter = c => /[\p{L}\p{N}]/u.test(c || '');
    for (let i = at; i >= 0; i = name.indexOf(t, i + 1)) if (!letter(name[i - 1]) && !letter(name[i + t.length])) return /[\p{L}\p{N}]/u.test((name.slice(0, i) + ' ' + name.slice(i + t.length)).replace(COUNT, ' ')) ? 1 : 0;
    return 2;
  };
  const search = (part, roots) => {
    const from = selector => [...new Set(roots.flatMap(r => dc.all(selector, r)))], quoted = part.match(/^(["'“”])(.+)["'“”]$/)?.[2], t = low(quoted ?? part), modal = dc.modal();
    const controls = from(CONTROL).map(e => ({ e, names: names(e) })), exact = controls.filter(c => c.names.includes(t)).map(c => c.e);
    let picked = []; if (quoted === undefined) try { picked = from(part); } catch {}
    const close = controls.map(c => { const all = c.names.map(n => [near(n, t), n.length]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); return { e: c.e, how: all[0]?.[0] ?? 3, n: all[0]?.[1] }; }).filter(c => c.how < 3).sort((a, b) => a.how - b.how || a.n - b.n);
    // "button" is a selector, "Button" is a word on the page. Boxes that only react to a press come by their whole text, or last.
    const tiers = [() => /^[a-z][a-z0-9-]*$/.test(part) ? picked : [], () => exact, () => picked, () => from('*').filter(e => (e.onclick || css(e).cursor === 'pointer') && !dc.closest(e, CONTROL) && low(e.innerText) === t),
      () => close.filter(c => !c.how).map(c => c.e), () => close.map(c => c.e), () => quoted === undefined && /^[\w-]+$/.test(part) ? from(`[name="${part}"],[id="${part}"]`) : [], () => roots.flatMap(r => smallestWith(t, r))];
    let hidden = null, behind = null;
    for (const [i, make] of tiers.entries()) {
      const tier = make(), list = tier === picked ? tier : innermost(tier), ready = list.filter(usable), open = modal ? ready.filter(e => dc.holds(modal, e) || dc.closest(e, ':popover-open')) : ready;
      if (open.length) { const best = i === 5 && close.find(c => c.e === open[0]); return { list: open, first: best ? open.filter(e => close.some(c => c.e === e && c.how === best.how && c.n === best.n)) : open, loose: best && (open.length > 1 || !!hidden) }; }
      behind ??= ready[0]; hidden ??= list[0];
    }
    if (behind) return { error: `is behind the open dialog ${dc.label(modal)}. Close the dialog first` };
    if (hidden) { const why = {}; dc.shown(hidden, why); if (why.text === 'opacity: 0') dc.visit(hidden); const seen = why.text === 'it has no size' && [...hidden.querySelectorAll(CONTROL + ',img,p,h1,h2,h3')].filter(x => dc.shown(x)).slice(0, 2).map(x => x.matches('img,p,h1,h2,h3') ? dc.where(x) : dc.label(x)); return { error: `is on the page as ${dc.where(hidden)}, but not visible: ${why.text}. ${seen?.length ? `In it can be seen: ${seen.join(' and ')}. Name that` : 'Open or show it first'}` }; }
    const seen = new Set(dc.all(`${NATIVE},${ROLES}`).filter(e => (!modal || dc.holds(modal, e)) && usable(e)).map(e => plain(dc.label(e).replace(/^\S+ "|"$/g, ''))).filter(Boolean));
    if (allWords().includes(t)) return { error: 'is in the page, but not displayed. Open or show it first' };
    return { error: `matches nothing.${document.querySelector('iframe') ? ' It may be inside an <iframe>: open that page itself.' : ''} Controls that can be seen: ${[...seen].slice(0, 14).join(' | ') || 'none'}` };
  };
  const allWords = () => { const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let out = ''; for (let n; (n = walk.nextNode());) if (!n.parentElement?.closest('script,style,noscript')) out += n.data; return low(out); };
  dc.find = query => {
    let roots = [document], found = null;
    const score = e => { const b = e.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2, on = x >= 0 && y >= 0 && x <= innerWidth && y <= innerHeight, h = on && dc.hit(x, y); return (e.matches(':disabled') ? 0 : 4) + (on ? 2 : 0) + (h && dc.same(e, h) ? 1 : 0); };
    for (const part of query.split(/\s*>>\s*/)) {
      if (/^\d+$/.test(part) && found) { const e = found.list[part - 1]; if (!e) return { error: `has only ${found.list.length} ${found.list.length === 1 ? 'match' : 'matches'}${part === '0' ? ', and counting starts at 1' : ''}` }; found = { list: [e], first: [e], e }; }
      else { const r = search(part, roots); if (r.error) return r; found = { list: r.list, first: r.first, loose: r.loose, e: r.first.reduce((a, b) => score(b) > score(a) ? b : a) }; }
      roots = found.first || found.list;
    }
    return { e: found.e, many: found.list.length, used: found.list.indexOf(found.e) + 1, loose: found.loose };
  };

  // Brings a target into view, waits until it stands still, and gives the point to press.
  dc.aim = async query => {
    const f = dc.find(query); if (f.error) return { error: `"${query}" ${f.error}` };
    const e = dc.target = f.e, control = e.matches(CONTROL), see = [...(e.labels || [])].find(l => dc.shown(l));
    const target = see && (!dc.shown(e) || (+css(e).opacity < .1 && !dc.overlay(e)) || e.offsetWidth < 5) ? see : e;      // a hidden radio is pressed through its label
    const spot = () => { const r = target.getClientRects()[0] || target.getBoundingClientRect(), s = dc.shown(target) || r; return [Math.max(r.left, s.left), Math.max(r.top, s.top), Math.min(r.right, s.right), Math.min(r.bottom, s.bottom)]; };
    const points = () => { const [l, t, r, b] = spot(); return [[.5, .5], [.2, .5], [.8, .5], [.5, .2], [.5, .8], [.05, .5], [.95, .5], [.05, .05], [.95, .95]].map(([i, j]) => [l + (r - l) * i, t + (b - t) * j]).filter(([x, y]) => x >= 0 && y >= 0 && x < innerWidth && y < innerHeight); };
    const lands = ([x, y]) => {                    // true when a press here reaches the target and not a control inside it
      const h = dc.hit(x, y); if (!h) return false; const inner = dc.closest(h, CONTROL);
      if (dc.holds(target, h)) return !inner || inner === target || dc.holds(inner, target) || inner === e || (target.localName === 'label' && inner === target.control);
      return dc.same(e, h) && !dc.holds(h, target) || (dc.holds(h, target) && (!control || inner === h));
    };
    const free = () => points().find(lands), [l, t, r, b] = spot();
    if (l < 0 || t < 0 || r > innerWidth || b > innerHeight || !free()) target.scrollIntoView({ block: b - t > innerHeight ? 'start' : 'center', inline: 'nearest', behavior: 'instant' });
    for (let i = 0, was = ''; i < 40; i++) { await frame(); const now = spot().join(); if (now === was) break; was = now; }
    const p = free() || points()[0] || [0, 0], over = !free() && dc.hit(...p), v = visualViewport;
    return { x: p[0] - v.offsetLeft, y: p[1] - v.offsetTop, many: f.many, used: f.used, loose: f.loose, is: dc.label(e), control, off: !points().length, disabled: e.matches(':disabled'), dead: css(target).pointerEvents === 'none', covered: over ? dc.where(over) : '' };
  };

  // ---- text on the page
  dc.see = text => {
    const t = low(text.replace(/^["'“](.*)["'”]$/s, '$1')), modal = dc.modal(), why = {}; let hidden = '', late = null;
    const fields = dc.all('input:not([type=password],[type=hidden]),textarea,select').filter(e => low(e.matches('select') ? e.selectedOptions[0]?.text : e.value || e.placeholder).includes(t));
    for (const e of [...smallestWith(t, document), ...fields]) {
      const r = dc.shown(e, why); if (!r) { hidden ||= `${dc.where(e)} holds this text, but it is not visible: ${why.text}`; if (why.text === 'opacity: 0') late ||= e; continue; }
      if (modal && !dc.holds(modal, e)) { const h = dc.hit((r.left + r.right) / 2, (r.top + r.bottom) / 2); if (h && dc.holds(modal, h) && h !== modal) { hidden ||= 'an open dialog covers this text'; continue; } }
      const over = [.1, .5, .9].flatMap(i => [.2, .5, .8].map(j => dc.hit(r.left + r.width * i, r.top + r.height * j))).map(h => h && !dc.same(e, h) && dc.pinned(h)), lid = over[4];      // something solid that fills most of the screen
      if (lid && !dc.holds(lid, e) && over.every(p => p === lid) && dc.rgb(css(lid).backgroundColor)[3] > .95) { const b = lid.getBoundingClientRect(); if (b.width * b.height > innerWidth * innerHeight / 2) { hidden ||= `covered by ${dc.where(lid)}`; continue; } }
      return { seen: true, off: r.bottom <= 0 || r.top >= innerHeight ? 'not on this screen, further along the page' : '' };
    }
    let closed = 0; for (const f of dc.all('iframe').filter(f => dc.shown(f))) try { if (f.contentWindow.__dc.see(text).seen) return { seen: true, off: 'inside an <iframe>' }; } catch { closed++; }
    if (late) dc.visit(late);
    return { seen: false, hidden: hidden || (allWords().includes(t) ? 'this text is in the page, but not displayed' : closed ? 'this text is not on the page. The page has an <iframe> that cannot be read from here: open that address itself' : '') };
  };

  // ---- scrolling: the page, or the largest scrolling box when the page itself does not scroll
  dc.scroller = () => {
    const d = document.scrollingElement, y = css(d).overflowY === 'visible' ? css(document.body).overflowY : css(d).overflowY; if (d.scrollHeight > innerHeight + 4 && !/hidden|clip/.test(y)) return d;
    return dc.all('*').filter(e => e !== document.body && /auto|scroll/.test(css(e).overflowY) && e.scrollHeight > e.clientHeight + 4 && dc.shown(e)).sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0] || d;
  };
  dc.scrollTo = y => { const s = dc.scroller(); if (y !== undefined) s.scrollTo({ top: y === 'end' ? s.scrollHeight : y, behavior: 'instant' }); return [Math.round(s.scrollTop), s.scrollHeight, s === document.scrollingElement ? Math.min(innerHeight, visualViewport.height) : s.clientHeight]; };
  dc.tour = async () => {                          // visit the whole page once, so that late pictures and scroll effects are there
    const s = dc.scroller(), back = s.scrollTop, step = innerHeight * .8;
    for (let y = 0, i = 0; y < s.scrollHeight && i < 40; y += step, i++) { dc.scrollTo(y); await frame(700); await frame(700); await new Promise(r => setTimeout(r, 20)); }      // a stop that is never drawn wakes nothing
    dc.scrollTo(back); await Promise.race([Promise.all([...document.images].filter(i => !i.complete).map(i => new Promise(r => { i.addEventListener('load', r); i.addEventListener('error', r); }))), new Promise(r => setTimeout(r, 2000))]); await dc.calm(1200);
  };

  // ---- a style for every tree, which a page's security policy cannot block
  let pen; const colours = new Map();              // any notation (oklch, color-mix) as [r, g, b, alpha]
  dc.rgb = c => {
    if (!colours.has(c)) { pen ||= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true }); pen.clearRect(0, 0, 1, 1); pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); const d = pen.getImageData(0, 0, 1, 1).data; colours.set(c, [d[0], d[1], d[2], d[3] / 255]); }
    return colours.get(c);
  };
  dc.style = text => { const sheet = new CSSStyleSheet(), roots = dc.roots(); sheet.replaceSync(text); for (const r of roots) r.adoptedStyleSheets = [...r.adoptedStyleSheets, sheet]; return () => { for (const r of roots) r.adoptedStyleSheets = r.adoptedStyleSheets.filter(s => s !== sheet); }; };
}

// ---------------------------------------------------------------- 5. pictures

function save(folder, name, data) { mkdirSync(folder, { recursive: true }); const f = join(folder, name); writeFileSync(f, Buffer.from(data, 'base64')); return f; }

// The whole page in one picture. Bars that stick to the screen would land in the middle of it, so they are put where they rest.
async function wholePage(tab) {
  await tab.run(() => __dc.tour()); await tab.bars(false); await tab.calm(0);      // with bars, a right-to-left page comes out shifted
  const [tall, held] = await tab.run(() => {
    const y = scrollY, H = document.documentElement.scrollHeight, moved = []; let held = 0; scrollTo({ top: 0, behavior: 'instant' });
    const set = (e, props) => { moved.push([e, e.getAttribute('style')]); for (const k in props) e.style.setProperty(k, props[k], 'important'); };
    for (const e of __dc.all('*')) {
      const s = getComputedStyle(e), b = e.getBoundingClientRect(); if (s.position === 'sticky' && b.height > innerHeight * .5 && __dc.up(e)?.clientHeight > b.height + innerHeight * .5) held++;
      if (s.position === 'sticky' && s.bottom !== 'auto') set(e, { position: 'relative', inset: 'auto' });
      else if (s.position === 'fixed' && b.height && b.height < innerHeight * .6 && b.top > innerHeight * .4 && b.top < innerHeight && !__dc.pinned(__dc.up(e))) set(e, { translate: `0 ${H - innerHeight}px`, transition: 'none' });
    }
    // Parts that fade in while they scroll into view would be blank in one picture.
    for (const a of __dc.animations()) if (window.ViewTimeline && a.timeline instanceof ViewTimeline && a.effect?.target && !a.effect.pseudoElement) set(a.effect.target, { animation: 'none' });
    __dc.undo = () => { for (const [e, s] of moved.reverse()) s === null ? e.removeAttribute('style') : e.setAttribute('style', s); scrollTo({ top: y, behavior: 'instant' }); };
    return [H, held];
  });
  const { x, width } = (await tab.send('Page.getLayoutMetrics')).cssContentSize, limit = 16000, height = Math.min(tall, limit), scale = Math.min(1, limit / (height * (tab.phone ? 2 : 1)));
  const fits = tall <= tab.h && width <= tab.w;     // the browser also shifts a right-to-left page that fits the screen, so take that one as it is
  const data = await tab.picture(fits ? {} : { captureBeyondViewport: true, clip: { x, y: 0, width, height, scale } }); await tab.run(() => __dc.undo()); await tab.bars(!tab.phone); await tab.calm(0);
  return { data, note: held ? 'a part holds still here while the visitor scrolls, so one picture shows an empty stretch below it. That is no fault: use sheet to see it as a visitor does.' : tall > limit ? `the page is ${tall} px tall and the picture stops at ${limit}. Use sheet.` : tall > tab.h * 5 ? 'a long page is hard to read in one picture. Use sheet for text.' : '' };
}

// The page as screens from top to bottom, side by side. Four phone screens or two wide ones in a row, two rows in a picture.
async function sheet(tab, name, folder) {
  // A page wider than the phone is taken as a phone first shows it. Scroll snapping would skip parts.
  const wide = tab.phone && await tab.run(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 && visualViewport.width < innerWidth - 1); if (wide) { await tab.resize(tab.w, tab.h, false); await tab.calm(100); await tab.run(() => scrollTo({ left: 0, top: scrollY, behavior: 'instant' })); }
  await tab.run(phone => { __dc.undo = __dc.style('*{scroll-snap-type:none!important}' + (phone ? '*{scrollbar-gutter:auto!important}' : '')); return __dc.tour(); }, tab.phone);
  const start = await tab.run(() => __dc.scroller().scrollTop), shots = []; let rest = '';
  for (let y = 0, last = -1; ;) {
    const [at, total, view] = await tab.run(y => __dc.scrollTo(y), y); if (at <= last) break; await tab.calm(900);
    shots.push({ at, data: await tab.picture() }); if (at + view >= total - 2) break; y = at + view; last = at;
    if (shots.length >= 40) { rest = `the page is ${total} px tall and this stops at ${y}. For the rest: "scroll ${y}" "shot next"`; break; }
  }
  await tab.run(y => { __dc.undo(); __dc.scrollTo(y); }, start); if (wide) await tab.resize(tab.w, tab.h);
  const columns = tab.phone ? Math.max(2, Math.floor(1640 / (tab.w + 12))) : 2, w = Math.round(Math.min(tab.w, 1640 / columns - 12)), perPicture = columns * 2, files = [], board = await Tab.open(700, 900);
  await board.resize(1700, 900, false);
  for (let i = 0; i < shots.length; i += perPicture) {
    const part = shots.slice(i, i + perPicture);
    const html = `<body style="margin:0;padding:6px;background:#777;display:grid;gap:8px 12px;width:max-content;grid-template-columns:repeat(${Math.min(columns, part.length)},${w}px);font:12px system-ui;color:#fff">${part.map((s, n) => `<div>${i + n + 1}, from ${s.at} px<img style="display:block;width:${w}px" src="data:image/png;base64,${s.data}"></div>`).join('')}`;
    await board.eval(`document.documentElement.innerHTML = ${JSON.stringify(html)}; Promise.all([...document.images].map(i => i.decode())).then(() => 1)`);
    const [width, height] = await board.eval('[document.body.offsetWidth, document.body.offsetHeight]');
    files.push(save(folder, `${name}${shots.length > perPicture ? '-' + (i / perPicture + 1) : ''}.png`, await board.picture({ captureBeyondViewport: true, clip: { x: 0, y: 0, width, height, scale: 1 } })));
  }
  await board.close(); return files.join('\n             ') + (rest && `\n       ${rest}`);
}

// Reads the PNG pictures the browser makes (8 bits, 3 or 4 channels), to compare two of them.
function pixels(base64) {
  const file = Buffer.from(base64, 'base64'), parts = []; let w = 0, h = 0, n = 4;
  for (let i = 8; i < file.length;) { const size = file.readUInt32BE(i), type = file.toString('latin1', i + 4, i + 8), d = file.subarray(i + 8, i + 8 + size); if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); n = d[9] === 6 ? 4 : 3; } else if (type === 'IDAT') parts.push(d); i += size + 12; }
  const raw = inflateSync(Buffer.concat(parts)), row = w * n, data = Buffer.alloc(row * h);
  for (let y = 0, p = 0; y < h; y++) {
    const filter = raw[p++];
    for (let x = 0, i = y * row; x < row; x++, p++, i++) {
      const a = x >= n ? data[i - n] : 0, b = y ? data[i - row] : 0; let add = 0;
      if (filter === 1) add = a; else if (filter === 2) add = b; else if (filter === 3) add = (a + b) >> 1;
      else if (filter === 4) { const c = x >= n && y ? data[i - row - n] : 0, da = Math.abs(b - c), db = Math.abs(a - c), dc = Math.abs(a + b - 2 * c); add = da <= db && da <= dc ? a : db <= dc ? b : c; }
      data[i] = raw[p] + add;
    }
  }
  return { w, h, n, data };
}
// How two pictures differ: the number of changed pixels, the box around them, and the contrast between before and after.
function difference(one, two, part, screenWidth) {
  if (one === two) return { count: 0 };
  const a = pixels(one), b = pixels(two); if (a.w !== b.w || a.h !== b.h) return { count: Infinity, contrast: 21 };
  const k = part ? a.w / screenWidth : 1, x0 = part ? Math.max(0, Math.round(part.x * k)) : 0, y0 = part ? Math.max(0, Math.round(part.y * k)) : 0, x1 = part ? Math.min(a.w, Math.round((part.x + part.w) * k)) : a.w, y1 = part ? Math.min(a.h, Math.round((part.y + part.h) * k)) : a.h;
  const light = (p, i) => { const f = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(p[i]) + .7152 * f(p[i + 1]) + .0722 * f(p[i + 2]); };
  let count = 0, l = a.w, t = a.h, r = 0, d = 0; const ratios = [];
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const i = (y * a.w + x) * a.n, j = (y * b.w + x) * b.n, change = Math.max(Math.abs(a.data[i] - b.data[j]), Math.abs(a.data[i + 1] - b.data[j + 1]), Math.abs(a.data[i + 2] - b.data[j + 2])); if (change < 6) continue;
    count++; l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); d = Math.max(d, y); const p = light(a.data, i), q = light(b.data, j); ratios.push(change > 90 ? 21 : (Math.max(p, q) + .05) / (Math.min(p, q) + .05));
  }
  return { count, x: l, y: t, w: r - l + 1, h: d - t + 1, contrast: ratios.sort((x, y) => x - y)[Math.floor(ratios.length * .8)] || 1 };
}

// ---------------------------------------------------------------- 6. try

async function tryIt(o) {
  let failed = 0; const folder = o.out || '.';
  const several = o.times?.length > 1;
  for (const [w, h] of o.sizes) for (const now of o.times || ['']) {
    console.log(`${w}x${h}${several ? `, ${now.replace('T', ' ')}` : ''}`); const tab = await Tab.open(w, h, { ...o, now }), prefix = `${o.sizes.filter(s => s[0] === w).length > 1 ? `${w}x${h}` : w}-${several ? `${now.replace(/[^\w+-]+/g, '')}-` : ''}`; await tab.goto(o.url);
    for (const [i, step] of (o.steps.length ? o.steps : ['shot']).entries()) {
      const [verb] = step.split(/\s/, 1), rest = step.slice(verb.length).trim(), name = prefix + (rest.replace(/\.(png|pdf)$/i, '').replace(/[^\p{L}\p{N}\p{M}._-]+/gu, '-') || `step-${i + 1}`);
      const shown = step.length > 90 ? step.slice(0, 88) + '…' : step;
      tab.told.clear(); try { const result = await STEPS[verb](tab, rest, name, folder); console.log(`  ok   ${shown}${result ? '  ' + result : ''}`); }
      catch (e) {
        failed++; console.log(`  FAIL ${shown}: ${e.message}`); if (e instanceof Stop) throw e;
        if (o.out) console.log(`       the screen at this moment: ${save(folder, `${prefix}fail-${i + 1}.png`, await tab.picture())}`);
      }
    }
    for (const l of tab.warned()) console.log(l);
    for (const p of tab.problems) { failed++; console.log('  ' + p); }
    await tab.close();
  }
  return failed;
}

// Counts what a press changes. A new page starts without this, and that counts as a change too.
function watch() {
  const dc = __dc; dc.eye?.disconnect(); dc.eye = new MutationObserver(l => { dc.changes += l.length; });
  for (const r of dc.roots()) dc.eye.observe(r, { subtree: true, childList: true, attributes: true, characterData: true });
  if (dc.changes === undefined) for (const t of ['input', 'change', 'toggle', 'scroll']) addEventListener(t, () => { dc.changes++; }, true);
  dc.changes = 0;
}

// Finds a target, and gives it a moment to appear.
async function aim(tab, query, { press = true } = {}) {
  let r; const wrong = () => r.error || (r.off && `"${query}" cannot be scrolled into view`) || (press && ((r.disabled && `"${query}" is disabled, so nothing happens. Fill in what it waits for first`) || (r.dead && `"${query}" ignores presses (pointer-events: none)`) || (r.covered && r.control && `"${query}" is covered by ${r.covered}, so a press lands on that. Close or move it first`)));
  for (const start = Date.now(); (r = await tab.run(q => __dc.aim(q), query)), wrong() && Date.now() - start < 1500;) await sleep(100);
  if (wrong()) fail(wrong());
  if (r.loose) tab.say(`  note: nothing visible is called exactly "${query}". Used ${r.is}${r.many > 1 ? `, number ${r.used} of ${r.many} that contain it. For another one: ${query} >> ${r.used === 1 ? 2 : 1}` : ''}`);
  else if (r.many > 1) tab.say(`  note: ${r.many} things match "${query}". Used number ${r.used}, ${r.is}. For another one: ${query} >> ${r.used === 1 ? 2 : 1}`);
  if (press && r.covered) tab.say(`  note: ${r.covered} lies over "${query}" and takes the press`);
  return r;
}

const STEPS = {
  async click(tab, target) {
    const p = await aim(tab, target); await tab.run(watch).catch(unlessStuck); await tab.click(p); await tab.after(250);
    const idle = () => tab.run(() => __dc.changes === 0 && !__dc.all('canvas,video,audio,iframe').length).catch(() => false);      // what those do cannot be seen from here
    if (tab.told.size || !await idle()) return ''; await tab.after(500); return !tab.told.size && await idle() ? '(nothing on the page changed)' : '';
  },
  async hold(tab, target) {
    if (tab.held) await STEPS.release(tab); const p = await aim(tab, target); tab.held = p;
    if (tab.phone) await tab.touch('touchStart', p.x, p.y); else { await tab.mouse('mouseMoved', p.x, p.y); await tab.mouse('mousePressed', p.x, p.y); } await tab.after(300);
    // A touch sent by a program does not set :active. A real finger does, so it is set here.
    if (!tab.phone || await tab.run(() => __dc.target.matches(':active')).catch(() => true)) return '';
    try { const { result } = await tab.send('Runtime.evaluate', { expression: '__dc.target' }); await tab.send('DOM.enable'); await tab.send('CSS.enable'); await tab.send('DOM.getDocument', { depth: 0 }); const { nodeId } = await tab.send('DOM.requestNode', { objectId: result.objectId }); await tab.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: ['active'] }); tab.forced = nodeId; await tab.after(200); return '(:active set as a finger would; iPhones need a touchstart listener on the page for it)'; } catch { return '(:active could not be set for a touch; look at it at 1280 px too)'; }
  },
  async release(tab) { const p = tab.held; if (!p) fail('nothing is held. Write "hold <target>" first'); tab.held = null; if (tab.forced) { await tab.send('CSS.forcePseudoState', { nodeId: tab.forced, forcedPseudoClasses: [] }).catch(() => {}); tab.forced = null; } if (tab.phone) await tab.touch('touchEnd'); else await tab.mouse('mouseReleased', p.x, p.y); await tab.after(300); },
  async hover(tab, target) { const p = await aim(tab, target, { press: false }); await tab.mouse('mouseMoved', p.x, p.y); await tab.after(300); return tab.phone ? '(phones have no hover)' : ''; },
  async press(tab, rest) {
    const [combo, times = 1] = rest.split(/\s+/); if (!(times > 0)) fail('write it as: press Tab 3');
    for (let i = 0; i < times; i++) { await tab.key(combo); await sleep(30); } await tab.after(150);
    const on = await tab.run(() => { const e = __dc.active(); return e && __dc.label(e); }).catch(() => ''); return on ? `(focus: ${on})` : '';
  },
  key: (tab, rest) => STEPS.press(tab, rest),      // another name for press
  async type(tab, rest) {
    const at = rest.replace(/\[[^\]]*\]/g, m => '_'.repeat(m.length)).search(/\s=(\s|$)/); if (at < 0) fail('write it as: type <target> = text');
    const query = rest.slice(0, at).trim(), text = rest.slice(at + 2).trim(), p = await aim(tab, query, { press: false }); if (p.disabled) fail(`"${query}" is disabled`);
    const kind = await tab.run(text => {
      let e = __dc.target; const editable = 'input,textarea,select,[contenteditable]:not([contenteditable=false])'; if (e.localName === 'label') e = e.control || e; if (!e.matches(editable)) e = e.querySelector(editable) || e;
      __dc.target = e; const set = v => { Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), 'value').set.call(e, v); for (const t of ['input', 'change']) e.dispatchEvent(new Event(t, { bubbles: true, composed: true })); };
      if (!e.matches(editable)) return { error: `${__dc.label(e)} is not a field` }; if (e.readOnly) return { error: 'this field is read-only' };
      if (e.localName === 'select') { const low = __dc.low, t = low(text), all = [...e.options], o = all.find(o => low(o.text) === t || o.value === text) || all.find(o => t && low(o.text).includes(t)); if (!o) return { error: `no such option. Options: ${all.map(o => __dc.plain(o.text)).slice(0, 12).join(' | ')}` }; e.focus(); set(o.value); return { done: true }; }
      if (/^(checkbox|radio)$/.test(e.type)) return { error: 'this is a box to tick. Use click' };
      if (e.type === 'file') return { file: true };
      if (/^(date|time|month|week|datetime-local|color|range)$/.test(e.type)) { e.focus(); set(text); return e.value === text || e.type === 'range' ? { done: true } : { error: `this ${e.type} field needs a form such as ${{ date: '2030-01-31', time: '09:30', month: '2030-01', week: '2030-W05', 'datetime-local': '2030-01-31T09:30', color: '#3366cc' }[e.type]}` }; }
      return {};
    }, text);
    if (kind.error) fail(kind.error);
    if (kind.file) { const files = text.split(/\s*,\s*/).map(f => resolve(f)), lost = files.find(f => !existsSync(f)); if (lost) fail(`cannot find the file ${lost}`); const { result } = await tab.send('Runtime.evaluate', { expression: '__dc.target' }); await tab.send('DOM.setFileInputFiles', { files, objectId: result.objectId }); }
    else if (!kind.done) {
      if (!p.covered) { await tab.click(p); await sleep(60); }
      await tab.run(() => { const e = __dc.target; if (__dc.active() !== e) e.focus(); if (e.select) e.select(); else getSelection().selectAllChildren(e); });
      if (!text) await tab.key('Backspace');
      else if (/[\t\n]/.test(text)) { if (!await tab.run(text => { const d = new DataTransfer(); d.setData('text/plain', text); return !__dc.target.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true, composed: true })); }, text)) await tab.send('Input.insertText', { text }); }      // a table or several lines arrive as they would from the clipboard
      else if (text.length > 300) await tab.send('Input.insertText', { text });
      else for (const c of text) { const enter = c === '\n'; await tab.send('Input.dispatchKeyEvent', { type: 'keyDown', key: enter ? 'Enter' : c, text: enter ? '\r' : c }); await tab.send('Input.dispatchKeyEvent', { type: 'keyUp', key: enter ? 'Enter' : c }); }
    }
    await tab.after(120); if (kind.file || kind.done) return '';
    const now = await tab.run(() => { const e = __dc.target; return e.isConnected && e.type !== 'password' ? e.value ?? e.innerText : null; }).catch(() => null);
    return now !== null && now.trim() !== text ? `(the field now holds "${now.slice(0, 60)}")` : '';
  },
  async drag(tab, rest) {
    const px = rest.match(/^(.+?)\s+(-?[\d.]+)\s+(-?[\d.]+)$/s), part = !px && rest.match(/^(.+?)\s+(0|1|0?\.\d+|1\.0+)$/s), to = !px && !part && rest.match(/^(.+?)\s+to\s+(.+)$/s);
    if (!px && !part && !to) fail('write it as: drag <slider> 0.5, drag <target> 120 0, or drag <target> to <target>');
    const p = await aim(tab, (px || part || to)[1]);
    if (part) {
      const r = await tab.run(f => {
        const e = __dc.target; if (e.type === 'range') { const lo = +(e.min || 0), hi = +(e.max || 100); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, lo + (hi - lo) * f); for (const t of ['input', 'change']) e.dispatchEvent(new Event(t, { bubbles: true, composed: true })); return {}; }
        if (e.getAttribute('role') !== 'slider') return { error: 'this is not a slider. Drag it by pixels: drag <target> 120 0' };
        const own = e.getBoundingClientRect(), long = 4 * Math.min(own.width, own.height); let t = e, b = own; while (Math.max(b.width, b.height) < long && __dc.up(t)) b = (t = __dc.up(t)).getBoundingClientRect();      // the track: the first box much longer than the knob
        return e.getAttribute('aria-orientation') === 'vertical' ? { y: b.bottom - b.height * f } : { x: getComputedStyle(e).direction === 'rtl' ? b.right - b.width * f : b.left + b.width * f };
      }, +part[2]);
      if (r.error) fail(r.error); if ('x' in r || 'y' in r) await tab.slide(p, { ...p, ...r }); await tab.after(300);
      return `(value: ${await tab.run(() => __dc.target.value ?? __dc.target.getAttribute('aria-valuenow'))})`;
    }
    let from = p, end = px && { x: p.x + +px[2], y: p.y + +px[3] };
    if (to) {
      await tab.run(() => { __dc.from = __dc.target; }); end = await aim(tab, to[2], { press: false });
      from = await tab.run(() => { __dc.target = __dc.from; const b = __dc.from.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; }); if (from.y < 0 || from.y > tab.h) fail('both ends must fit on one screen');
    }
    await tab.run(() => { __dc.lost = __dc.dropped = false; addEventListener('pointercancel', () => { __dc.lost = true; }, { capture: true, once: true }); addEventListener('drop', e => { __dc.dropped = e.defaultPrevented; }, { once: true }); });
    await tab.slide(from, end); await tab.after(300);
    // On a desktop the browser itself drags pictures and links, unless the page wants that: draggable="true", or a place that takes the drop.
    if (!tab.phone) return tab.drag && await tab.run(() => !__dc.dropped && !__dc.closest(__dc.target, '[draggable=true]')).catch(() => false) ? '(the browser dragged this away as a picture, link or selected text, so the page lost the movement. Fix: element.ondragstart = () => false)' : '';
    const lost = await tab.run(() => __dc.lost && (__dc.target.draggable ? 'native' : 'scroll')).catch(() => '');
    return lost === 'native' ? '(draggable="true" reacts to a long press on phones, not to this drag. Give people another way too)' : lost ? '(the browser took this touch for scrolling. For a sideways drag the element needs touch-action: pan-y. A shape inside an SVG does not count: set it on the <svg>)' : '';
  },
  async scroll(tab, rest) {
    if (/^(-?\d+(px)?|end|top)$/.test(rest)) await tab.run(y => __dc.scrollTo(y), rest === 'end' ? 'end' : rest === 'top' ? 0 : parseInt(rest));
    else { await aim(tab, rest, { press: false }); await tab.run(() => { const e = __dc.target; e.scrollIntoView({ block: e.getBoundingClientRect().height > innerHeight ? 'start' : 'center', behavior: 'instant' }); }); }
    await tab.after(350); const [at, total] = await tab.run(() => { const s = __dc.scroller(); return [Math.round(s.scrollTop), s.scrollHeight]; }); return `(now at ${at} of ${total})`;
  },
  async wait(tab, rest) { if (rest && !/^\d+$/.test(rest)) fail('write it as: wait 500. To wait for a text, use see'); await tab.after(Math.min(+(rest || 300), 15000)); },
  async reload(tab) { await tab.reload(); },
  async see(tab, text) { let r; const [y] = await tab.run(() => __dc.scrollTo()); for (const start = Date.now(); !(r = await tab.run(t => __dc.see(t), text)).seen && Date.now() - start < 2000;) await sleep(100); if (!r.seen) fail(r.hidden || 'this text is not on the page'); const went = await tab.run(y => { const now = __dc.scrollTo()[0]; if (Math.abs(now - y) > 1) __dc.scrollTo(y); return Math.abs(now - y) > 1; }, y); return went ? '(further along the page. It appears once it is scrolled to)' : r.off && `(${r.off})`; },
  async gone(tab, text) { let r; for (const start = Date.now(); (r = await tab.run(t => __dc.see(t), text)).seen && Date.now() - start < 2000;) await sleep(100); if (r.seen) fail('this text can still be seen'); },
  async shot(tab, _, name, folder) {
    await tab.run(async () => { for (let i = 0, y; i < 20 && y !== (y = scrollX + ',' + scrollY); i++) await new Promise(r => setTimeout(r, 60)); });      // a smooth scroll ends first
    return 'saved ' + save(folder, name + '.png', await tab.picture());
  },
  async 'shot-full'(tab, _, name, folder) { const p = await wholePage(tab); return 'saved ' + save(folder, name + '.png', p.data) + (p.note && `\n       ${p.note}`); },
  async sheet(tab, _, name, folder) { return 'saved ' + await sheet(tab, name, folder); },
  async print(tab, _, name, folder) {
    const { data } = await tab.send('Page.printToPDF', { preferCSSPageSize: true, paperWidth: 8.27, paperHeight: 11.69, printBackground: false }, 40000);
    const pages = (Buffer.from(data, 'base64').toString('latin1').match(/\/Type\s*\/Page\b(?!s)/g) || []).length; return `saved ${save(folder, name + '.pdf', data)} (${pages} ${pages === 1 ? 'page' : 'pages'})`;
  },
  async text(tab, rest) {
    const [, kind] = rest.match(/\s+(setting|app)$/) || [], setting = kind === 'setting'; rest = rest.replace(/\s+(setting|app)$/, ''); if (!(rest >= .5 && rest <= 4)) fail('write it as: text 2, text 2 setting or text 1.3 app');
    if (setting) {
      const all = () => tab.run(() => { const d = document.documentElement; return { over: d.scrollWidth - d.clientWidth, root: parseFloat(getComputedStyle(d).fontSize), text: parseFloat(getComputedStyle(document.querySelector('p') || document.body).fontSize) }; });
      await tab.send('Page.setFontSizes', { fontSizes: { standard: 16, fixed: 13 } }); await tab.after(200); const was = await all(); await tab.run(() => { __dc.odd = null; }); await tab.run(misfits);
      await tab.send('Page.setFontSizes', { fontSizes: { standard: Math.round(16 * rest), fixed: Math.round(13 * rest) } }); await tab.after(400); const now = await all(), lost = await tab.run(misfits);
      if (+rest !== 1 && now.root === was.root && now.text === was.text) return '(nothing changed: the page sets its sizes in px, so this setting does not reach it)';
      return [now.over > 1 && now.over > was.over + 1 ? `(the page is now ${now.over} px too wide)` : '', ...[...new Set(lost)].map(l => `\n       LOOK ${l}`)].join('');
    }
    const wide = () => tab.run(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), at = await tab.run(() => { __dc.still = __dc.style('*,*::before,*::after{transition:none!important}'); return __dc.scroller().scrollTop; });
    await tab.run(enlarge, 0); const before = await wide(); await tab.run(() => { __dc.odd = null; }); await tab.run(misfits);
    await tab.run(enlarge, +rest, kind === 'app'); await tab.after(300); const over = await wide(), zoomed = tab.phone && over > 1, lost = await tab.run(misfits);      // what the larger text did, not what was so before
    if (zoomed) await tab.resize(tab.w, tab.h, false); lost.push(...(rest > 1 ? await tab.run(barsAtEdge) : [])); if (zoomed) await tab.resize(tab.w, tab.h);
    await tab.run(y => { __dc.scrollTo(y); __dc.still(); }, at); await tab.after(100);
    return [over > 1 && over > before + 1 ? `(the page is now ${over} px too wide)` : '', ...[...new Set(lost)].map(l => `\n       LOOK ${l}`)].join('');
  },
  async stress(tab, rest) {
    if (!/^(long|arabic)$/.test(rest)) fail('write it as: stress long, or stress arabic');
    await tab.run(kind => {
      const arabic = 'في من على هذا كتاب صفحة جديدة الوصول المدينة المفتوحة معلومات الاستخدام والمحافظة المسؤوليات'.split(' '), WORD = /[\p{L}\p{M}'’-]+/gu;
      const swap = w => kind === 'arabic' ? arabic.reduce((a, b) => Math.abs(b.length - w.length) < Math.abs(a.length - w.length) ? b : a) : w.length > 3 ? w + w.slice(-Math.ceil(w.length / 2)).toLowerCase() : w;
      for (const root of [document.body, ...__dc.all('*').map(e => e.shadowRoot).filter(Boolean)]) { const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); for (let n; (n = walk.nextNode());) if (!n.parentElement?.closest('script,style')) n.data = n.data.replace(WORD, swap); }
      for (const e of __dc.all('[placeholder]')) e.placeholder = e.placeholder.replace(WORD, swap);
      if (kind === 'arabic') { Object.assign(document.documentElement, { dir: 'rtl', lang: 'ar' }); if (document.body.dir) document.body.dir = 'rtl'; }
    }, rest); await tab.after(300);
  },
  // for design-craft styles: the screen as a small JPEG, or a picture that the page itself makes, such as a canvas
  async save(tab, rest, _, folder) {
    const [, file, code] = /^(\S+)(?:\s*=\s*([\s\S]+))?$/.exec(rest) || fail('write it as: save still.webp = document.querySelector("canvas").toDataURL("image/webp")');
    if (!code) {      // .jpg: what is in view, half the size. .png: the whole page, as tall as it is
      const y = await tab.run(() => [scrollY, Math.ceil(document.body.getBoundingClientRect().bottom + scrollY)]), whole = file.endsWith('.png');
      return 'saved ' + save(folder, file, await tab.picture(whole ? { captureBeyondViewport: true, clip: { x: 0, y: 0, width: tab.w, height: y[1], scale: 1 } } : { format: 'jpeg', quality: 82, clip: { x: 0, y: y[0], width: tab.w, height: tab.h, scale: .5 } }));
    }
    const v = await tab.eval(code), data = /^data:[^,]*;base64,(.+)$/.exec(v || '')?.[1]; if (!data) fail('that gives no picture'); return 'saved ' + save(folder, file, data);
  },
  async js(tab, code) {
    let r = await tab.send('Runtime.evaluate', { expression: code, awaitPromise: true, replMode: true, userGesture: true });
    if (r.result?.subtype === 'promise') r = await tab.send('Runtime.awaitPromise', { promiseObjectId: r.result.objectId });      // an async function without await would print {}
    if (r.exceptionDetails) {
      const why = r.exceptionDetails.exception?.description?.split('\n')[0] || r.exceptionDetails.text;
      fail(why + (process.platform === 'win32' && /^(Reference|Syntax)Error/.test(why) && !code.includes('"') ? ". In PowerShell write '...' inside a step: it drops double quotes" : ''));
    }
    const v = r.result; if (!v.objectId) return '-> ' + (v.unserializableValue ?? JSON.stringify(v.value) ?? 'undefined'); if (v.subtype === 'node' || v.type === 'function') return '-> ' + v.description.slice(0, 200);
    const { result } = await tab.send('Runtime.callFunctionOn', { objectId: v.objectId, functionDeclaration: 'function () { try { return JSON.stringify(this) ?? String(this); } catch { return String(this); } }', returnByValue: true }); return '-> ' + result.value;
  },
};

// ---------------------------------------------------------------- 7. walk

// Things that people often leave out or draw badly by hand, and the ready-made part for each (references/kit.md).
const missingParts = () => {
  const gaps = [], all = [...document.querySelectorAll('body *')].filter(e => !e.closest('script,style,noscript,template') && e.getClientRects().length), words = e => [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join('').trim();
  const page = document.documentElement.scrollHeight > innerHeight * 1.5 && !document.querySelector('meta[name="robots"][content*="noindex"]');
  if (!document.querySelector('link[rel~="icon"]')) gaps.push('no icon for the browser tab: design-craft kit share makes one, together with the picture for shared links');
  else if (page && !document.querySelector('meta[property="og:image"]')) gaps.push('no picture for shared links (og:image): design-craft kit share --help. A page only for staff needs none: <meta name="robots" content="noindex"> says so');
  const emoji = all.filter(e => /^\p{Extended_Pictographic}[\uFE0F\u200D\p{Extended_Pictographic}]*$/u.test(words(e)) && !/^[©®™]$/.test(words(e)));
  if (emoji.length > 1) gaps.push(`${emoji.length} emoji stand in for icons: design-craft kit icons --help has real ones`);
  const bad = [...document.images].filter(i => (i.complete && !i.naturalWidth && i.currentSrc) || /placehold|placeholder|dummyimage|loremflickr/i.test(i.currentSrc || i.src));
  if (bad.length) gaps.push(`${bad.length} picture${bad.length > 1 ? 's are' : ' is'} missing or a placeholder: design-craft kit photos --help`);
  return gaps;
};

// The first screen again in Firefox, when it is installed. A phone size gets a Firefox of its own, which says that a finger is used.
function askFirefox(o) {
  const exe = o.steps.length ? '' : findFirefox(); if (!exe) return null;
  const look = (sizes, phone) => inFirefox(exe, o.url, sizes, { phone, dark: o.dark, reduced: o.reduced, zone: o.zone, script: o.now ? `(${otherTime})(${JSON.stringify(o.now)})` : '' });
  return Promise.all([true, false].map(phone => { const sizes = o.sizes.filter(([w]) => w < 768 === phone); return sizes.length ? look(sizes, phone).catch(() => look(sizes, phone)) : {}; })).then(r => Object.assign({}, ...r), e => ({ problem: e.message }));
}
async function compareFirefox(there, here, out) {
  let faults = 0; if (there.problem) return console.log(`\nFirefox did not take part: ${there.problem}`), 0;
  for (const [size, f] of Object.entries(there)) { const list = [...f.errors.filter(e => !here[size].failed && !here[size].barred.some(u => e.includes(u))).map(e => 'error: ' + e.replace(/\s+/g, ' ').slice(0, 240)), ...differences(here[size], f)]; faults += list.length ? 1 : 0;
    if (list.length && f.picture) { out ||= mkdtempSync(join(tmpdir(), 'design-craft-pictures-')); list.picture = save(out, `${size.split('x')[0]}-firefox.png`, f.picture).replaceAll('\\', '/'); }
    console.log(`${size} in Firefox\n` + (list.length ? `  LOOK it is not the same page there\n${list.slice(0, 8).map(l => '         ' + l).join('\n')}${list.length > 8 ? `\n         and ${list.length - 8} more` : ''}${list.picture ? `\n         picture: ${list.picture}` : ''}` : '  ok   the same page as here')); }
  return faults;
}

async function walk(o) {
  let faults = 0; const kit = new Set(), firefox = askFirefox(o), here = {}; o.measured = (w, h, r) => { here[`${w}x${h}`] = r; };
  for (let i = 0; i < o.sizes.length; i += 2) {   // two sizes at a time
    const reports = o.sizes.slice(i, i + 2).map(([w, h]) => walkSize(w, h, o)); reports.forEach(r => r.catch(() => {}));
    for (const r of reports) { const { lines, looks, gaps } = await r; console.log(lines.join('\n')); faults += looks; for (const g of gaps) kit.add(g); }
  }
  if (firefox) faults += await compareFirefox(await firefox, here, o.out);
  if (kit.size) console.log('\nFor a new page, the kit can help here. After a small fix, ignore this:\n' + [...kit].map(g => '  ' + g).join('\n'));
  console.log(faults ? '\nLOOK marks a place to check by eye, not always a fault.' : '\nNothing to look at.');
  if (!o.steps.length) console.log(`Not opened in ${firefox ? '' : 'Firefox, which is not installed here, or in '}Safari itself.`);
  return faults;
}

// Only what is almost certainly wrong, at one phone width. No finding, no word: Claude reads this after every turn that changed a page.
// As a hook it gets TOLD, a file with what this session has heard already, and answers in the form Claude Code expects.
const TEMPLATE = /\{\{|\{%|<%|<\?php|\s(src|href)=["']?\[/i, ELSEWHERE = /<(script|link|img|iframe|source|video|audio|embed|object)\b[^>]*\s(src|href|data|srcset)=["']?(https?:)?\/\/|@import\s[^;]*\/\/|url\(["']?(https?:)?\/\//i;
const DISK = 'http://page.localhost/', KINDS = { html: 'text/html', htm: 'text/html', css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif', gif: 'image/gif', ico: 'image/x-icon', woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf', mp4: 'video/mp4', webm: 'video/webm', mp3: 'audio/mpeg', wasm: 'application/wasm', glb: 'model/gltf-binary', gltf: 'model/gltf+json', hdr: 'application/octet-stream', bin: 'application/octet-stream', txt: 'text/plain', md: 'text/markdown', csv: 'text/csv', xml: 'application/xml', vtt: 'text/vtt', geojson: 'application/json', webmanifest: 'application/manifest+json' };
const plainly = a => { try { return decodeURIComponent(a); } catch { return a; } };
// Finds the file for an address of the page. Only kinds that belong to a web page, only in its project, nothing hidden.
function shelf(page) {
  const home = [process.env.CLAUDE_PROJECT_DIR, process.cwd()].filter(Boolean).map(d => resolve(d)).find(d => dirname(d) !== d && page.startsWith(d + sep)) || dirname(dirname(page));
  return path => { for (const file of [resolve(process.platform === 'win32' ? path.slice(1) : path), ...[dirname(page), home, join(home, 'public')].map(d => join(d, path))]) { const inside = relative(home, file); if (/^\.\.|:|(^|[\\/])\./.test(inside) || !KINDS[extname(file).slice(1).toLowerCase()]) continue; if (existsSync(file) && statSync(file).isFile()) return file; } return null; };
}
// "hooks off" and exceptions are kept in the project, in the file the design engine uses. The local file counts more.
const settings = () => ['config.local.json', 'config.json'].map(name => { try { return JSON.parse(readFileSync(join(process.env.PROJECT || '.', '.impeccable', name), 'utf8')) || {}; } catch { return {}; } });
const pausedHere = () => settings().map(c => c.hook?.enabled).find(on => typeof on === 'boolean') === false;
// Says whether the project keeps a page, or one kind of finding on it, as it is: hooks ignore-file, ignore-rule, and ignore-value with '*'.
function exceptions() {
  const list = settings().map(c => c.detector || {}), files = list.flatMap(d => d.ignoreFiles || []), rules = list.flatMap(d => [...(d.ignoreRules || []).map(rule => ({ rule })), ...(d.ignoreValues || []).filter(v => v.value === '*')]);
  const like = (glob, path) => new RegExp(`^${String(glob).replaceAll('\\', '/').split(/(\*\*\/|\*\*|\*|\?)/).map(p => ({ '**/': '(?:.*/)?', '**': '.*', '*': '[^/]*', '?': '[^/]' })[p] ?? p.replace(/[.+^${}()|[\]\\]/g, '\\$&')).join('')}$`, 'i').test(path);
  return (page, kind) => { const path = relative(resolve(process.env.PROJECT || '.'), resolve(page)).replaceAll('\\', '/'), hit = globs => globs.some(g => like(g, path) || like(g, path.split('/').at(-1))); return hit(files) || rules.some(r => r.rule === kind && (!r.files?.length || hit(r.files))); };
}
// Says why a page cannot be judged here, or nothing. Half pages and templates are not what a visitor gets.
function unfit({ url, offline }) {
  if (!url.startsWith('file:')) return ''; const page = fileURLToPath(new URL(url)); let html = ''; try { if (statSync(page).size > 5e6) return 'it is larger than 5 MB'; html = readFileSync(page, 'utf8'); } catch { return 'it cannot be read'; }
  html = html.replace(/<link\b[^>]*>/gi, t => /\srel\s*=\s*["']?[^"'>]*(stylesheet|preload)/i.test(t) ? t : '');      // canonical, alternate, icon: a page does without them
  if (!/<(!doctype|html|body)\b/i.test(html)) return 'it is only a part of a page'; if (TEMPLATE.test(html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ''))) return 'it is a template'; if (offline && ELSEWHERE.test(html)) return 'it loads something from another site';
  const find = shelf(page), needs = [...html.matchAll(/<(script|link|img|source|video|audio)\b[^>]*?\s(?:src|href)=["']?([^"'\s>?#]+)/gi)].map(m => m[2]); if (needs.some(a => /\.([jt]sx|ts|vue|svelte|astro)$/i.test(a) || (/^\/(?!\/)/.test(a) && !find(plainly(a))))) return 'it needs its own server. Start that, and give the address';
  const beside = a => resolve(dirname(page), plainly(a)); if (needs.some(a => !/^([a-z]+:|\/|#)/i.test(a) && KINDS[extname(a).slice(1).toLowerCase()] && existsSync(beside(a)) && !find((process.platform === 'win32' ? '/' : '') + beside(a)))) return 'it uses files outside its own folder. Start the check from the folder of its project';
  return '';
}
const few = l => l.length > 4 ? [...l.slice(0, 3), l.at(-1)] : l;             // the last line says what helps
let report = () => {};      // as a hook: says what has been found so far, when the time is up or nothing works any more
// Silence would read as "no faults". So once per session the hook names the pages nobody looked at, and the reason. scripts/turn looks for this line too.
const UNSEEN = 'pages were left unchecked';
function unseen(pages, why) {
  const file = process.env.TOLD; if (!file || !pages.length || (existsSync(file) && readFileSync(file, 'utf8').split('\n').includes(UNSEEN))) return '';
  appendFileSync(file, UNSEEN + '\n'); return `Not checked: ${pages.join(', ').slice(0, 900)}. Reason: ${String(why || 'the time was up').replace(/\.$/, '').slice(0, 500)}. Nobody has looked at ${pages.length > 1 ? 'these pages' : 'this page'} yet, so do not call ${pages.length > 1 ? 'them' : 'it'} checked: run 'design-craft check' yourself, and if that does not work either, tell the user in one line. This is said once per session.`;
}
const answer = text => { report = () => {}; if (text) console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'Stop', additionalContext: text } })); };
async function check(o) {
  let faults = 0, trouble = ''; const start = Date.now(), out = [], file = process.env.TOLD, spared = file ? exceptions() : () => false, left = new Set(o.pages.map(p => p.page)), say = why => answer([out.length ? `Short design check: the pages changed in this turn were opened on a phone screen, and their contrast on a wide one too. Text in quotes comes from the page.\n\n${out.join('\n\n').slice(0, 8000)}\n\nFix what is real in what you worked on, and mention the rest in one line. Each finding is told once. A finished page still needs walk.` : '', unseen([...left], trouble || why)].filter(Boolean).join('\n\n')), told = new Set(file && existsSync(file) ? readFileSync(file, 'utf8').split('\n') : []);
  if (file) report = say;
  for (const { page, url, offline } of o.pages) {
    if (file && Date.now() - start > 12e3) break;      // nobody should wait long at the end of a turn
    try {      // a page that gets stuck does not take the others with it
    const local = url.startsWith('file:') && new URL(url), at = local ? DISK + local.pathname.slice(1) + local.search + local.hash : url;
    const tab = await Tab.open(390, 844, { url: at, offline, soft: false }); let found = []; tab.say = () => {}; if (local) tab.disk = shelf(fileURLToPath(new URL(url)));
    await tab.goto(at); const icons = await tab.run(() => [...document.querySelectorAll('link[rel*=icon]')].map(l => l.href.split('/').pop()).filter(Boolean));      // asked for at any moment, often after the check: left to walk
    found.push(...[...tab.problems].filter(p => !(p.startsWith('did not load') && icons.some(i => p.endsWith(i)))).map(p => p.replace(/^console: /, 'the page reports: ').replace(DISK, process.platform === 'win32' ? '' : '/')).slice(0, 4));
    const never = (await tab.run(lateContent).catch(unlessStuck) || []).filter(l => /stays invisible/.test(l)); await tab.run(freeze);
    if (!await tab.run(() => !!document.querySelector('meta[name=viewport]'))) found.push('there is no <meta name="viewport">, so phones show the desktop page, shrunk');
    else { for (const width of [320, 390]) { await tab.resize(width, 844, false); const r = await tab.run(sideways, width) || await tab.run(cropped).catch(unlessStuck); if (r) { found.push(`${/^the line/.test(r) ? 'on' : 'scrolls sideways on'} a ${width} px wide phone, ${r}`); break; } } await tab.resize(390, 844); await tab.calm(100); }
    found.push(...never.slice(0, 4), ...(await tab.run(mouseOnly)).slice(0, 4).map(l => `${l} reacts to a click, but not to the keyboard`), ...few(await tab.run(gluedWords).catch(unlessStuck) || []), ...(await tab.run(lostLabels).catch(unlessStuck) || []), ...few(await tab.run(tableHeads).catch(unlessStuck) || []));
    await tab.resize(390, 660); await tab.calm(100); const meet = await tab.run(sectionsMeet).catch(unlessStuck) || []; found.push(...meet.slice(0, 2)); await tab.resize(390, 844); await tab.calm(100);      // a phone with its browser bars
    const pale = await contrast(tab, 390, 844), pair = l => l.match(/#\w+ on #\w+/)?.[0]; found.push(...pale);
    // once more on a wide screen, loaded anew: some scripts choose the layout while they load, and a header can have colors of its own there
    if (!file || Date.now() - start < 9e3) try { tab.phone = false; await tab.resize(1440, 900, false); await tab.send('Emulation.setTouchEmulationEnabled', { enabled: false }); await tab.goto(at); await tab.run(lateContent).catch(unlessStuck); await tab.run(freeze); if (!meet.length) found.push(...(await tab.run(sectionsMeet).catch(unlessStuck) || []).slice(0, 2).map(l => `${l}. This is on a wide screen`)); found.push(...(await contrast(tab, 1440, 900, false)).filter(l => pair(l) && !pale.some(p => pair(p) === pair(l))).map(l => `${l}, on a wide screen`)); } catch (e) { unlessStuck(e); }
    await tab.close(); found = found.filter(l => !/WebGL context|no-webgl/i.test(l) && !(offline && /ERR_(PROXY|TUNNEL)|Failed to fetch|did not load, ERR_\w+: \w+:\/\//.test(l)));      // a computer without a graphics card is no fault of the page
    if (file) { found = found.filter(l => !told.has(`${page}: ${l}`)); if (found.length) appendFileSync(file, found.map(l => `${page}: ${l}\n`).join('')); }
    if (spared(page, 'low-contrast')) found = found.filter(l => !/#\w+ on #\w+ is /.test(l));
    left.delete(page); if (found.length) { faults++; out.push(`${page}\n` + found.map(l => '- ' + l).join('\n')); }
    } catch (e) { trouble ||= e.message; if (!file) { faults++; out.push(`${page}\n- not checked to the end: ${e.message}`); } }
  }
  if (file) { say(); return 0; }
  if (faults) console.log(out.join('\n\n')); return faults;
}

// The way to the screen that is to be checked. Tab then starts at its beginning, not at the last thing pressed.
// An area with touch-action: none keeps every swipe to itself. When it fills the screen, a visitor on a phone cannot get past it.
async function fingerTrap(tab, w, h) {
  const list = await tab.run(() => {
    const dc = __dc, d = document.scrollingElement; if (dc.scroller() !== d || d.scrollHeight < innerHeight + 200 || /hidden|clip/.test(getComputedStyle(document.documentElement).overflowY + getComputedStyle(document.body).overflowY)) return null; dc.scrollTo(0);
    const held = e => { for (let p = e; p && p !== document.body; p = dc.up(p)) if (/^(none|pan-x|pan-left|pan-right|pinch-zoom)( |$)/.test(getComputedStyle(p).touchAction) && !/pan-y|pan-up|pan-down/.test(getComputedStyle(p).touchAction)) return p; };
    return [...new Set(dc.all('body *').filter(e => !(e instanceof SVGElement && e.ownerSVGElement) && dc.shown(e) && e.getBoundingClientRect().height >= innerHeight * .7 && e.getBoundingClientRect().width >= innerWidth * .8 && getComputedStyle(e).pointerEvents !== 'none').map(held).filter(Boolean))].map(e => `${dc.label(e)} fills ${Math.round(Math.min(1, e.getBoundingClientRect().height / innerHeight) * 100)}% of the screen and keeps every swipe to itself (touch-action: none). Use pan-y, or leave a wide strip beside it`);
  }); if (!list) return []; if (list.length) return list;
  // a script can do the same: one real swipe on the first screen, in the middle and near the edge
  for (const x of [w / 2, w - 12]) { await tab.slide({ x, y: h * .75 }, { x, y: h * .3 }); await tab.after(250); const at = await tab.run(() => { const y = document.scrollingElement.scrollTop; __dc.scrollTo(0); return y; }); if (at > 20) return []; }
  return ['the first screen does not move under a finger, in the middle or at the edge: a script stops the swipe (preventDefault on touchmove), or something lies over the page'];
}
// While someone scrolls, the browser of a phone puts its bar away: the window grows by 60 to 120 px, svh does not. A pinned screen of 100svh then ends above the lower edge.
async function barGone(tab) {
  const gone = on => tab.send('Emulation.setSmallViewportHeightDifferenceOverride', { difference: on ? 80 : 0 }); try { await tab.resize(tab.w, tab.h); await gone(true); } catch { return null; } const found = [];
  try {
    await tab.calm(150);
    if (!await tab.run(() => __dc.all('body *').some(e => getComputedStyle(e).position === 'sticky' && e.offsetHeight > innerHeight * .6 && e.offsetWidth > innerWidth * .8))) return found;
    // a phone opens a page with the bar: a script that reads the height of the window keeps the small one until the width changes
    await gone(false); await tab.resize(tab.w - 1, tab.h - 80); await tab.calm(100); await tab.run(() => __dc.scrollTo(8)); await tab.calm(100); await tab.resize(tab.w, tab.h - 80); await tab.calm(200);
    await tab.resize(tab.w, tab.h); await gone(true); await tab.run(() => { dispatchEvent(new Event('resize')); }); await tab.calm(300);
    const list = await tab.run(() => { const dc = __dc; dc.pinned = []; if (dc.scroller() !== document.scrollingElement) return [];
      return dc.all('body *').filter(e => { const p = e.parentElement; return p && getComputedStyle(e).position === 'sticky' && e.offsetHeight > innerHeight * .6 && e.offsetHeight < innerHeight - 24 && e.offsetWidth > innerWidth * .8 && p.offsetHeight > e.offsetHeight + 160 && dc.shown(e); }).slice(0, 4).map(e => { dc.pinned.push(e); const r = e.parentElement.getBoundingClientRect(); return { name: `${e.localName}${e.id ? '#' + e.id : e.classList[0] ? '.' + e.classList[0] : ''}`, y: r.top + scrollY + (r.height - e.offsetHeight) / 2 }; }); });
    for (const [i, s] of list.entries()) {
      await tab.run(y => __dc.scrollTo(y), s.y); await tab.calm(300); const foot = await tab.run(i => Math.round(__dc.pinned[i].getBoundingClientRect().bottom), i), gap = await tab.run(() => innerHeight) - foot; if (gap < 24 || gap > 160) continue;
      const { w, h, n, data } = pixels(await tab.picture()), k = h / (foot + gap), row = y => Math.min(h - 1, Math.max(0, Math.round(y * k))) * w * n, a = row(foot - 3), b = row(foot + 3); let edge = 0;      // is there an edge to see, or does the ground go on?
      for (let x = 0; x < w * n; x += n) if (Math.max(...[0, 1, 2].map(c => Math.abs(data[a + x + c] - data[b + x + c]))) > 12) edge++;
      if (edge > w * .25) found.push(`${s.name} stays pinned, but ends above the lower edge, and a strip of the page shows there. Make it 100lvh high (not the innerHeight a script read), and keep calc(100lvh - 100svh) more room under words at its foot`);
    }
  } finally { await gone(false).catch(() => {}); await tab.run(() => __dc.scrollTo(0)); await tab.calm(100); }
  return found;
}
async function getThere(tab, o) {
  for (const step of o.steps) { const [verb] = step.split(/\s/, 1); try { await STEPS[verb](tab, step.slice(verb.length).trim(), '', '.'); } catch (e) { throw new Stop(`at ${tab.w}x${tab.h} the step "${step}" did not work, so its screen was not checked: ${e.message}`); } }
  if (o.steps.length) await tab.calm(1500);
}

// Text that is too close in color to a plain ground, on the whole page at once. On pictures and gradients it cannot be measured.
async function contrast(tab, w, h, phone = tab.phone) {
  await tab.resize(w, Math.min(8000, await tab.run(() => document.documentElement.scrollHeight)), false); await tab.calm(100);
  await tab.run(() => document.activeElement?.blur?.()); await tab.calm(400);      // some pages dim everything but the thing in focus
  const some = await tab.run(paleText), found = []; await tab.resize(w, h, phone); if (some) found.push(...await tab.run(stillPale)); await tab.calm(100);
  // "Skip to content" shows only with focus, and often over a header whose text color is meant for a photo
  if (await tab.run(() => { const a = __dc.dialog() ? null : document.querySelector('a[href^="#"]'), hides = e => { const r = e.getBoundingClientRect(); return r.width < 4 || r.height < 4 || r.right <= 0 || r.bottom <= 0 || +getComputedStyle(e).opacity < .1 || /inset|rect/.test(getComputedStyle(e).clipPath + getComputedStyle(e).clip); }; if (!a || !hides(a)) return false; __dc.scrollTo(0); a.focus({ preventScroll: true }); return document.activeElement === a; })) {
    await tab.calm(400); if (await tab.run(paleText, true)) found.push(...await tab.run(() => __dc.pale.map(o => o.line + ', once the Tab key shows it'))); await tab.run(() => document.activeElement?.blur?.());
  }
  return found;
}

async function walkSize(w, h, o) {
  const lines = [`${w}x${h}${o.steps.length ? ', after: ' + o.steps.join(', ') : ''}`]; let looks = 0;
  const say = (title, list, max = 8) => { if (!list.length) return lines.push(`  ok   ${title}`); looks++; lines.push(`  LOOK ${title}`, ...list.slice(0, max).map(l => '         ' + l)); if (list.length > max) lines.push(`         and ${list.length - max} more`); };
  const moving = stillMoving(w, h, o); moving.catch(() => {});             // reduced motion, in a second tab
  const tab = await Tab.open(w, h, o); tab.say = l => lines.push(l); await tab.goto(o.url); await getThere(tab, o);
  if (!o.steps.length) o.measured(w, h, { ...JSON.parse(await tab.run(boxes)), failed: tab.problems.size > 0, barred: [...tab.barred] });
  const errors = [...tab.problems], hidden = await tab.run(lateContent);
  await tab.run(freeze); if (tab.phone) await tab.run(() => __dc.style('*{scrollbar-gutter:auto!important}'));      // no bar on a phone, so no room kept for one

  say('loads without errors', errors); lines.push(...tab.warned()); const gaps = o.steps.length ? [] : await tab.run(missingParts).catch(() => []);
  const widths = [...new Set(w < 768 ? [320, 360, w, 430] : w <= 1024 ? [768, w] : [768, 1024, w])].sort((a, b) => a - b), wide = [];
  if (tab.phone && !await tab.run(() => !!document.querySelector('meta[name=viewport]'))) wide.push('there is no <meta name="viewport">, so phones show the desktop page, shrunk');
  else if (tab.phone && await tab.run(() => document.documentElement.clientWidth) > w + 20) wide.push('<meta name="viewport"> sets a width of its own, so phones show the page shrunk. Write width=device-width');
  else { for (const width of widths) { await tab.resize(width, h, false); const r = await tab.run(sideways, width) || await tab.run(cropped).catch(unlessStuck), old = r && wide.findIndex(l => l.endsWith(`: ${r}`)); if (r) if (old < 0) wide.push(`at ${width}: ${r}`); else wide[old] = wide[old].replace(':', `, ${width}:`); } await tab.resize(w, h); await tab.calm(100); if (tab.phone && !wide.length) wide.push(...await tab.run(stretched, w)); }
  say(`no sideways scroll and no line cut off at ${widths[0]} to ${widths.at(-1)}`, wide);
  if (tab.phone) say('tap targets are 44 px, or at least 24 with space around', await tab.run(smallTargets));
  say('icons and words stay inside their buttons', await tab.run(looseIcons));
  say('nothing important waits for a script or a scroll to appear', hidden);
  say('screen readers and the Tab key find all words and links', [...await tab.run(unsaidNames).catch(unlessStuck) || [], ...await tab.run(switchedOff).catch(unlessStuck) || []]);
  say('a screen reader reads the words apart', await tab.run(gluedWords).catch(unlessStuck) || []);
  say('a screen reader reads the labels of signs and numbers', await tab.run(lostLabels).catch(unlessStuck) || []);
  say('every value in a table is read under its own heading', await tab.run(tableHeads).catch(unlessStuck) || []);
  say('nothing here that Safari shows differently', await tab.run(safariTraps).catch(unlessStuck) || []);
  say('no section lies over the next one', await tab.run(sectionsMeet).catch(unlessStuck) || []);
  const turned = await tab.run(turnedNumbers); if (turned) say('phone numbers read in the right order', turned);
  say('links to a section do not land under a fixed bar', await tab.run(hiddenLandings));
  const pointer = await tab.run(mouseOnly);
  await keyboard(tab, say, lines, o.steps.length);
  say('nothing clickable is mouse-only', pointer);
  say('reduced motion leaves nothing moving', await moving); const { late } = await moving;
  if (late) say('letters that a script fits come out right with reduced motion', [`${late}: a transition of 0.01 ms keeps the old size for one more frame, so the script measures the wrong one. Under prefers-reduced-motion write transition: none, not transition-duration: 0.01ms`]);
  if (!tab.phone || w < 500) {
    const low = tab.phone ? 660 : 640, all = h > low ? await tab.run(mainButton) : null;   // a phone with its browser bars, a small laptop
    if (h > low) { await tab.run(misfits); await tab.resize(w, low); await tab.calm(150); say(`nothing slides over other text on a short screen (${w}x${low})`, (await tab.run(misfits)).filter(l => !/picture/.test(l))); await tab.run(() => { __dc.odd = null; }); await tab.resize(w, h); await tab.calm(100); }
    if (all) { await tab.resize(w, low); const lost = await tab.run(mainButton, all.key, low); say(`the main button stays in the first view on a short screen (${w}x${low})`, lost ? [`${all.label} is ${lost} there`] : []); await tab.resize(w, h); await tab.calm(100); }
  }
  say('contrast: text stands out from a plain ground', await contrast(tab, w, h));
  if (tab.phone) {
    await tab.resize(w, h, false); const before = await tab.run(sideways, w); await tab.run(misfits); await tab.run(enlarge, 2); await tab.after(300);   // false: a phone would zoom out and hide it
    const r = await tab.run(sideways, w), more = r !== before && !(parseInt(r) <= parseInt(before) + 1);      // only what the larger text did
    const big = await tab.run(misfits); say('text at 200% still fits', [...(more ? [r] : []), ...big, ...await tab.run(barsAtEdge)]);
    await tab.run(enlarge, 1.3, true); await tab.after(300); say('big headlines still fit when an app enlarges them too (130%)', (await tab.run(misfits, 31)).filter(l => !big.includes(l)));      // small text was tried harder above
    await tab.run(enlarge, 0); if (!o.steps.length) say('a finger can scroll past everything', await fingerTrap(tab, w, h));
    const strip = o.steps.length ? null : await barGone(tab).catch(unlessStuck); if (strip) say('a pinned screen still fills the window once the browser\'s bar is gone', strip);
  }
  await tab.close(); return { lines, looks, gaps };
}

// ---- checks that run inside the page. Each gives a list of lines, or a text.

function freeze() {
  __dc.style('*,*::before,*::after{scroll-behavior:auto!important;transition:none!important;caret-color:transparent!important}');
  for (const a of __dc.animations()) try { a.effect.getComputedTiming().endTime === Infinity ? a.pause() : a.timeline === document.timeline && a.finish(); } catch {}
  __dc.scrollTo(0); document.activeElement?.blur?.();
}

// After Arabic or Hebrew text, the groups of a phone number can change places on the screen. null: no such text on the page.
function turnedNumbers() {
  const dc = __dc, digit = /[0-9\u0660-\u0669\u06f0-\u06f9+]/, number = /\+?[0-9\u0660-\u0669\u06f0-\u06f9][0-9\u0660-\u0669\u06f0-\u06f9\s\u00a0().\-\u2010\u2011\u2013\/]{6,}[0-9\u0660-\u0669\u06f0-\u06f9]\+?/g, out = new Set();
  if (!/[\u0590-\u06ff]/.test(document.body.innerText) && getComputedStyle(document.body).direction !== 'rtl') return null;
  const nodes = root => { const w = document.createTreeWalker(root, 4), l = []; while (w.nextNode()) if (w.currentNode.parentElement && !w.currentNode.parentElement.closest('svg,script,style,noscript')) l.push(w.currentNode); return l; };
  const check = (marks, text) => {                 // marks: [node, place] of every digit, in the order they are written
    const at = marks.map(([n, i]) => { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); const b = r.getBoundingClientRect(); return { x: b.left, y: b.top, h: b.height, c: n.data[i] }; }).filter(b => b.h);
    const count = at.filter(b => b.c !== '+').length; if (count < 8 || count > 15) return;
    if (at.some((b, i) => i && Math.abs(b.y - at[i - 1].y) < b.h / 2 && b.x < at[i - 1].x - 1)) out.add(`"${dc.plain(text)}" stands on the screen as ${at.slice().sort((a, b) => Math.abs(a.y - b.y) > a.h / 2 ? a.y - b.y : a.x - b.x).map(b => b.c).join('')}, read from the left`);
  };
  const links = dc.all('a[href^="tel:"],a[href*="wa.me/"],a[href*="whatsapp"]').filter(e => dc.shown(e));
  for (const e of links) check(nodes(e).flatMap(n => [...n.data].flatMap((c, i) => digit.test(c) ? [[n, i]] : [])), e.textContent);
  for (const n of nodes(document.body)) {
    if (!n.data.trim() || links.some(l => l.contains(n)) || !n.parentElement.checkVisibility()) continue;
    for (const m of n.data.matchAll(number)) if (/^[+0\u0660\u06f0]/.test(m[0]) && /[^0-9\u0660-\u0669\u06f0-\u06f9]/.test(m[0])) check([...m[0]].flatMap((c, i) => digit.test(c) ? [[n, m.index + i]] : []), m[0]);
  }
  return [...out];
}

// Text that is too pale for its background. Only where the background is one plain color: nobody can compute what a photo or a gradient does to it.
function paleText(focused) {
  const dc = __dc, css = (e, q) => getComputedStyle(e, q), out = new Map(), over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])), light = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  const all = document.head.appendChild(document.createElement('style')); all.textContent = '*,*::before,*::after{pointer-events:auto!important}';      // otherwise layers that let presses through would not be found
  // a layer drawn by ::before or ::after, large enough to lie behind words
  const drawn = (p, e) => ['::before', '::after'].some(q => { const s = css(p, q); return s.content !== 'none' && (/absolute|fixed/.test(s.position) || !p.contains(e)) && (s.backgroundImage !== 'none' || dc.rgb(s.backgroundColor)[3] > .02) && !(parseFloat(s.height) < 6 || parseFloat(s.width) < 6); });
  // words that are just fading in or out, or that light up while someone scrolls, are not judged by the state they happen to be in
  const fading = new Set(document.getAnimations().filter(a => { try { return a.playState !== 'finished' && a.effect.getKeyframes().some(k => ['opacity', 'color', 'backgroundColor', 'webkitTextFillColor'].some(p => p in k)); } catch { return false; } }).map(a => a.effect.target));
  const inMotion = e => { for (let p = e; p; p = dc.up(p)) if (fading.has(p) || (p.style?.opacity && +p.style.opacity > 0 && +p.style.opacity < 1)) return true; return false; };
  for (const e of focused ? [document.activeElement, ...document.activeElement.querySelectorAll('*')] : dc.all('body,body *')) {
    const n = [...e.childNodes].find(n => n.nodeType === 3 && /[\p{L}\p{N}]/u.test(n.data)); if (!n || e.closest('svg,script,style,noscript,option,[aria-hidden=true],[inert],:disabled,[aria-disabled=true]') || dc.closest(e, '[aria-hidden=true],[inert],:disabled,[aria-disabled=true]') || !dc.shown(e) || inMotion(e)) continue;
    const c = css(e), size = parseFloat(c.fontSize), large = size >= 24 || (size >= 18.66 && +c.fontWeight >= 700); if (/text/.test(c.webkitBackgroundClip) || c.textShadow !== 'none' || parseFloat(c.webkitTextStrokeWidth) > 0) continue;
    const r = document.createRange(); r.selectNodeContents(n); const b = [...r.getClientRects()].find(b => b.width > 4 && b.height > 4); if (!b) continue;
    const x = b.left + Math.min(b.width / 2, 40), y = b.top + b.height / 2, stack = e.getRootNode().elementsFromPoint(x, y), from = stack.indexOf(e); if (from < 0) continue;      // something lies over it, or it is out of the picture
    let text = [...dc.rgb(c.webkitTextFillColor || c.color)], back = null, sure = true; const layers = [];
    for (let p = e; p; p = dc.up(p)) { const s = css(p); if (s.mixBlendMode !== 'normal' || s.filter !== 'none') sure = false; text[3] *= +s.opacity; }
    for (const p of stack.slice(from)) { const s = css(p); if (/^(img|video|canvas|svg|picture|iframe|object)$/i.test(p.localName) || p instanceof SVGElement || s.backgroundImage !== 'none' || (s.backdropFilter || 'none') !== 'none' || drawn(p, e)) { sure = false; break; } const f = dc.rgb(s.backgroundColor); if (f[3] > .02) layers.push(f); if (f[3] > .98) { back = f.slice(0, 3); break; } }
    if (!sure) continue; if (!back) { back = css(document.documentElement).colorScheme.includes('dark') && matchMedia('(prefers-color-scheme:dark)').matches ? [18, 18, 18] : [255, 255, 255]; } else layers.pop(); for (const f of layers.reverse()) back = over(f, back);
    const ink = over(text, back), [a, z] = [light(ink), light(back)].sort((a, b) => b - a), ratio = (a + .05) / (z + .05), need = large ? 3 : 4.5; if (ratio >= need - .05 || text[3] < .1) continue;
    const key = hex(ink) + hex(back); if (!out.has(key)) out.set(key, { e, line: `${dc.label(e)}: ${hex(ink)} on ${hex(back)} is ${ratio.toFixed(1)}:1, and text of this size needs ${need}:1`, more: 0 }); else out.get(key).more++;
  }
  all.remove(); dc.pale = [...out.values()]; return dc.pale.length;
}
// The same words again, at the normal height: some light up while someone scrolls, and are fine then.
async function stillPale() {
  const dc = __dc, look = e => { let o = 1; for (let p = e; p; p = dc.up(p)) o *= +getComputedStyle(p).opacity; return getComputedStyle(e).color + o.toFixed(2); }, keep = [];
  for (const o of dc.pale.slice(0, 8)) {
    o.e.scrollIntoView({ block: 'end', behavior: 'instant' }); await new Promise(r => setTimeout(r, 120)); const first = look(o.e), [start,, view] = dc.scrollTo(); let changed = false;
    for (let i = 1; i <= 8 && !changed; i++) { dc.scrollTo(start + view * .3 * i); await new Promise(r => setTimeout(r, 60)); changed = look(o.e) !== first; }
    if (!changed) keep.push(o);
  }
  const l = [...keep, ...dc.pale.slice(8)].map(o => o.line + (o.more ? `, and ${o.more} more like it` : '')); return [...l.slice(0, 5), ...(l.length > 5 ? [`and ${l.length - 5} more pairs of colors that are too close`] : [])];
}

// Content that is see-through after loading. Scroll to it: it either appears then, or never does.
async function lateContent() {
  const dc = __dc, css = e => getComputedStyle(e);
  const opacity = e => { let o = 1; for (let p = e; p; p = dc.up(p)) o *= +css(p).opacity; return o; };
  const byScroll = e => document.getAnimations().some(a => a.timeline && a.timeline !== document.timeline && a.effect?.target && dc.holds(a.effect.target, e));
  // Text laid over something else (captions, tips, slides), closed panels and messages that wait for their moment are hidden on purpose.
  const layered = e => { for (let p = e; p && p !== document.body; p = dc.up(p)) { const s = css(p); if (/absolute|fixed/.test(s.position) || s.pointerEvents === 'none' || p.matches('[aria-hidden=true],[inert],dialog,[popover],[role=status],[role=alert],[role=tooltip],[aria-live]') || (/hidden|clip/.test(s.overflow) && (p.clientHeight < 3 || p.clientWidth < 3))) return true; } return false; };
  // One of several things in the same place, such as the pictures behind tabs: another one shows.
  const swapped = e => { for (let p = e; p && p !== document.body; p = dc.up(p)) { const b = p.getBoundingClientRect(); if ([...(p.parentElement?.children || [])].some(o => { if (o === p || +css(o).opacity < .1) return false; const c = o.getBoundingClientRect(); return Math.max(0, Math.min(b.right, c.right) - Math.max(b.left, c.left)) * Math.max(0, Math.min(b.bottom, c.bottom) - Math.max(b.top, c.top)) > b.width * b.height * .7; })) return true; } return false; };
  const list = dc.all('h1,h2,h3,p,li,button,a[href],img').filter(e => e.checkVisibility({ visibilityProperty: true }) && e.offsetWidth > 2 && e.offsetHeight > 2 && opacity(e) < .1 && !layered(e) && !byScroll(e) && !swapped(e)), late = [];
  let never = [];
  const block = e => { let b = e; for (let p = e; p; p = dc.up(p)) if (+css(p).opacity < .1) b = p; return b; }, blocks = new Map(list.map(e => [e, block(e)]));
  for (const e of list.slice(0, 40)) {
    if (opacity(e) < .1) { e.scrollIntoView({ block: 'center', behavior: 'instant' }); for (let i = 0; i < (never.length ? 8 : 25) && opacity(e) < .1; i++) await new Promise(r => setTimeout(r, 50)); }
    (opacity(e) < .1 ? never : late).push(e);
  }
  // A scene may show it at another point of the way than where it stands: go the whole way once.
  if (never.length) { const [back, height, view] = dc.scrollTo(); for (let y = 0, i = 0; y < height && i < 60; y += Math.max(view * .3, height / 60), i++) { dc.scrollTo(y); await new Promise(r => setTimeout(r, 90)); const now = never.filter(e => opacity(e) >= .1); if (now.length) { late.push(...now); never = never.filter(e => !now.includes(e)); if (!never.length) break; } } dc.scrollTo(back); }
  const outer = l => l.filter((e, i) => l.findIndex(o => blocks.get(o) === blocks.get(e)) === i).map(dc.label);
  return [...outer(never).map(l => `${l} stays invisible, even after scrolling to it`), ...outer(late).map(l => `${l} is invisible until someone scrolls to it`)];
}

// visibility: hidden or inert while the visitor is elsewhere on the page: nothing to see either way, but a screen reader skips it and Tab passes it by.
async function switchedOff() {
  const dc = __dc, css = e => getComputedStyle(e), wait = ms => new Promise(r => setTimeout(r, ms)), words = e => (e.textContent || '').trim().replace(/\s+/g, ' ');
  const aside = '[aria-hidden=true],[hidden],dialog,[popover],details:not([open]),[role=tabpanel],[role=menu],[role=listbox],[role=tooltip],[role=status],[role=alert],[role=dialog],[aria-live],template,noscript';
  const list = dc.all('h1,h2,h3,h4,p,li,button,a[href]').filter(e => words(e) && !dc.closest(e, aside)), heard = e => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (w.currentNode.data.trim() && (css(w.currentNode.parentElement).visibility !== 'hidden' || w.currentNode.parentElement.closest('[aria-label]'))) return true; return false; },
    off = e => !heard(e) || !!dc.closest(e, '[inert]'), there = e => css(e).display !== 'none' && e.getClientRects().length > 0;
  const on = new Set(), gone = new Set(), look = () => { for (const e of list) if (there(e)) (off(e) ? gone : on).add(e); };
  const [back, height, view] = dc.scrollTo(); if (height < view * 1.3) return [];
  look(); dc.scrollTo('end'); await wait(350); look(); if (!gone.size) { dc.scrollTo(back); return []; }
  for (let y = 0, i = 0; y < height && i < 60; y += Math.max(view * .45, height / 60), i++) { dc.scrollTo(y); await wait(110); look(); }
  dc.scrollTo(back); await wait(200);
  const always = list.filter(e => on.has(e) && !gone.has(e)), twin = e => always.some(o => e.href ? o.href === e.href : words(o) === words(e));      // a bar that repeats a button of the page may step aside
  const bar = e => { const p = dc.pinned(e); return !!p && p.offsetHeight < innerHeight * .4; };      // it steps aside for the page, and is there again later
  const lost = list.filter(e => on.has(e) && gone.has(e) && !twin(e) && !bar(e)), inner = lost.filter(e => !lost.some(o => o !== e && dc.holds(e, o)));
  if (!inner.length) return [];
  return [...inner.slice(0, 6).map(e => `${e.localName} "${words(e).slice(0, 40)}" is switched off (${dc.closest(e, '[inert]') ? 'inert' : 'visibility: hidden'}) while the visitor is elsewhere on the page`), ...(inner.length > 6 ? [`and ${inner.length - 6} more`] : []), 'fade such words with opacity alone, and when a link in them gets the focus, scroll to where it shows'];
}

// A text animation hides its pieces (aria-hidden) and keeps the sentence in an aria-label. On a p, li, label, td or article NVDA ignores that name and says "blank".
function unsaidNames() {
  const dc = __dc, said = e => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (w.currentNode.data.trim() && !w.currentNode.parentElement.closest('[aria-hidden=true]')) return true; return !!e.querySelector('[aria-label]:not([aria-hidden=true]), img[alt]:not([alt=""])'); };
  const l = dc.all('p[aria-label],li[aria-label],label[aria-label],td[aria-label],article[aria-label]').filter(e => !e.hasAttribute('role') && e.getClientRects().length && e.textContent.trim() && !dc.closest(e, '[aria-hidden=true]') && !said(e));
  return l.length ? [...l.slice(0, 6).map(e => `${e.localName} "${e.getAttribute('aria-label').trim().replace(/\s+/g, ' ').slice(0, 44)}" is read as "blank": screen readers ignore an aria-label on a ${e.localName}`), ...(l.length > 6 ? [`and ${l.length - 6} more`] : []), 'put the sentence into the element once more as visually hidden text, and leave the aria-label out'] : [];
}

// Two <span>s that stand apart only through CSS (stacked as blocks, or side by side in a flex or grid row) are one word to a screen reader.
// Measured with NVDA: "shut" over "and" is read as "shutand", and a visually hidden span sticks to its neighbour too. div, p, b, em, small and <br> keep their words apart.
function gluedWords() {
  const dc = __dc, css = (e, p) => getComputedStyle(e, p), found = new Map(); let heads = false, plain = false; const SKIP = 'script,style,noscript,template,svg,textarea,select,[aria-hidden=true],[role=img],[hidden],[inert]';
  const named = e => { const n = dc.closest(e, 'h1,h2,h3,h4,h5,h6,a,button,[role]'); return n && (n.hasAttribute('aria-label') || n.hasAttribute('aria-labelledby') || n.hasAttribute('aria-pressed') || n.getAttribute('role') === 'tab'); };      // these are read from their name, and a name keeps the words apart
  const tongue = e => { const n = dc.closest(e, '[lang]'); return n ? n.lang : ''; }, out = e => /absolute|fixed/.test(css(e).position);
  // a div or p that holds only blocks (or is a flex or grid box) is left out of what a screen reader gets, so its words meet the words outside it
  const holdsBlocks = e => /^(div|p)$/.test(e.localName) && !e.matches('[id],[role],[title],[tabindex],[contenteditable]') && ![...e.attributes].some(a => a.name.startsWith('aria-')) && !/auto|scroll/.test(css(e).overflow)
    && (/flex|grid/.test(css(e).display) || [...e.children].some(c => { const s = css(c); return !/^(inline|contents|none)/.test(s.display) && !/absolute|fixed/.test(s.position) && s.float === 'none'; }));
  const spans = (e, top, any) => { const l = []; for (; e && e !== top; e = e.parentElement) { if (!any && e.localName !== 'span' && !holdsBlocks(e)) return null; l.push(e); } return l; };      // the boxes between a word and what both words share, if none of them keeps the words apart
  const wide = (n, i) => { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); return [...r.getClientRects()].some(b => b.width > .5); };
  const letter = (n, i) => { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); return r.getClientRects()[0]; };
  for (const root of dc.roots()) {
    let last = null, space = false; const w = document.createTreeWalker(root === document ? document.body : root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, n => { if (n.nodeType !== 1 || !n.matches(SKIP)) return NodeFilter.FILTER_ACCEPT; if (n.matches('select,textarea,[role=img]:not([aria-hidden=true])')) last = null; return NodeFilter.FILTER_REJECT; });
    while (w.nextNode()) {
      const n = w.currentNode; if (n.nodeType === 1) { if (/^(br|img|input|hr|video|iframe|wbr)$/.test(n.localName)) last = null; continue; }
      const s = n.data; if (!s.trim()) { if (last && s && wide(n, 0)) space = true; continue; }
      const e = n.parentElement, first = s.search(/\S/), end = s.trimEnd().length - 1; if (!e || !e.getClientRects().length || css(e).visibility === 'hidden') { last = null; continue; }
      if (last && !space && !(first && wide(n, first - 1)) && !(last.n.data.length > last.end + 1 && wide(last.n, last.end + 1))) {
        const a = last.n.data.slice(0, last.end + 1), b = s.slice(first); let top = e; while (top && !top.contains(last.n)) top = top.parentElement;
        const head = top && dc.closest(top, 'th,[role=columnheader],[role=rowheader]'), from = top && spans(last.n.parentElement, top, head), to = top && spans(e, top, head);      // a table heading is repeated before its cells as one string, whatever its tags are
        if (from && to && (/[\p{L}\p{M}]$/u.test(a) && /^\p{L}/u.test(b) || /\p{N}$/u.test(a) && /^(\p{N}|\p{L}{3})/u.test(b)) && [...from, ...to].some(x => !/^(inline|contents)/.test(css(x).display)) && !named(e) && tongue(e) === tongue(last.n.parentElement)
          && ![...from.map(x => css(x, '::after')), ...to.map(x => css(x, '::before'))].some(c => /^"[^"]+"/.test(c.content))) {
          const x = letter(last.n, last.end), y = letter(n, first), size = parseFloat(css(e).fontSize), row = x && y && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > size * .3;
          if (x && y && !(row && !from.some(out) && !to.some(out) && Math.max(y.left - x.right, x.left - y.right) < size * .12)) { const h = dc.closest(top, 'h1,h2,h3,h4,h5,h6,a,button,li,p,label,figcaption,td,th,dt,dd') || top; if (head) heads = true; else plain = true; if (!found.has(h)) found.set(h, `${h.localName} "${h.innerText.trim().replace(/\s+/g, ' ').slice(0, 44)}" is read as "${a.match(/[\p{L}\p{M}\p{N}’']+$/u)[0].slice(-18)}${b.match(/^[\p{L}\p{M}\p{N}’']+/u)[0].slice(0, 18)}"`); }
        }
      }
      last = { n, end }; space = false;
    }
  }
  // a name written by a script from textContent has the same fault: "public roomhas"
  const list = s => s.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim().split(' ');
  for (const e of dc.all('[aria-label]')) { const w = list(e.innerText || ''), said = list(e.getAttribute('aria-label')), i = w.findIndex((x, i) => x.length > 1 && w[i + 1]?.length > 1 && said.includes(x + w[i + 1]) && !w.includes(x + w[i + 1])); if (i >= 0 && !found.has(e)) found.set(e, `${e.localName} "${e.innerText.trim().replace(/\s+/g, ' ').slice(0, 44)}" is read as "${w[i] + w[i + 1]}", as its aria-label has no space there`); }
  const l = [...found.values()]; return l.length ? [...l.slice(0, 6), ...(l.length > 6 ? [`and ${l.length - 6} more`] : []), ...(!plain && !heads ? ['write the name with a space, or take it from innerText instead of textContent'] : []), ...(plain ? ['they are spans, set apart by CSS alone. Give the second one ::before { content: " " }, or { content: "\\a0"; position: absolute } when it is a flex or grid box itself. Nobody sees it'] : []), ...(heads ? ['a table heading is repeated before its cells as one string, whatever its tags are: give the first part ::after { content: " " }'] : [])] : [];
}

// A sign or number with an aria-label on a plain element: NVDA says the "–" and leaves out "Not included". An empty or drawn one gets its label read (tried with NVDA on 45 cases).
function lostLabels() {
  const dc = __dc, out = [], two = [], letters = s => /\p{L}/u.test(s), flat = s => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
  for (const e of dc.all('[aria-label]')) {
    const name = e.getAttribute('aria-label').trim(); if (!/^(span|div|p|i|b|em|strong|small|s|u|li|td|article|pre|code)$/.test(e.localName) || !letters(name) || e.matches('[role],[tabindex],[contenteditable],[title]') || !dc.shown(e)) continue;
    let text = ''; const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (!w.currentNode.parentElement.closest('[aria-hidden=true],script,style,svg')) text += w.currentNode.data; text = text.trim().replace(/\s+/g, ' ');
    if (letters(text) && /^(span|div|p|pre|code)$/.test(e.localName) && flat(text) !== flat(name) && !dc.closest(e, 'a,button,summary,option,[role=button],[role=link],[role=tab],[role=img],[aria-hidden=true],[inert]')) { two.push(`${e.localName} labeled "${name.slice(0, 50)}" around "${text.slice(0, 40)}"`); continue; }
    if (!text || letters(text) || text.length > 24 || dc.closest(e, 'a,button,summary,option,[role=button],[role=link],[role=tab],[role=img],[aria-hidden=true],[inert]') || e.querySelector('button,input,select,textarea,video,audio,iframe,img[alt]:not([alt=""]),[role],[aria-label],[tabindex]')) continue;
    out.push(`${e.localName} "${text}" is meant to be read as "${name.slice(0, 50)}"`);
  }
  const few = l => [...l.slice(0, 4), ...(l.length > 4 ? [`and ${l.length - 4} more`] : [])];
  return [...(out.length ? [...few(out), 'a screen reader says the sign and leaves the label out. Give the element role="img", or hide the sign with aria-hidden and put the words beside it as visually hidden text'] : []),
    ...(two.length ? [...few(two), 'without a role NVDA leaves the label out, and TalkBack may say only the label and leave the text out. role="group": both say both. role="img", for a drawn window: both say only the label'] : [])];
}

// A cell that is switched off (display: none) is gone for a screen reader, and the cells after it move up one column. When that happens to the heading row alone,
// as with the empty corner on a phone, NVDA and TalkBack both read "22 m²" under the heading of the next column.
function tableHeads() {
  const dc = __dc, out = [], text = e => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), l = []; while (w.nextNode()) l.push(w.currentNode.data); return l.join(' ').replace(/\s+/g, ' ').trim(); }, short = e => text(e).slice(0, 40), letters = s => /\p{L}/u.test(s);
  const gone = e => { for (let p = e; p && p !== document.body; p = dc.up(p)) if (getComputedStyle(p).display === 'none' || p.getAttribute('aria-hidden') === 'true') return true; return getComputedStyle(e).visibility !== 'visible'; };
  for (const t of dc.all('table,[role=table],[role=grid],[role=treegrid]')) {
    if (t.matches('[role=presentation],[role=none]') || gone(t)) continue; const rows = [...t.querySelectorAll('tr,[role=row]')].filter(r => dc.closest(r, 'table,[role=table],[role=grid],[role=treegrid]') === t);
    const cells = rows.map(r => [...r.children].filter(c => c.matches('td,th,[role=cell],[role=gridcell],[role=columnheader],[role=rowheader]'))), off = new Set(cells.flat().filter(gone));
    const groups = cells.flatMap((row, i) => row.length === 1 && i && i < rows.length - 1 && row[0].matches('th:not([scope=row],[scope=rowgroup],[role])') && row[0].colSpan > 1 && !dc.closest(rows[i], 'thead') && !off.has(row[0]) && text(row[0]) ? row : []);
    if (groups.length) out.push(`${groups.slice(0, 3).map(c => `"${short(c)}"`).join(', ')} ${groups.length > 1 ? 'are group names' : 'is a group name'} inside a table, and a screen reader says ${groups.length > 1 ? 'all of them' : 'it'} before every single value. Give the cell scope="rowgroup"`);
    if (!off.size) continue;
    const place = keep => { const taken = rows.map(() => []), at = new Map(); cells.forEach((row, i) => { let x = 0; for (const c of row) if (keep(c)) { while (taken[i][x]) x++; const wide = c.colSpan || +c.getAttribute('aria-colspan') || 1, high = c.rowSpan || +c.getAttribute('aria-rowspan') || 1; for (let a = 0; a < high && i + a < rows.length; a++) for (let b = 0; b < wide; b++) taken[i + a][x + b] = true; at.set(c, [x, x + wide]); x += wide; } }); return at; };
    const meant = place(() => true), heard = place(c => !off.has(c)), heads = cells.flatMap((row, i) => { const h = row.filter(c => c.matches('[role=columnheader],th:not([scope=row],[scope=rowgroup],[role=rowheader])')); return h.length > 1 || dc.closest(rows[i], 'thead') ? h.map(c => [c, i]) : []; });
    const under = (at, c, i) => heads.filter(([h, row]) => row < i && at.has(h) && at.get(h)[0] <= at.get(c)[0] && at.get(c)[0] < at.get(h)[1]).map(([h]) => h).at(-1), wrong = [];
    cells.forEach((row, i) => { for (const c of row) { if (off.has(c) || c.matches('th,[role=columnheader],[role=rowheader],[headers]') || !text(c)) continue; const own = under(meant, c, i), said = under(heard, c, i); if (own && !off.has(own) && said !== own) wrong.push(`"${short(c)}" is read under ${said ? `"${short(said)}"` : 'no heading'} instead of "${short(own)}"`); } });
    if (wrong.length) out.push(...wrong.slice(0, 2), ...(wrong.length > 2 ? [`and ${wrong.length - 2} more in this table`] : []), 'a cell is switched off (display: none) in one row and not in the others, so a screen reader moves the rest of that row up one column. Hide the cell from sight only: position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%)');
  }
  // Column headings above a list, hidden from screen readers: the values stay, and nobody says whose they are.
  let said; for (const e of dc.all('[aria-hidden=true]')) {
    const list = e.nextElementSibling, names = [...e.children].filter(c => letters(text(c)) && dc.shown(c)), row = list?.matches('ul,ol,table,tbody,[role=list],[role=table],[role=rowgroup]') && list.firstElementChild; if (!row || names.length < 2 || names.length !== e.children.length || row.children.length < names.length || dc.up(e)?.closest('[aria-hidden=true],[role=img]')) continue;
    said ??= dc.all('body *').filter(x => [...x.childNodes].some(n => n.nodeType === 3 && letters(n.data)) && !x.closest('[aria-hidden=true],script,style')).map(text).concat(dc.all('[aria-label]').map(x => x.getAttribute('aria-label'))).join(' ').toLowerCase();
    if (names.every(n => !said.includes(text(n).toLowerCase()))) out.push(`${names.slice(0, 3).map(n => `"${short(n)}"`).join(' and ')} stand above the columns of a list, but aria-hidden keeps them from screen readers, so nobody hears whose value is which. Make it a table with column headings`);
  }
  return out;
}

// Larger text, as in phone settings: small text grows fully, a headline that is already big stays as it is.
function enlarge(f, all_) {      // all_: big headlines too, as Android does with pages shown inside an app
  // A page that fits its lines to their room does it again. Not while a menu or a dialog is open: many close at that, and it is what should be looked at.
  const again = () => { if (!__dc.dialog() && !document.querySelector('[aria-expanded=true],:popover-open')) dispatchEvent(new Event('resize')); }, grew = __dc.grown?.size;
  for (const [e, was] of __dc.grown || []) for (const [k, [v, p]] of Object.entries(was)) v ? e.style.setProperty(k, v, p) : e.style.removeProperty(k);      // a second time starts from the real sizes, also for what appeared since
  const keep = (e, k) => [e.style.getPropertyValue(k), e.style.getPropertyPriority(k)]; const root = document.documentElement.style; if (root.getPropertyValue('--text-zoom')) root.setProperty('--text-zoom', all_ ? f : 1);      // a page that measures the phone's letters itself
  if (!f) { __dc.grown = null; if (grew) again(); return; } __dc.grown = new Map();
  const drawn = e => e instanceof SVGElement;                              // phones leave the lettering inside a drawing as it is
  const all = __dc.all('body,body *').filter(e => e.style && !(drawn(e) && e.ownerSVGElement)).map(e => { __dc.grown.set(e, { 'font-size': keep(e, 'font-size'), 'line-height': keep(e, 'line-height') }); const size = parseFloat(getComputedStyle(e).fontSize), line = e.computedStyleMap().get('line-height'); return [e, size, line?.unit === 'px' ? line.value : 0]; });
  for (const [e, size, line] of all) { const now = drawn(e) || all_ && /\.\d+px$/.test(__dc.grown.get(e)['font-size'][0]) ? size : all_ || size <= 24 ? size * f : Math.max(size, 24 * f); e.style.setProperty('font-size', now + 'px', 'important'); if (line) e.style.setProperty('line-height', line * now / size + 'px', 'important'); }      // phones enlarge a line height in px too. A size like 61.27px was measured by a script, and it would measure again
  again();
}

// Words of one section that stand on the words of the next. It happens when a section has a height of its own (100svh, max-height) and holds more than that.
function sectionsMeet() {
  const dc = __dc, css = e => getComputedStyle(e), top = document.querySelector('main') || document.body, out = [];
  const parts = [...top.children].flatMap(e => css(e).display === 'contents' ? [...e.children] : [e]).filter(e => dc.shown(e) && /static|relative/.test(css(e).position) && e.getBoundingClientRect().height > 40);
  const words = (part, near) => dc.all('*', part).filter(e => { const b = e.getBoundingClientRect(); return near(b) && b.height && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && !e.closest('svg,script,style,noscript,option') && dc.shown(e) && !dc.pinned(e); }).flatMap(e => {
    const size = parseFloat(css(e).fontSize), own = [...e.childNodes].filter(n => n.nodeType === 3 && n.data.trim()); let low = Infinity; for (let p = e; p && p !== part; p = dc.up(p)) if (css(p).overflowY !== 'visible') low = Math.min(low, p.getBoundingClientRect().bottom);
    return own.flatMap(n => { const r = document.createRange(); r.selectNodeContents(n); return [...r.getClientRects()]; }).map(b => ({ e, left: b.left, right: b.right, top: (b.top + b.bottom) / 2 - size * .35, bottom: (b.top + b.bottom) / 2 + size * .35 })).filter(l => l.bottom < low); });
  for (let i = 0; i + 1 < parts.length; i++) {
    const a = parts[i], b = parts[i + 1], edge = a.getBoundingClientRect().bottom; if (css(a).overflowY !== 'visible') continue; const over = words(a, r => r.bottom > edge + 6).filter(l => l.bottom > edge + 6); if (!over.length) continue; const low = Math.max(...over.map(l => l.bottom));
    const hit = words(b, r => r.top < low).flatMap(m => { const l = over.find(l => Math.min(l.right, m.right) - Math.max(l.left, m.left) > 4 && Math.min(l.bottom, m.bottom) - Math.max(l.top, m.top) > 4); if (!l) return []; for (let p = m.e; p && p !== top; p = dc.up(p)) if (dc.rgb(css(p).backgroundColor)[3] > .9) return []; return [[m.e, l.e]]; })[0];
    if (hit) out.push(`${dc.label(hit[1])} lies over ${dc.label(hit[0])}: the section above holds ${Math.round(low - edge)} px more than its height. Use min-height, not height or max-height`);
  }
  return out;
}

// Text that is lost: cut off by a box, running out of its colored box, or lying over other text or a picture. What was so on the first call is
// part of the design. The second call gives only what is new.
function misfits(least = 0) {      // least: only what concerns letters of this size or more
  const dc = __dc, css = e => getComputedStyle(e), first = !dc.odd, odd = dc.odd ||= new Set(), out = new Map(), texts = [], root = document.documentElement;
  const box = e => { const b = e.getBoundingClientRect(); return { left: b.left + scrollX, right: b.right + scrollX, top: b.top + scrollY, bottom: b.bottom + scrollY }; };
  const note = (e, line, ...who) => { if (first) odd.add(e); else if (!who.some(x => parseFloat(css(x).fontSize) >= least)) return; else if (!odd.has(e) && !out.has(e)) out.set(e, line); };
  const locked = /hidden|clip/.test(css(root).overflowY === 'visible' ? css(document.body).overflowY : css(root).overflowY);
  const core = (l, size) => { const mid = (l.top + l.bottom) / 2 + scrollY; return { left: l.left + scrollX, right: l.right + scrollX, top: mid - size * .4, bottom: mid + size * .4 }; };      // the height of the letters, whatever the font adds around them
  if (first) dc.was = new Map(dc.all('body *').map(e => [e, box(e)]));
  for (const e of dc.all('body,body *')) {
    const own = [...e.childNodes].filter(n => n.nodeType === 3 && n.data.trim()); if (!own.length || e.closest('svg,script,style,noscript,[aria-hidden=true],option') || !dc.shown(e)) continue;
    const lines = own.flatMap(n => { const r = document.createRange(); r.selectNodeContents(n); return [...r.getClientRects()]; }).filter(b => b.width > 1 && b.height > 4).map(b => core(b, parseFloat(css(e).fontSize))); if (!lines.length) continue;
    const t = { e, left: Math.min(...lines.map(l => l.left)), right: Math.max(...lines.map(l => l.right)), top: Math.min(...lines.map(l => l.top)), bottom: Math.max(...lines.map(l => l.bottom)) };
    let painted = false, x = true, y = true, free = false, held = false, solid = false; const part = { left: -Infinity, right: Infinity, top: -Infinity, bottom: Infinity };      // x, y: still to be checked in that direction
    for (let p = e; p && p !== document.body && p !== root; p = dc.up(p)) {
      const c = css(p), b = box(p), inline = c.display === 'inline'; if (/auto|scroll/.test(c.overflowY)) y = false; if (/auto|scroll/.test(c.overflowX)) x = false; if (/auto|scroll/.test(c.overflow)) held = true;
      if (!inline && /hidden|clip/.test(c.overflowY)) { part.top = Math.max(part.top, b.top); part.bottom = Math.min(part.bottom, b.bottom); } if (!inline && /hidden|clip/.test(c.overflowX)) { part.left = Math.max(part.left, b.left); part.right = Math.min(part.right, b.right); }
      if (c.webkitLineClamp !== 'none') y = false; if (c.textOverflow === 'ellipsis' || c.transform !== 'none') x = false;
      if (!inline && ((y && /hidden|clip/.test(c.overflowY) && b.bottom - b.top > 12 && (t.bottom > b.bottom + 6 || t.top < b.top - 6)) || (x && /hidden|clip/.test(c.overflowX) && b.right - b.left > 12 && (t.right > b.right + 4 || t.left < b.left - 4)))) { note(p, `${dc.label(p)} is cut off inside its box`, e); painted = true; }
      if (!painted && !inline && !free && (dc.rgb(c.backgroundColor)[3] > .1 || c.backgroundImage !== 'none' || (parseFloat(c.borderTopWidth) > 0 && parseFloat(c.borderBottomWidth) > 0))) { painted = true; if (x && y && (t.bottom > b.bottom + 4 || t.top < b.top - 4 || t.right > b.right + 4 || t.left < b.left - 4)) note(p, `${dc.label(e)} runs out of its box ${dc.where(p)}`, e); }
      if (dc.rgb(c.backgroundColor)[3] > .9) solid = true; if (/absolute|fixed/.test(c.position)) free = true;
    }
    if (locked && !held && y && t.bottom > innerHeight + 6) note(e, `${dc.label(e)} is below the edge of a page that cannot scroll`, e);
    t.seen = lines.filter(l => l.bottom <= part.bottom && l.top >= part.top).map(l => ({ ...l, left: Math.max(l.left, part.left), right: Math.min(l.right, part.right) })); t.bar = dc.pinned(e); t.solid = solid; if (!held) texts.push(t);
  }
  // Words torn apart in the middle. Only possible where the CSS allows it.
  for (const { e } of texts) {
    const c = css(e); if (c.hyphens === 'auto' || !(/anywhere|break-word/.test(c.overflowWrap) || /break-all|break-word/.test(c.wordBreak))) continue;
    for (const n of e.childNodes) if (n.nodeType === 3) for (const m of n.data.matchAll(/(?<![\p{L}\p{M}\p{N}@.\/_\-\u00ad])[\p{Script=Latin}\p{Script=Arabic}\p{M}]{4,}(?![\p{L}\p{N}@\/_\-\u00ad]|\.\p{L})/gu)) {
      const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const at = [...r.getClientRects()].filter(b => b.width > 1).map(b => b.top + b.height / 2);
      if (at.length > 1 && Math.max(...at) - Math.min(...at) > parseFloat(c.fontSize) * .7) { note(e, `the word "${m[0].slice(0, 24)}" is torn apart between two lines ${dc.where(e)}`, e); break; }
    }
  }
  // Two texts in one place.
  texts.sort((a, b) => a.top - b.top); const meet = (a, b, by) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > by && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > by;
  if (!first) for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length && texts[j].top < texts[i].bottom; j++) {
    const [a, b] = [texts[i], texts[j]]; if (a.bar !== b.bar || !meet(a, b, 4) || dc.holds(a.e, b.e) || dc.holds(b.e, a.e) || (dc.up(a.e) === dc.up(b.e) && a.e.textContent.trim().length === 1 && b.e.textContent.trim().length === 1) || !a.seen.some(l => b.seen.some(m => meet(l, m, 3)))) continue;
    let one = a.e, two = b.e; while (dc.up(one) && !dc.holds(dc.up(one), b.e)) one = dc.up(one); while (dc.up(two) && !dc.holds(dc.up(two), a.e)) two = dc.up(two);
    const A = dc.was.get(one), B = dc.was.get(two); if (A && B && !meet(A, B, 8)) note(b.e, `${dc.label(b.e)} lies over ${dc.label(a.e)}`, a.e, b.e);      // layers that overlapped before are meant to
  }
  // Text and picture in one place. A label on a picture that takes more lines covers more of it, and only a look tells what.
  const pics = dc.all('img,canvas,video,svg').filter(p => !p.parentElement?.closest('svg,button,a') && dc.shown(p) && !dc.pinned(p)).map(p => ({ p, ...box(p) })).filter(b => Math.min(b.right - b.left, b.bottom - b.top) >= 40), rows = new Map(), told = new Set();
  for (const t of texts) if (!t.solid && !t.bar) for (const b of pics) {
    const n = new Set(t.seen.filter(l => meet(l, b, 4)).map(l => Math.round(l.top / 6))).size; if (n) rows.set(t.e, Math.max(n, rows.get(t.e) || 0));
    if (first || !n || told.has(t.e)) continue; const was = dc.rows.get(t.e) || 0;
    if (!was && dc.was.has(t.e)) { told.add(t.e); note(t.e, `${dc.label(t.e)} now runs over a picture`, t.e); }
    else if (was && was < 4 && n > was) { told.add(t.e); note(t.e, `${dc.label(t.e)} lies on a picture and now takes ${n} lines instead of ${was}: see what it covers`, t.e); }
  }
  if (first) dc.rows = rows;
  return [...new Set(out.values())].slice(0, 6);
}

// Bars that stay on the screen, some of which only come after a scroll: what they say must not run off the edge, and they must leave room to read.
async function barsAtEdge() {
  const dc = __dc, css = e => getComputedStyle(e), W = document.documentElement.clientWidth, out = new Map(), [, full, view] = dc.scrollTo(0);
  const held = e => { for (let p = dc.up(e); p && p !== document.body; p = dc.up(p)) if (css(p).overflowX !== 'visible') return true; return false; };
  const bars = dc.all('body *').filter(e => /fixed|sticky/.test(css(e).position)), stops = !bars.length ? 0 : Math.min(9, Math.ceil(full / view));
  for (let i = 0; i < stops; i++) {
    dc.scrollTo((full - view) * i / Math.max(1, stops - 1)); await dc.calm(60); await new Promise(r => setTimeout(r, 60));
    for (const bar of bars) {
      const b = bar.getBoundingClientRect(), part = b.height / innerHeight; if (part > .2 && part < .6 && b.width > W * .6 && (Math.abs(b.top) < 3 || Math.abs(b.bottom - innerHeight) < 3) && !out.has(bar) && dc.shown(bar) && bar.querySelector('a[href],button')) out.set(bar, `the bar with ${dc.label(bar.querySelector('a[href],button'))} takes ${Math.round(part * 100)}% of the screen`);
    }
    for (const bar of bars) for (const e of [bar, ...dc.all('*', bar)]) {
      const button = e.matches(dc.NATIVE); if (out.has(e) || !(button || [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())) || !dc.shown(e) || held(e)) continue;
      const b = button ? e.getBoundingClientRect() : dc.reach(e); if (Math.min(e.offsetWidth ?? 9, e.offsetHeight ?? 9) < 3) continue;      // a drawer that waits outside the screen is not cut off, nor is a label that only listeners get
      if ((b.left < W - 8 && b.right > W + 4) || (b.right > 8 && b.left < -4)) out.set(e, `${dc.label(e)} runs off the edge`);
    }
  }
  dc.scrollTo(0); return [...new Set(out.values())].slice(0, 4);
}

// The first button-like control of the opening, outside header and menu. With a key: where one like it went, or '' while it is in view.
function mainButton(key, height) {
  const dc = __dc, css = e => getComputedStyle(e), wordsOf = e => dc.plain(e.innerText || e.value || '').toLowerCase(), keyOf = e => wordsOf(e) + '|' + (e.getAttribute('href') || '');
  return new Promise(async done => {
    for (let i = 0; height && i < 50 && innerHeight !== height; i++) await new Promise(r => setTimeout(r, 10)); await dc.calm(100);
    dc.scrollTo(0); await dc.calm(300); const low = Math.min(innerHeight, visualViewport.height) + 2, all = dc.all('a[href],button,input[type=submit]').filter(e => dc.shown(e));
    const filled = e => { const s = css(e); return s.backgroundImage !== 'none' || dc.rgb(s.backgroundColor)[3] > .05; }, box = e => e.getBoundingClientRect();
    const inView = e => { const b = box(e); return b.height > 0 && b.top >= 0 && b.bottom <= low; }, lid = e => { const b = box(e), h = dc.hit(b.x + b.width / 2, b.y + b.height / 2), bar = h && !dc.same(e, h) && dc.pinned(h); return bar && !dc.holds(bar, e) ? bar : null; };
    // The same action may come back in another place, such as "Add to cart" in a bar at the bottom.
    const [was] = (key || '').split('|'), alike = e => { const [a, b] = [was, wordsOf(e)].map(s => s.split(/[\s,]+/)); return b[0] && filled(e) && (a.every(w => b.includes(w)) || b.every(w => a.includes(w))); };
    if (key) { const same = all.filter(e => (keyOf(e) === key || alike(e)) && inView(e)); return done(!same.length ? 'below the edge' : same.every(lid) ? `under ${dc.where(lid(same[0]))}` : ''); }
    // A button that every card of a list repeats is not the main one. Neither is a choice. One in a bar that stays counts only when there is no other.
    const repeated = e => { const twins = all.filter(o => wordsOf(o) === wordsOf(e)); for (let p = e; twins.length > 2 && dc.up(p) && p !== document.body; p = dc.up(p)) if (new Set(twins.map(t => { while (t && dc.up(t) !== dc.up(p)) t = dc.up(t); return t; }).filter(t => t?.localName === p.localName && t.className === p.className)).size > 2) return true; return false; };
    const fit = all.filter(e => inView(e) && !lid(e) && filled(e) && e.offsetHeight >= 34 && e.offsetWidth >= 80 && wordsOf(e).length > 1 && !e.matches('[aria-pressed],[aria-checked],[aria-selected],[aria-expanded]') && !dc.closest(e, 'nav,[role=navigation],[role=radiogroup],[role=tablist]') && !dc.closest(e, 'header,[role=banner]')?.matches(':not(:has(h1))') && !repeated(e)), e = fit.find(e => !dc.pinned(e)) || fit[0];
    done(e ? { key: keyOf(e), label: dc.label(e) } : null);
  });
}

// Nothing scrolls, and still the phone lays the page out wider and taller than its screen: something wide is cut off on html or body only.
function stretched(width) {
  if (innerWidth <= width + 1) return [];
  const dc = __dc, cut = e => { for (let p = dc.up(e); p && p !== document.body && p !== document.documentElement; p = dc.up(p)) if (getComputedStyle(p).overflowX !== 'visible') return true; return false; };
  const wide = dc.all('body *').filter(e => { const b = e.getBoundingClientRect(); return b.width > 1 && b.right > width + 1 && dc.shown(e) && !cut(e); }), e = wide.find(e => !wide.some(o => o !== e && e.contains(o))) || wide[0];
  return [`the phone lays this page out ${innerWidth} px wide and ${innerHeight} px tall, so bars fixed to an edge stand outside the screen. ${e ? dc.label(e) + ' is too wide' : 'Something is too wide'}, and only html or body cuts it off. Cut it off on its own section`];
}

async function sideways(width) {
  for (let i = 0; i < 50 && innerWidth !== width; i++) await new Promise(r => setTimeout(r, 10));
  await __dc.calm(0);                              // the new size arrives, and is laid out, a moment later
  const dc = __dc, d = document.documentElement, css = e => getComputedStyle(e), W = d.clientWidth;
  const flow = css(d).overflowX === 'visible' ? css(document.body).overflowX : css(d).overflowX, held = e => { for (let p = dc.up(e); p && p !== document.body; p = dc.up(p)) if (css(p).overflowX !== 'visible') return true; return false; };
  if (/hidden|clip/.test(flow)) {                  // no scroll, but text may be cut off at the edge
    const cut = dc.all('body *:not(script,style,noscript,option)').filter(e => {
      if (![...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) || !dc.shown(e) || held(e)) return false; for (let p = e; p && p !== document.body; p = dc.up(p)) { const s = css(p); if (/absolute|fixed/.test(s.position) || s.transform !== 'none' || p.matches('[aria-hidden=true]')) return false; }
      const b = css(e).overflowX === 'visible' ? dc.reach(e) : e.getBoundingClientRect(); return b.right > W + 4 || b.left < -4;      // a box that ends its own text with ... or scrolls is judged by its edge
    });
    return cut.length ? `text is cut off at the edge: ${cut.slice(0, 3).map(dc.label).join(', ')}` : '';
  }
  scrollTo({ left: 1e6, behavior: 'instant' }); const right = scrollX; scrollTo({ left: -1e6, behavior: 'instant' }); const left = -scrollX; scrollTo({ left: 0, top: 0, behavior: 'instant' });
  const over = Math.round(Math.max(left, right)); if (over <= 1) return '';
  const out = dc.all('body *').filter(e => { const b = e.getBoundingClientRect(); return b.width && css(e).position !== 'fixed' && (right > 1 ? b.right > W + 1 : b.left < -1) && !held(e); });
  const far = Math.max(...out.map(e => { const b = e.getBoundingClientRect(); return right > 1 ? b.right : -b.left; })), worst = out.filter(e => { const b = e.getBoundingClientRect(); return (right > 1 ? b.right : -b.left) > far - 2; });
  return `${over} px too wide: ${[...new Set(worst.filter(e => !worst.includes(dc.up(e))).slice(0, 3).map(dc.label))].join(', ') || 'the page itself'}`;
}

// A section that cuts off its own overflow: nothing scrolls, and still a line runs out of the screen and loses its end. Only lines that begin near one edge and
// pass the other. What waits beside the screen, moves, scrolls, lies free or is hidden from listeners is a slider, a ticker or a decoration.
async function cropped() {
  const dc = __dc, css = e => getComputedStyle(e), W = document.documentElement.clientWidth, r = document.createRange(), rects = n => { r.selectNodeContents(n); return [...r.getClientRects()].filter(l => l.height > 4 && l.width > 1); };
  // an entrance that is over has left the line where it belongs; one that never ends, or hangs on the scroll, has not
  const moves = (e, s) => { const m = s.transform !== 'none' && new DOMMatrixReadOnly(s.transform); return m && !(m.is2D && m.a === 1 && !m.b && !m.c && m.d === 1 && !m.e) || s.translate !== 'none' && parseFloat(s.translate) !== 0 || s.rotate !== 'none' || (s.maskImage || s.webkitMaskImage || 'none') !== 'none' || e.getAnimations().some(a => a.playState !== 'finished' || a.timeline !== document.timeline); };
  const out = e => {
    const own = [...e.childNodes].filter(n => n.nodeType === 3 && n.data.trim()), far = own.flatMap(rects).filter(l => l.right > W + 4 || l.left < -4); if (!far.length || e.closest('svg') || !dc.shown(e)) return null;      // the place first: it costs least
    // the end of a heading may stand in an <em>: the line begins where the heading does
    let b = e; while (css(b).display === 'inline' && dc.up(b)) b = dc.up(b); if (!b.matches('h1,h2,h3,h4,h5,h6,p')) b = e; const all = b === e ? [] : rects(b);
    const line = far.map(l => { const y = (l.top + l.bottom) / 2, row = [l, ...all.filter(o => o.top < y && o.bottom > y)]; return [Math.min(...row.map(o => o.left)), Math.max(...row.map(o => o.right))]; }).find(([a, z]) => (z > W + 4 && a < W / 4) || (a < -4 && z > W * .75)); if (!line) return null; let cut = false;
    for (let p = e; p && p !== document.body; p = dc.up(p)) { const s = css(p); if (/absolute|fixed/.test(s.position) || /auto|scroll/.test(s.overflowX) || p.matches('[aria-hidden=true]')) return null; if (s.overflowX !== 'visible') { if (s.textOverflow === 'ellipsis' || p.clientWidth < W * .8) return null; cut = true; } if (moves(p, s)) return null; }
    return cut ? { e: b, at: line[0] } : null;
  };
  // Some scripts fit a big word to the new size a moment later, move a ticker without an animation, or begin only when the line comes into view: each one is looked at twice
  const lost = dc.all('body *:not(script,style,noscript,option)').map(e => [e, out(e)]).filter(l => l[1]), sure = new Set(), [y] = dc.scrollTo(); let tries = 0;
  for (const [e, was] of lost) { if (sure.size > 2 || tries > 5) break; if (sure.has(was.e)) continue; dc.scrollTo(dc.scrollTo()[0] + e.getBoundingClientRect().top - innerHeight / 2); await new Promise(r => setTimeout(r, tries++ ? 300 : 600)); const now = out(e); if (now && Math.abs(now.at - was.at) < 1) sure.add(was.e); }
  if (tries) dc.scrollTo(y); return sure.size ? `the line${sure.size > 1 ? 's' : ''} ${[...sure].map(dc.label).join(', ')} ${sure.size > 1 ? 'run' : 'runs'} out of the screen and ${sure.size > 1 ? 'are' : 'is'} cut off` : '';
}

// A rule meant for the drawings of a page often hits the icon in a button too, and the icon grows out of it. In a full bar the button is squeezed, and its words stick out.
function looseIcons() {
  const dc = __dc, css = e => getComputedStyle(e), out = [];
  for (const e of dc.all(dc.NATIVE + ',[role=button]')) {
    const s = css(e), b = e.getBoundingClientRect(); if (b.height > 96 || !dc.shown(e) || (dc.rgb(s.backgroundColor)[3] < .05 && !(parseFloat(s.borderTopWidth) && dc.rgb(s.borderTopColor)[3] > .05))) continue;
    for (const i of e.querySelectorAll('svg,img')) {
      const r = i.getBoundingClientRect(); let free = false; for (let p = i; p && p !== e; p = dc.up(p)) free ||= /absolute|fixed/.test(css(p).position); if (free || !r.width || !dc.shown(i)) continue;
      const over = Math.max(b.top - r.top, r.bottom - b.bottom, b.left - r.left, r.right - b.right); if (over > 6) { out.push(`the icon in ${dc.label(e)} is ${Math.round(r.width)}x${Math.round(r.height)} and sticks ${Math.round(over)} px out of its button`); break; }
    }
    const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) {
      const t = w.currentNode, p = t.parentElement; if (!t.data.trim() || !dc.shown(p) || css(p).clipPath !== 'none') continue; let free = false; for (let q = p; q && q !== e; q = dc.up(q)) free ||= /absolute|fixed/.test(css(q).position) || /hidden|clip/.test(css(q).overflow); if (free) continue;
      const g = document.createRange(); g.selectNodeContents(t); const at = [...g.getClientRects()].filter(r => r.width > 1); if (/hidden|clip/.test(s.overflowX) && at.every(r => r.right <= b.left || r.left >= b.right)) continue;      // words for listeners, moved out of sight on purpose
      const over = Math.max(...at.map(r => Math.max(b.left - r.left, r.right - b.right))); if (over > 3) { out.push(`the words of ${dc.label(e)} stick ${Math.round(over)} px out of it: the button is only ${Math.round(b.width)} px wide`); break; }
    }
  }
  return out;
}
function smallTargets() {
  const dc = __dc, list = [];
  const inText = e => { if (!e.matches('a') || !getComputedStyle(e).display.startsWith('inline')) return false; const p = dc.up(e), rest = p ? dc.plain(p.innerText).length - dc.plain(e.innerText).length : 0; return rest > 12 || (rest > 0 && p.matches('p,h1,h2,h3,h4,blockquote,figcaption,small,cite')); };
  for (const e of dc.all(`${dc.NATIVE},[role=button],[role=tab],[role=switch],[role=checkbox],[role=radio]`)) {
    if (e.matches(':disabled') || dc.closest(e, '[inert]') || inText(e)) continue;
    const boxes = [e, ...(e.labels || [])].map(x => dc.shown(x)).filter(Boolean); if (!boxes.length) continue;
    const b = boxes.reduce((a, b) => Math.min(b.width, b.height) > Math.min(a.width, a.height) ? b : a); list.push({ e, w: b.width, h: b.height, x: (b.left + b.right) / 2 + scrollX, y: (b.top + b.bottom) / 2 + scrollY });
  }
  const crowded = t => list.some(o => o !== t && !dc.same(o.e, t.e) && Math.abs(o.x - t.x) < 22 + o.w / 2 && Math.abs(o.y - t.y) < 22 + o.h / 2);
  // The real size can be larger than the box: a ::before that widens it, or a link stretched over its row or card.
  // Press around it, in every direction, to find out.
  const felt = t => {                              // a row that takes the press itself counts too
    let row = null; for (let p = dc.up(t.e); p && p !== document.body && getComputedStyle(p).cursor === 'pointer'; p = dc.up(p)) row = p;
    t.e.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' }); const b = t.e.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2, on = (i, j) => { const h = dc.hit(x + i, y + j); return h && (dc.holds(t.e, h) || [...(t.e.labels || [])].some(l => dc.holds(l, h)) || (row && dc.holds(row, h) && !h.closest(dc.NATIVE))); };
    if (!on(0, 0)) return [t.w, t.h]; const reach = (i, j) => { let n = 0; while (n < 48 && on(i * (n + 1), j * (n + 1))) n++; return n; }; return [Math.max(t.w, reach(-1, 0) + reach(1, 0) + 1), Math.max(t.h, reach(0, -1) + reach(0, 1) + 1)];
  };
  const out = []; for (const t of list) { if (Math.min(t.w, t.h) >= 40) continue; const [w, h] = felt(t), m = Math.min(w, h); if (m < 40 && (m < 23.5 || crowded(t))) out.push(`${Math.round(w)}x${Math.round(h)}  ${dc.label(t.e)}`); }
  scrollTo(0, 0); return out;
}

function hiddenLandings() {
  const dc = __dc, out = [], done = new Set(), modal = dc.dialog();
  for (const a of dc.all('a[href^="#"]').filter(a => !modal || dc.holds(modal, a))) {      // nobody follows a link behind an open dialog
    let id = a.getAttribute('href').slice(1); try { id = decodeURIComponent(id); } catch {} const goal = id && document.getElementById(id); if (!goal || done.has(id) || done.size > 15 || !dc.shown(goal)) continue; done.add(id);
    goal.scrollIntoView({ block: 'start', behavior: 'instant' });
    const text = [goal, ...goal.querySelectorAll('*')].find(e => [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && dc.shown(e)); if (!text) continue;
    const r = document.createRange(); r.selectNodeContents(text); const b = r.getClientRects()[0]; if (!b || b.bottom < 0 || b.top > innerHeight) continue;
    const h = dc.hit(b.x + Math.min(b.width / 2, 20), b.y + b.height / 2), bar = h && !dc.same(text, h) && dc.pinned(h); if (bar && !dc.holds(bar, text)) out.push(`${dc.label(a)} lands on ${dc.label(text)}, hidden under ${dc.where(bar)}. Set scroll-margin-top on the section`);
  }
  scrollTo(0, 0); return out;
}

function mouseOnly() {
  const dc = __dc, css = e => getComputedStyle(e), stop = `${dc.NATIVE},label,[tabindex]:not([tabindex^="-"]),[contenteditable]`;
  // Arrow keys reach the parts of these, so they need no Tab stop of their own.
  const part = '[role=option],[role=tab],[role=menuitem],[role=menuitemcheckbox],[role=menuitemradio],[role=radio],[role=treeitem],[role=toolbar] *,[role=grid] *,[role=menu] *,[role=listbox] *';
  return dc.all('body *').filter(e => {
    const parent = dc.up(e), points = css(e).cursor === 'pointer' && (!parent || css(parent).cursor !== 'pointer'), named = e.matches(dc.ROLES) && !e.matches('[aria-disabled=true]'); if (!(e.onclick || e.hasAttribute('onclick') || points || named)) return false;
    const b = dc.shown(e); if (!b || dc.closest(e, `${stop},[aria-hidden=true],[inert]`) || e.matches(part) || dc.closest(e, part) || dc.all(`${stop},${dc.ROLES}`, e).length) return false;
    return !(b.width >= innerWidth * .9 && b.height >= innerHeight * .9);     // a backdrop that closes something
  }).map(dc.label);
}

// ---- keyboard

// The look of every control and of what is near it, before focus.
function rememberLooks() {
  const dc = __dc, parts = (e, p) => { const s = getComputedStyle(e, p); return [s.outlineStyle === 'none' || s.outlineWidth === '0px' ? '' : s.outlineStyle + s.outlineWidth + s.outlineColor, s.boxShadow, s.backgroundColor, s.backgroundImage, s.borderColor + s.borderWidth, s.color, s.textDecorationLine + s.textDecorationThickness, s.opacity, s.transform].join('|'); };
  dc.look = e => [parts(e), parts(e, '::before'), parts(e, '::after'), ...[dc.up(e), e.nextElementSibling, ...(e.labels || []), ...[...(e.labels || [])].flatMap(l => [...l.children])].filter(Boolean).map(x => parts(x))].join('#');
  dc.before = new Map(dc.all('*').filter(e => e.tabIndex >= 0).map(e => [e, dc.look(e)])); dc.ids = new Map(); dc.start = new Set(dc.all(dc.NATIVE).filter(e => dc.shown(e)));
}

// What Tab has just reached. After a jump, bars that come and go with the scroll get a moment to do so.
async function focused() {
  const dc = __dc; if (dc.at !== (dc.at = scrollY)) { await dc.calm(60); await new Promise(r => setTimeout(r, 40)); } const e = dc.active(); if (!e) return null; const css = x => getComputedStyle(x), first = !dc.ids.has(e); if (first) dc.ids.set(e, dc.ids.size); dc.now = e;
  const stops = e.matches('iframe,object,embed') || (e.localName.includes('-') && !e.shadowRoot) ? 60 : e.matches('video,audio,input[type=date],input[type=time],input[type=month],input[type=week],input[type=datetime-local]') ? 25 : 3;
  if (!first) return { n: dc.ids.get(e), stops, label: dc.label(e), first };
  const shown = dc.shown(e), label = [...(e.labels || [])].map(l => dc.shown(l)).find(Boolean), r = e.getBoundingClientRect(), b = shown && shown.width >= 12 ? shown : label || r;
  const off = (!shown && !label) || b.bottom <= 0 || b.top >= innerHeight || b.right <= 0 || b.left >= innerWidth;

  // Clear without a picture: an outline that differs from a plain background and is not cut off by a box around it.
  const s = css(e), ring = dc.rgb(s.outlineColor), wide = parseFloat(s.outlineWidth) + Math.max(0, parseFloat(s.outlineOffset));
  let clear = !!shown && !off && +s.opacity > .9 && s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 1 && ring[3] > .6 && dc.before.has(e) && dc.before.get(e) !== dc.look(e), ground = null;
  for (let p = dc.up(e); p && clear; p = dc.up(p)) {
    const t = css(p), c = dc.rgb(t.backgroundColor), q = p.getBoundingClientRect(), root = p === document.body || p === document.documentElement;
    if (+t.opacity < .9 || (!ground && t.backgroundImage !== 'none') || (t.overflow !== 'visible' && !root && (r.left - wide < q.left || r.right + wide > q.right || r.top - wide < q.top || r.bottom + wide > q.bottom))) clear = false;
    if (!ground && c[3] > .95) ground = c;
  }
  if (clear) clear = Math.max(...[0, 1, 2].map(i => Math.abs(ring[i] - (ground || [255, 255, 255])[i]))) > 90;

  // Covered: every point that can be tried belongs to a bar that stays on the screen.
  let under = null, lid = false; if (!off) {
    const over = [.1, .5, .9].flatMap(i => [.15, .5, .85].map(j => [b.left + b.width * i, b.top + b.height * j])).filter(([x, y]) => x > 0 && y > 0 && x < innerWidth && y < innerHeight).map(([x, y]) => dc.hit(x, y));
    if (over.length && over.every(h => h && !dc.same(e, h) && dc.pinned(h) && !dc.holds(dc.pinned(h), e))) { under = dc.where(dc.pinned(over[0])); lid = dc.lid(dc.pinned(over[0]), .5); }
  }
  // Order: the box around this control and the last one was turned around with row-reverse or order.
  let turned = false; const last = dc.last; dc.last = e; if (last?.isConnected) {
    let box = dc.up(e); while (box && !dc.holds(box, last)) box = dc.up(box);
    if (box && box !== last && /flex|grid/.test(css(box).display)) {
      const child = x => { while (dc.up(x) !== box) x = dc.up(x); return x; }, k = child(e), l = child(last), A = l.getBoundingClientRect(), B = k.getBoundingClientRect(), row = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top) > Math.min(A.height, B.height) / 2;
      turned = k !== l && (/reverse/.test(css(box).flexDirection) || css(k).order !== css(l).order) && (row ? (css(box).direction === 'rtl' ? B.left >= A.right - 4 : B.right <= A.left + 4) : B.bottom <= A.top + 4);
    }
  }
  const pad = 14, v = visualViewport, x = Math.min(b.left, r.left) - pad, y = Math.min(b.top, r.top) - pad, w = Math.max(b.right, r.right) + pad - x, h = Math.max(b.bottom, r.bottom) + pad - y;
  return { n: dc.ids.get(e), first, stops, label: dc.label(e), frame: e.matches('iframe,object,embed'), field: e.matches('input:not([type=checkbox],[type=radio],[type=range],[type=file],[type=button],[type=submit]),textarea,[contenteditable]'), clear, off, under, lid, turned,
    left: b.left, right: b.right, top: b.top + scrollY, pinned: !!dc.pinned(e), near: { x: (x - v.offsetLeft) * v.scale, y: (y - v.offsetTop) * v.scale, w: w * v.scale, h: h * v.scale } };
}

async function keyboard(tab, say, lines, restart) {
  await tab.run(rememberLooks); if (restart) await tab.run(() => { const start = document.createElement('span'); start.tabIndex = -1; (__dc.dialog() || document.body).prepend(start); start.focus({ preventScroll: true }); start.remove(); });
  const seen = [], unseen = [], off = [], order = [], covered = [], limit = 250, started = Date.now(); let last = null, stuck = '', open = false, repeats = 0, blanks = 0;
  while (true) {
    if (seen.length >= limit || Date.now() - started > 25000) { open = true; break; }
    await tab.key('Tab'); const r = await tab.run(focused);
    if (!r) { last = null; if (++blanks > 3) break; continue; }             // left the page, or a guard gave focus away
    if (!r.first) {                               // been here: the end, a control with several stops inside, or a trap
      if (r.n === last?.n) { if (++repeats < r.stops) continue; if (r.stops < 60) stuck = `Tab does not leave ${r.label}`; else open = true; }
      else if (r.n > 0 && last) stuck = `after ${last.label}, Tab goes back to ${r.label}`;
      break;
    }
    repeats = 0; seen.push(r.label);
    if (r.under) covered.push([r.label, r.under, r.lid]);
    else if (!r.clear && !r.frame) { const v = await showsFocus(tab, r); if (v !== 'yes') (r.off ? off : unseen).push(r.label + (r.off ? '' : v === 'faint' ? ' changes too little to notice' : r.field ? ' shows only the text cursor' : '')); }
    if (r.turned && last) order.push(`${last.label} then back to ${r.label}, turned around with CSS`);
    else if (last && !r.pinned && !last.pinned && r.top < last.top - tab.h * .8 && r.left < last.right && r.right > last.left) order.push(`${last.label} then up to ${r.label}`);
    last = r;
  }
  const missed = open ? [] : await tab.run(unreached);
  if (/goes back/.test(stuck) && !missed.length) stuck = '';               // the page runs its own loop, and nothing is lost
  if (stuck) say('keyboard can move on', [stuck]);
  lines.push(`  Tab reaches ${open ? 'at least ' : ''}${seen.length} controls${seen.length ? ', first: ' + seen.slice(0, 4).join(', ') : ''}`);
  say('focus is visible on every control', unseen); say('focused controls are on screen', off); say('focused controls are not covered', behind(covered)); say('keyboard order follows the page', order);
  if (!open && !stuck) say('Tab reaches every visible control', missed);
}

// An open menu that leaves the page behind it reachable is one fault, however many controls the page has.
const behind = l => [...new Set(l.map(c => c[1]))].flatMap(what => { const mine = l.filter(c => c[1] === what); return mine.length < 3 || !mine.every(c => c[2]) ? mine.map(c => `${c[0]} is under ${what}`) : [`Tab reaches ${mine.length} controls under ${what}, first ${mine[0][0]}. If it is an open menu, give what lies behind it inert while it is open`]; });

// Compares a picture with focus and one without it, first close by, then the whole screen.
async function showsFocus(tab, r) {
  // Whole screens, cut here: a clip given to the browser counts from the top of the page, not from the top of the screen.
  const screen = { x: 8, y: 8, w: tab.w - 16, h: tab.h - 16 };              // without the edges, where the ring of a control outside can peek in
  let d; for (const pause of [0, 80]) {            // the second time for a page whose script draws the focus a moment later
    if (pause) await sleep(pause);
    const on = await tab.picture(); await tab.run(() => { __dc.now.blur(); }); const without = await tab.picture();
    await tab.run(() => { __dc.now.focus({ preventScroll: true, focusVisible: true }); return new Promise(r => { requestAnimationFrame(r); setTimeout(r, 60); }); });
    d = r.off ? { count: 0 } : difference(on, without, r.near, tab.w); if (d.count < 12) d = difference(on, without, screen, tab.w);
    if (d.count >= 12) break;
  }
  return d.count < (d.contrast < 1.25 ? 60 : 12) ? 'no' : d.contrast < 1.25 ? 'faint' : 'yes';      // the edges of round corners differ a little from picture to picture
}

function unreached() {
  const dc = __dc, modal = dc.dialog(), links = new Set([...dc.ids.keys()].map(e => e.href).filter(Boolean));
  const roving = e => { for (let p = dc.up(e), i = 0; p && i < 3; p = dc.up(p), i++) if ([...p.querySelectorAll('[tabindex="0"]')].some(x => x.localName === e.localName && dc.ids.has(x))) return true; return false; };
  return dc.all(dc.NATIVE).filter(e => {
    if (dc.ids.has(e) || !dc.start.has(e) || e.matches(':disabled,[type=radio]') || !dc.shown(e) || dc.closest(e, '[inert],[aria-hidden=true]') || (modal && !dc.holds(modal, e))) return false;
    if (dc.pinned(e) && e.href && [...dc.ids.keys()].some(o => o.href === e.href)) return false;      // a bar that steps aside for the same link further up the page
    if (dc.pinned(e) && e.hash?.length > 1 && e.href.split('#')[0] === location.href.split('#')[0]) { const goal = document.getElementById(decodeURIComponent(e.hash.slice(1))); if (goal && !dc.holds(goal, e)) return false; }      // or a jump to a place on this page, which Tab passes anyway
    if (e.localName === 'summary' && e.parentElement?.localName !== 'details') return false;
    // Arrow keys move inside these, and a combobox keeps its button out of the Tab order on purpose.
    return !(e.tabIndex < 0 && (dc.closest(e, '[role=tablist],[role=listbox],[role=menu],[role=menubar],[role=radiogroup],[role=grid],[role=tree],[role=toolbar],[role=combobox]') || dc.up(e)?.querySelector('[role=combobox],input[type=search],input[type=password]') || links.has(e.href) || roving(e)));
  }).map(e => dc.label(e) + (e.tabIndex < 0 ? ' has tabindex="-1"' : ''));
}

// ---- reduced motion: what still moves when the visitor asked for less

async function stillMoving(w, h, o) {
  const tab = await Tab.open(w, h, { ...o, reduced: true }); tab.say = () => {}; await tab.goto(o.url); await getThere(tab, o);
  // The common rule "transition-duration: .01ms" keeps the old size for one more frame, so a script that fits letters measures the wrong one.
  const late = await tab.run(async () => {
    const own = d => [...d.querySelectorAll('[style*="font-size"]')], source = await fetch(location.href).then(r => r.text()).then(t => own(new DOMParser().parseFromString(t, 'text/html')).length, () => 0), all = own(document); if (all.length <= source) return '';
    const e = all.find(e => { const c = getComputedStyle(e), times = c.transitionDuration.split(',').map(parseFloat); return __dc.shown(e) && c.transitionProperty.split(',').some((p, i) => /^(all|font-size|font)$/.test(p.trim()) && times[i % times.length] > 0 && times[i % times.length] <= .001); }); return e ? __dc.label(e) : '';
  });
  const list = await tab.run(() => {
    const dc = __dc, moves = ['transform', 'translate', 'rotate', 'scale', 'left', 'right', 'top', 'bottom', 'marginLeft', 'marginTop', 'backgroundPosition', 'backgroundPositionX', 'backgroundPositionY', 'offsetDistance'], calm = /^(opacity|visibility|filter|backdropFilter|fill|stroke.*|.*[cC]olor|.*Shadow)$/, seen = dc.moved = [];
    const changes = (a, wanted) => { const frames = a.effect.getKeyframes(); return [...new Set(frames.flatMap(Object.keys))].filter(m => !/^(offset|computedOffset|easing|composite)$/.test(m) && wanted(m)).some(m => new Set(frames.map(k => k[m]).filter(v => v !== undefined)).size > 1 || frames.filter(k => m in k).length === 1); };
    const large = (e, both) => { const b = e?.checkVisibility() && e.getBoundingClientRect(); return b && (both ? Math.min(b.width, b.height) : Math.max(b.width, b.height)) >= 48; };      // small spinners and thin progress bars may move
    const name = a => `${a.animationName || a.transitionProperty || 'animation'} on ${dc.label(a.effect.target)}`;
    // Nobody touches this page, so what starts from now on started by itself.
    addEventListener('transitionrun', e => { const t = e.composedPath()[0], a = t.getAnimations?.().find(a => a.transitionProperty === e.propertyName); if (a && moves.includes(e.propertyName) && a.effect.getComputedTiming().duration > 100 && dc.shown(t) && large(t)) seen.push(name(a) + ' starts by itself'); }, true);
    const all = dc.animations(), found = all.filter(a => {
      const e = a.effect?.target; if (!e) return false;
      if (a.timeline && a.timeline !== document.timeline) return large(e, true) && changes(a, m => moves.includes(m));
      return a.playState === 'running' && a.effect.getComputedTiming().endTime > 1200 && dc.shown(e) && large(e) && changes(a, m => moves.includes(m));
    });
    // The rest is left to the pictures: a browser does not tell when a custom property is animated.
    for (const a of all) if (a.timeline === document.timeline && (found.includes(a) || !large(a.effect?.target) || (changes(a, m => calm.test(m)) && !changes(a, m => !calm.test(m))))) a.pause();
    document.activeElement?.blur?.(); return [...new Set(found.map(a => name(a) + (a.timeline === document.timeline ? '' : ' moves along with the scroll')))];
  });
  // Movement made by a script, a video or a GIF only shows in pictures, and slides that change every few seconds only after a while.
  const shoot = async () => { await sleep(250); return tab.picture({ clip: { x: 0, y: 0, width: w, height: h, scale: .5 / (tab.phone ? 2 : 1) } }); }, one = await shoot(), two = await shoot(), three = await shoot(), d = difference(one, two);
  if (d.count > w * h / 1000 && d.w > 24 && d.h > 12 && difference(two, three).count) list.push(await tab.run((x, y) => `${__dc.label(__dc.hit(x, y) || document.body)} keeps changing by script, video or GIF`, (d.x + d.w / 2) * 2, (d.y + d.h / 2) * 2));
  const due = await tab.run(() => __dc.due - performance.now()); if (due > 0) await sleep(Math.min(due, 8000) + 500); list.push(...new Set(await tab.run(() => __dc.moved)));
  await tab.close(); return Object.assign(list, { late });
}

// ---------------------------------------------------------------- 8. start

for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGBREAK']) try { process.on(signal, () => finish(130)); } catch {}
process.stdout.on('error', () => finish(1));      // the reader went away
process.on('exit', () => { try { if (browser?.exitCode === null) browser.kill(); } catch {} });
const most = Math.max(100, (+process.env.DESIGN_CRAFT_PATIENCE || 0) * .003); setTimeout(() => { console.error(`design-craft: stopped after ${most} seconds. Use fewer steps, sizes or times in one run.`); finish(1); }, most * 1000).unref();

let code = 2;
try {
  const o = readCommand(process.argv.slice(2)); code = 1; if (o.pages) { o.pages = o.pages.filter(p => { const why = unfit(p); if (why && !process.env.TOLD) console.error(`${p.page}: not checked, ${why}.`); return !why; }); if (process.env.TOLD) { const spared = exceptions(); o.pages = pausedHere() ? [] : o.pages.filter(p => !spared(p.page)).slice(0, 4); report = why => answer(unseen(o.pages.map(p => p.page), why)); setTimeout(() => { report(); finish(0); }, 17e3).unref(); } if (!o.pages.length) process.exit(0); }
  await startBrowser(); code = await (o.mode === 'walk' ? walk(o) : o.mode === 'check' ? check(o) : tryIt(o)) ? 1 : 0;
} catch (e) { console.error('design-craft: ' + e.message); if (process.env.TOLD) { report(e.message); code = 0; } }
await finish(code);
