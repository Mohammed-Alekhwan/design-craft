// What a page does differently in Safari, told from Chrome. Each of these was measured in Safari on a Mac and on an
// iPhone (simulated), and each has a cure that changes nothing elsewhere. `walk` runs this in the page.
export async function safariTraps() {
  const found = [], add = (e, what) => { if (!found.some(f => f.e && sel(f.e) === sel(e) && f.what.slice(0, 9) === what.slice(0, 9))) found.push({ e, what }); };
  const sel = e => e.className && typeof e.className === 'string' ? '.' + CSS.escape(e.className.trim().split(/\s+/)[0]) : e.localName, set = (e, p) => String(e.computedStyleMap?.().get(p) ?? '');

  // 1. A script with defer or type="module" runs before the stylesheets have arrived, so whatever it measures is wrong.
  const sheets = [...document.querySelectorAll('link[rel~="stylesheet" i], style')].filter(s => (!s.media || matchMedia(s.media).matches) && !s.disabled && (s.localName === 'link' ? !s.href.startsWith('data:') : /@import/.test(s.textContent)));
  const scripts = [...document.scripts], module = s => s.type === 'module', later = scripts.filter(s => module(s) || (s.defer && s.src)), plain = s => !s.type || /javascript/.test(s.type);
  if (sheets.length && later.length) {
    const last = sheets.at(-1), waits = scripts.some(s => plain(s) && !later.includes(s) && !s.async && (s.src || s.textContent.trim()) && last.compareDocumentPosition(s) & 4);
    const measures = /\b(offset(Width|Height|Top|Left)|client(Width|Height)|scroll(Width|Height)|getBoundingClientRect|getClientRects|getComputedStyle|getBBox|getTotalLength)\b/;
    if (!waits) {
      const own = [...new Set([...later.map(s => s.src), ...performance.getEntriesByType('resource').filter(r => /\.m?js(\?|$)/.test(r.name)).map(r => r.name)])].filter(u => u && new URL(u).origin === location.origin).slice(0, 60);
      const read = await Promise.all(own.map(u => fetch(u).then(r => r.text(), () => 'offsetWidth')));                // a file that cannot be read may measure
      if ([...later.filter(s => !s.src).map(s => s.textContent), ...read].some(t => measures.test(t))) found.push({ e: null, what: 'a script measures the page, and in Safari it runs before the stylesheets have arrived: sizes come out wrong and parts can stay invisible. After the last stylesheet in <head>, add <script>/* Safari: later scripts wait for the stylesheets */</script>' });
    }
  }

  // 2. A box with aspect-ratio and a margin above or below, or a minimum height, in a grid column that may grow, comes out
  // wider than its column.
  for (const e of document.body.querySelectorAll('*')) {
    const c = getComputedStyle(e); if (c.aspectRatio === 'auto' || /^(img|video|canvas|svg|iframe)$/.test(e.localName) || /absolute|fixed/.test(c.position)) continue;
    const p = e.parentElement, g = getComputedStyle(p), more = parseFloat(c.marginTop) + parseFloat(c.marginBottom), ways = v => /^(normal|stretch|legacy)$/.test(v); if (!/grid/.test(g.display) || !e.offsetWidth) continue; const [w, h] = c.aspectRatio.replace('auto', '').split('/').map(Number), r = w / (h || 1), wider = Math.round(Math.max(more * r, (parseFloat(c.minHeight) || 0) * r - e.offsetWidth)); if (!(wider > 1)) continue;
    if (set(e, 'width') !== 'auto' || set(e, 'height') !== 'auto' || set(e, 'min-width') !== 'auto' || /%/.test(c.maxWidth) || parseFloat(c.maxWidth) <= e.offsetWidth + 1 || /span [2-9]|\/ -1/.test(c.gridColumn)) continue;
    if (!(c.justifySelf === 'auto' ? ways(g.justifyItems) : c.justifySelf === 'normal') || !(c.alignSelf === 'auto' ? ways(g.alignItems) : ways(c.alignSelf))) continue;
    const before = g.gridTemplateColumns, own = e.style.width; e.style.width = e.offsetWidth + 60 + 'px'; const grows = getComputedStyle(p).gridTemplateColumns !== before; e.style.width = own; if (!own) { e.style.removeProperty('width'); if (!e.getAttribute('style')) e.removeAttribute('style'); }
    if (grows) add(e, `comes out about ${wider} px wider than its column in Safari, because it has aspect-ratio and a margin or a minimum height. Give it min-width: 0`);
  }
  return found.map(f => (f.e ? (window.__dc ? __dc.label(f.e) : sel(f.e)) + ' ' : '') + f.what);
}
