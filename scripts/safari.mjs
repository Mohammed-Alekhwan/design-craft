// What Safari shows differently, told from Chrome. Each point was measured in Safari on a Mac and on an iPhone
// (simulated), and each has a cure that changes nothing elsewhere. `walk` runs this inside the page.
export async function safariTraps() {
  const found = [], sel = e => e.className && typeof e.className === 'string' ? '.' + CSS.escape(e.className.trim().split(/\s+/)[0]) : e.localName, set = (e, p) => String(e.computedStyleMap().get(p) ?? '');
  const add = (kind, e, what) => { if (!found.some(f => f.kind === kind && f.sel === sel(e))) found.push({ kind, sel: sel(e), text: `${window.__dc ? __dc.label(e) : sel(e)} ${what}` }); };

  // 1. A script with defer or type="module" runs before the stylesheets have arrived, so whatever it measures is wrong.
  //    Judged by the page as it was sent: a stylesheet that a script adds later is another matter.
  const doc = await fetch(location.href).then(r => r.text()).then(t => new DOMParser().parseFromString(t, 'text/html')).catch(() => document);
  const sheets = [...doc.querySelectorAll('link[rel~="stylesheet" i], style')].filter(s => (!s.media || matchMedia(s.media).matches) && (s.localName === 'link' ? !s.href.startsWith('data:') : /@import/.test(s.textContent)));
  const scripts = [...doc.scripts], later = scripts.filter(s => s.type === 'module' || (s.defer && s.src)), last = sheets.at(-1);
  const waits = s => !later.includes(s) && !s.async && (!s.type || /javascript/.test(s.type)) && (s.src || s.textContent.trim()) && last.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING;
  if (last && later.length && !scripts.some(waits)) {
    const measures = /\b(offset(Width|Height|Top|Left)|client(Width|Height)|scroll(Width|Height)|getBoundingClientRect|getClientRects|getComputedStyle|getBBox|getTotalLength)\b/;
    const own = [...later.map(s => s.src), ...performance.getEntriesByType('resource').map(r => r.name).filter(u => /\.m?js(\?|$)/.test(u))].filter(u => u && new URL(u).origin === location.origin);
    const texts = await Promise.all([...new Set(own)].slice(0, 60).map(u => fetch(u).then(r => r.text(), () => 'offsetWidth')));      // a file that cannot be read may measure
    if ([...later.map(s => s.src ? '' : s.textContent), ...texts].some(t => measures.test(t))) found.push({ kind: 'late', text: 'a script measures the page, and Safari runs it before the stylesheets have arrived: sizes come out wrong, parts can stay invisible. After the last stylesheet in <head>, add <script>/* Safari: later scripts wait for the stylesheets */</script>' });
  }

  // 2. A box with aspect-ratio and a margin above or below, in a grid column that may grow, comes out wider than its column.
  const free = v => /^(normal|stretch|legacy)$/.test(v);
  for (const e of document.body.querySelectorAll('*')) {
    const c = getComputedStyle(e), margin = parseFloat(c.marginTop) + parseFloat(c.marginBottom); if (c.aspectRatio === 'auto' || !(margin > 0) || !e.offsetWidth) continue;
    if (/^(img|video|canvas|svg|iframe)$/.test(e.localName) || /absolute|fixed/.test(c.position) || /span [2-9]|\/ -1/.test(c.gridColumn)) continue;
    const p = e.parentElement, g = getComputedStyle(p); if (!/grid/.test(g.display) || ['width', 'height', 'min-width'].some(k => set(e, k) !== 'auto') || /%/.test(c.maxWidth) || parseFloat(c.maxWidth) <= e.offsetWidth + 1) continue;
    if (!(c.justifySelf === 'auto' ? free(g.justifyItems) : c.justifySelf === 'normal') || !free(c.alignSelf === 'auto' ? g.alignItems : c.alignSelf)) continue;
    const [w, h = 1] = c.aspectRatio.replace('auto', '').split('/').map(Number), wider = Math.round(margin * w / h); if (wider < 2) continue;
    const before = g.gridTemplateColumns, style = e.getAttribute('style'); e.style.width = e.offsetWidth + 60 + 'px'; const grows = g.gridTemplateColumns !== before; if (style === null) e.removeAttribute('style'); else e.setAttribute('style', style);
    if (grows) add('wide', e, `comes out about ${wider} px wider than its column in Safari, because it has aspect-ratio and a margin above or below. Give it min-width: 0`);
  }

  // 3. A drop-down that keeps its native look ignores a minimum height and padding: 23 px high on a Mac, 29 on an iPhone.
  for (const e of document.querySelectorAll('select:not([multiple], [size])')) {
    const c = getComputedStyle(e); if (/^(auto|menulist)/.test(c.appearance) && e.offsetHeight >= 34 && set(e, 'height') === 'auto') add('select', e, 'is only 23 px high in Safari on a Mac and 29 on an iPhone, whatever its min-height says. Give it appearance: none, a color, and an arrow of its own');
  }
  // 4. Date and time fields on an iPhone ignore a minimum height too, but not padding: 31 px plus the padding.
  for (const e of document.querySelectorAll('input:is([type=date], [type=time], [type=month], [type=week], [type=datetime-local])')) {
    const c = getComputedStyle(e), pad = parseFloat(c.paddingTop) + parseFloat(c.paddingBottom), there = Math.round(31 + (pad > 4 ? pad : 0));
    if (c.appearance !== 'none' && e.offsetHeight >= 40 && there < 40 && set(e, 'height') === 'auto') add('date', e, `is only ${there} px high on an iPhone, whatever its min-height says. Give it appearance: none`);
  }
  return found.map(f => f.text);
}
