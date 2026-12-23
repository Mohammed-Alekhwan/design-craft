// Chrome itself on the simulated phone. Its terms of service are accepted on this throwaway phone with the user's yes (23 December 2026), nothing else is: no account, no messages. Chrome's own switch for usage reports stays as the first screen sets it.
import { adb, sh, wait, join, PORT } from './cdp.mjs'; const say = (...a) => console.log('RESULT', ...a);
export const screen = () => { for (let i = 0; i < 4; i++) { sh('uiautomator dump /sdcard/u.xml'); const x = sh('cat /sdcard/u.xml'); if (x.includes('<node')) return [...x.matchAll(/<node [^>]*>/g)].map(m => { const g = k => (m[0].match(new RegExp(' ' + k + '="([^"]*)"')) || [])[1] || '', b = g('bounds').match(/\d+/g).map(Number); return { text: (g('text') || g('content-desc')).replaceAll('&amp;', '&').replaceAll('&#10;', ' '), id: g('resource-id').split('/').pop(), pkg: g('package'), on: g('checked') === 'true', can: g('checkable') === 'true', click: g('clickable') === 'true', x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, b }; }); } return []; };
export const press = e => sh(`input tap ${Math.round(e.x)} ${Math.round(e.y)}`);
export async function first(loud = false) {      // the first start: every screen is written down, and only known buttons are pressed
  for (let i = 0; i < 12; i++) {
    const s = screen(), top = sh('dumpsys activity activities | grep -E "topResumedActivity" | head -1').match(/[\w.]+\/[\w.$]+/)?.[0] || ''; if (loud) say('screen', i, top, '|', s.filter(e => e.text).map(e => (e.click ? '[' + e.text + ']' : e.text) + (e.can ? (e.on ? ' (on)' : ' (off)') : '')).join(' / ').slice(0, 900));
    if (s.some(e => e.id === 'url_bar' || e.id === 'search_box_text')) return true;
    const by = re => s.find(e => re.test(e.text)); const box = s.find(e => e.can && e.on); const stay = by(/^(Use without an account|Continue without an account|Stay signed out)$/i), agree = by(/^(Accept & continue|Accept and continue|I agree)$/i), manage = by(/Manage$/), no = by(/^(No,? thanks|Not now|Skip)$/i), done = by(/^Done$/i);
    if (box && /crash|usage/i.test(s.map(e => e.text).join(' ')) ) { press(box); await wait(800); const d = screen().find(e => /^Done$/i.test(e.text)); if (d) press(d); await wait(1200); if (!d && !stay && !agree) continue; if (d) continue; }
    const go = stay || agree || no || (done && !box ? done : null); if (!go) { if (loud || i > 3) say('no known button here', i); await wait(3000); if (i > 5) return false; continue; }
    if (loud) say('pressing', go.text); press(go); await wait(3000);
  }
  return false;
}
export async function chrome(loud = false) {
  const has = sh('pm list packages com.android.chrome'); if (!/chrome/.test(has)) throw new Error('no Chrome on this phone: ' + sh('pm list packages | grep -iE "chrom|brows|webview"')); const v = sh('dumpsys package com.android.chrome | grep -m1 versionName').trim(); if (loud) say('Chrome', v);
  adb('reverse', `tcp:${PORT}`, `tcp:${PORT}`); sh(`am start -W -a android.intent.action.VIEW -d 'http://localhost:${PORT}/probe/empty.html' -n com.android.chrome/com.google.android.apps.chrome.Main`); await wait(6000); if (!await first(loud)) throw new Error('Chrome did not get past its first screens');
  sh(`am start -W -a android.intent.action.VIEW -d 'http://localhost:${PORT}/probe/empty.html' -n com.android.chrome/com.google.android.apps.chrome.Main`); await wait(4000); adb('forward', '--remove-all'); adb('forward', 'tcp:9335', 'localabstract:chrome_devtools_remote'); const p = await join(9335); p.version = v; return p;
}
// where the page lies on the glass, by one real tap
export async function place(p) { await p.run(`(() => { window.__t = null; addEventListener('pointerdown', e => window.__t = [e.clientX, e.clientY, devicePixelRatio], { once: true, capture: true }); })()`); sh('input tap 540 1300'); await wait(900); const t = await p.run('window.__t'); if (!t) return false; p.ratio = t[2]; p.left = 540 - t[0] * t[2]; p.top = 1300 - t[1] * t[2]; const at = (x, y) => [Math.round(p.left + x * p.ratio), Math.round(p.top + y * p.ratio)]; p.tap = (x, y) => sh('input tap ' + at(x, y).join(' ')); return true; }
export const swipe = (from, to, ms = 300) => sh(`input swipe 540 ${from} 540 ${to} ${ms}`);
