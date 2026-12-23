// Pieces of the client's drawing (SVG in named groups), for ways that show one thing at a time.
let copies = 0;
// The drawing for one thing. Of the groups that any of them names only its own stay, so a copy is small and shows without a script.
export function drawn(svg, all, own, vars = {}, view) {
  for (const id of all) {
    if (own.includes(id)) continue; const m = new RegExp(`<(\\w+)\\b[^>]*\\bid="${id.replace(/^#/, '')}"[^>]*>`).exec(svg); if (!m) continue; let end = m.index + m[0].length;
    if (!m[0].endsWith('/>')) { const re = new RegExp(`<${m[1]}\\b[^>]*?(/?)>|</${m[1]}>`, 'g'); re.lastIndex = m.index; let deep = 0, q; while ((q = re.exec(svg))) { deep += q[0][1] === '/' ? -1 : q[1] ? 0 : 1; end = re.lastIndex; if (!deep) break; } }
    svg = svg.slice(0, m.index) + svg.slice(end);
  }
  if (view) svg = svg.replace(/viewBox="[^"]*"/, `viewBox="${view.join(' ')}"`);
  const k = `n${++copies}-`, used = new Set([...svg.matchAll(/url\(#([^)]+)\)|href="#([^"]+)"/g)].map(m => m[1] || m[2])), style = Object.entries(vars).filter(([, v]) => v).map(([p, v]) => `--${p}:${v}`).join(';');
  return svg.replace(/\sid="([^"]+)"/g, (m, id) => used.has(id) ? ` id="${k}${id}"` : '').replace(/url\(#/g, `url(#${k}`).replace(/(href=")#/g, `$1#${k}`).replace(/>\s+</g, '><').replace(/<svg\b/, `<svg aria-hidden="true"${style ? ` style="${style.replace(/"/g, '&quot;')}"` : ''}`);
}
export const absent = (svg, ids) => ids.filter(id => !new RegExp(`\\bid="${String(id).replace(/^#/, '')}"`).test(svg));
