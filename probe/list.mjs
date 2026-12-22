const A = 'kit/assets/';
const find = t => `(() => { const e = [...document.querySelectorAll('h1,h2,h3,p,li')].filter(e => e.textContent.trim().replace(/\\s+/g, ' ').startsWith(${JSON.stringify(t)})).pop(); return e; })()`;
const js = t => `(() => { const e = ${find(t)}; if (!e) return 'not there'; const r = e.getBoundingClientRect(), o = []; for (let p = e; p && p !== document.body; p = p.parentElement) { const c = getComputedStyle(p); if (+c.opacity < 1 || c.visibility === 'hidden' || c.clipPath !== 'none' || (c.transform !== 'none' && c.transform !== 'matrix(1, 0, 0, 1, 0, 0)')) o.push(p.localName + '.' + String(p.className).slice(0, 40) + ' op ' + c.opacity + ' ' + c.visibility + ' ' + c.transform + ' ' + c.clipPath.slice(0, 40) + ' anim ' + p.getAnimations().map(a => a.playState + ':' + (a.animationName || a.id) + '@' + Math.round(a.currentTime ?? -1)).join()); } return [r.x, r.y, r.width, r.height].map(Math.round) + ' of ' + innerHeight + ' | ' + o.join(' | '); })()`;
const go = (page, text, size) => ({ page: A + page, size, wait: 2500, actions: `await t.evaluate(() => { const e = ${find(text)}; e && e.scrollIntoView({ block: 'center', behavior: 'instant' }); }); await t.waitForTimeout(3000);`, js: js(text), name: page.split('/').slice(-2).join('~').replace('.html', '') });
export default [
  go('layout/hero-centred-tile-arc.html', 'Nine short classes'), go('layout/hero-centred-tile-arc.html', 'Nine short classes', [390, 800]),
  go('expressive/demo.html', 'The stall after dark'), go('expressive/demo.html', 'Ember oolong'),
  go('layout/hero-collage.html', 'Warns before you run out'), go('layout/hero-collage.html', 'Sends the order'),
  go('sections/sec-greying-line-list-beside-sticky-picture-card.html', 'Flat white'),
  go('sections/sec-wordless-full-bleed-parallax-photo.html', 'Sandvik bay'),
  go('exemplars/aster/index.html', 'A thermometer in the lid'), go('exemplars/okan/index.html', 'Merwe Court'),
  go('sections/sec-integrations-vertical-chip-columns.html', 'Payloop'), go('exemplars/contour/index.html', 'Tap the map'),
];
