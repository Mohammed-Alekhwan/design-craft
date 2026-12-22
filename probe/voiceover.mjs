// node probe/voiceover.mjs <page>...: VoiceOver reads each page from top to bottom, item by item, in Safari's engine or Chrome.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import * as pw from 'playwright'; import { voiceOver as vo, MacOSKeyCodes as K, voiceOverKeyCodeCommands as cmd, macOSActivateId } from '@guidepup/guidepup';
const HOW = process.env.HOW === 'initial' ? 'initial' : true, root = process.cwd(), engine = process.env.ENGINE || 'webkit', app = { webkit: 'org.webkit.Playwright', chromium: 'com.google.chrome.for.testing' }[engine], kinds = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', json: 'application/json' };
http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': kinds[f.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); }).listen(4603);
const wait = ms => new Promise(r => setTimeout(r, ms)), most = +(process.env.MOST || 120), out = 'spoken'; fs.mkdirSync(out, { recursive: true });
const flat = s => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const quiet = { capture: false }, press = k => vo.perform({ keyCode: k }, quiet);
const within = (p, ms, what) => Promise.race([p, wait(ms).then(() => { throw new Error('too slow: ' + what); })]);
// As guidepup's own example does it: the item chooser, then "web content".
async function enter(t) {
  await macOSActivateId(app); await press(K.Control); await wait(100); await t.bringToFront();
  await t.evaluate(() => { const m = document.createElement('input'); m.id = 'vo-mark'; m.value = 'Start marker'; m.readOnly = true; m.tabIndex = -1; m.setAttribute('aria-label', 'Start marker'); m.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)'; document.body.prepend(m); });
  let last = ''; for (let i = 0; i < 12 && !/item chooser/i.test(last); i++) { await press(K.Control); await wait(100); await press(K.Escape); await wait(150); await vo.perform(cmd.openItemChooser, { capture: true }); last = await vo.lastSpokenPhrase(); }
  if (!/item chooser/i.test(last)) throw new Error('no item chooser, heard: ' + last);
  let found = false; for (let i = 0; i < 4 && !found; i++) { for (const c of 'web content') { await press(K.Control); await wait(80); await vo.type(c, { capture: 'initial' }); if (/web content/i.test(await vo.lastSpokenPhrase())) { found = true; break; } } if (!found) await press(K.Backspace); }
  if (!found) throw new Error('web content is not in the item chooser'); await press(K.Enter); await wait(1200);
  // Into the page: until the first thing said is no longer the page as a whole.
  for (let i = 0; ; i++) { await vo.interact(quiet); await wait(600); await vo.clearSpokenPhraseLog(); await vo.clearItemTextLog(); await vo.next({ capture: true }); last = await vo.lastSpokenPhrase(); if (!/web content/i.test(last)) break; if (i > 3) throw new Error('cannot enter the page, heard: ' + last); }
  console.log('   inside, first: ' + last);
}
console.log(`VoiceOver ${vo.version}, ${engine}`); await within(vo.start({ capture: 'initial' }), 120e3, 'start'); console.log('VoiceOver runs');
const read = {}, b = await pw[engine].launch({ headless: false });
for (const arg of process.argv.slice(2)) { const p = arg.split('#')[0]; for (let go = 1; go <= 3; go++) { let c; try {
  c = await b.newContext({ viewport: { width: 1200, height: 760 } }); const t = await c.newPage(); await t.goto('http://localhost:4603/' + p, { waitUntil: 'load' }); await wait(3000);
  await within(enter(t), 150e3, 'finding the page'); await t.evaluate(() => document.querySelector('#vo-mark')?.remove());
  let same = 0, last = null, n = 0; const started = Date.now();
  for (; n < most && Date.now() - started < +(process.env.LONG || 420) * 1000; n++) { await within(vo.next({ capture: HOW }), 30e3, 'next'); const s = await vo.lastSpokenPhrase(); if (s === last) { if (++same > 2) break; } else same = 0; last = s; }
  const said = await vo.spokenPhraseLog(), items = await vo.itemTextLog(), heard = flat(said.join(' ')); fs.writeFileSync(`${out}/${engine}-${p.replace(/\W+/g, '-')}.txt`, said.map((s, i) => `${s}   [${items[i] ?? ''}]`).join('\n'));
  const words = await t.evaluate(() => { const l = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const e = w.currentNode.parentElement, s = w.currentNode.data.trim(); if (!s || e.closest('script,style,noscript,template,[aria-hidden=true],[hidden],[role=img],dialog:not([open]),details:not([open]) > :not(summary),svg') || !e.getClientRects().length) continue; l.push(s.replace(/\s+/g, ' ')); } return l; });
  const lost = words.filter(s => flat(s) && !heard.includes(flat(s)));
  console.log(`== ${p} (${engine}): ${said.length} phrases, ${n} steps, ${Math.round((Date.now() - started) / 1000)} s. ${words.length} texts, never said: ${lost.length}`);
  for (const s of lost.slice(0, 12)) console.log(`   lost: "${s.slice(0, 80)}"`); if (process.env.SHOW !== '0' || p.startsWith('probe')) console.log('   said: ' + said.slice(0, +(process.env.SHOW || 60)).join(' / ').replace(/\s+/g, ' ').slice(0, 5000)); read[p] = said.map(s => s.replace(/\s+/g, ' ').trim()).filter(Boolean); const was = read['old/' + p] || (p.startsWith('old/') && read[p]), now = read[p.replace(/^old\//, '')];
  if (was && now) { const cut = Math.min(was.length, now.length), only = (a, b) => a.slice(0, cut).filter(x => !b.includes(x)); const gone = only(was, now), come = only(now, was); console.log(gone.length + come.length ? `   BEFORE only: ${gone.slice(0, 12).join(' | ').slice(0, 900)}\n   NOW only: ${come.slice(0, 12).join(' | ').slice(0, 900)}` : '   the same before and now'); } await c.close(); break;
} catch (e) { console.log(`${p} try ${go} FAILED ${e.message.split('\n').slice(0, 3).join(' ').slice(0, 400)}`); await c?.close().catch(() => {}); } } }
await within(vo.stop(), 60e3, 'stop').catch(e => console.log(e.message)); await b.close(); process.exit(0);
