// What a page can know about the phone's letter size.
import { serve, phone, wait, sh, PORT } from './cdp.mjs'; const say = (...a) => console.log('RESULT', ...a); await serve(); let p;
for (const f of ['1.0', '1.3', '2.0']) { sh('settings put system font_scale ' + f); sh('am force-stop lab.page'); await wait(1500); try { p?.close(); } catch {} p = await phone(); await p.go(`http://localhost:${PORT}/probe/p/zoom.html`, 800);
  say(f, JSON.stringify(await p.run(`(() => { const o = { early: window.first, var: getComputedStyle(document.documentElement).getPropertyValue('--text-zoom') }; for (const e of document.querySelectorAll('p,div')) o[e.id] = getComputedStyle(e).fontSize + ' ' + Math.round(e.getBoundingClientRect().width); o.svg = Math.round(document.querySelector('text').getBBox().width); return o; })()`))); }
process.exit(0);
