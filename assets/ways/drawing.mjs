// Pieces of the client's drawing (SVG in named groups), for ways that show one thing at a time.
let copies = 0;
// Where a group stands in the file, and its opening tag
function group(svg, id) {
  const m = new RegExp(`<([\\w:]+)\\b[^>]*\\sid="${String(id).replace(/^#/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>`).exec(svg); if (!m) return null; let end = m.index + m[0].length;
  if (!m[0].endsWith('/>')) { const re = new RegExp(`<${m[1]}\\b[^>]*?(/?)>|</${m[1]}>`, 'g'); re.lastIndex = m.index; let deep = 0, q; while ((q = re.exec(svg))) { deep += q[0][1] === '/' ? -1 : q[1] ? 0 : 1; end = re.lastIndex; if (!deep) break; } }
  return { at: m.index, end, tag: m[0] };
}
const put = (svg, at, end, by = '') => svg.slice(0, at) + by + svg.slice(end);
// CSS in a tag, after what it has of its own
const dress = (tag, css, more = '') => tag.replace(/\sstyle="([^"]*)"|(?=\s*\/?>$)/, (m, own) => `${more} style="${[own, css.replace(/"/g, '&quot;')].filter(Boolean).join(';')}"`);
const paint = (svg, vars) => { const css = Object.entries(vars).filter(([, v]) => v).map(([p, v]) => `${p.replace(/^-*/, '--')}:${v}`).join(';'); return css ? svg.replace(/<svg\b[^>]*>/, tag => dress(tag, css)) : svg; };
export const styled = (svg, id, css, more) => { const g = group(svg, id); return g ? put(svg, g.at, g.at + g.tag.length, dress(g.tag, css, more)) : svg; };
// The drawing for one thing. Of the groups that any of them names only its own stay, so a copy is small and shows without a script.
export function drawn(svg, all, own, vars = {}, view) {
  for (const id of all) { const g = !own.includes(id) && group(svg, id); if (g) svg = put(svg, g.at, g.end); }
  if (view) svg = svg.replace(/viewBox="[^"]*"/, `viewBox="${view.join(' ')}"`);
  const k = `n${++copies}-`, used = new Set([...svg.matchAll(/url\(#([^)]+)\)|href="#([^"]+)"/g)].map(m => m[1] || m[2]));
  return paint(svg.replace(/\sid="([^"]+)"/g, (m, id) => used.has(id) ? ` id="${k}${id}"` : '').replace(/url\(#/g, `url(#${k}`).replace(/(href=")#/g, `$1#${k}`).replace(/>\s+</g, '><').replace(/<svg\b/, '<svg aria-hidden="true"'), vars);
}
// The whole drawing in one true state, for the main(data, svg, named) of a way: of its groups (ids) those in `off` are out of sight, and `css` and `vars` say how it looks:
// { off: ["#before"], css: { "#lid": "fill:red" }, vars: { p1: "#8a5527" } }. A picture that holds none of the groups, such as the sign of another choice, stays as it is, and so does a group that another way has named before.
// All ids stay, and what is out of sight goes into <defs>, because a page may <use> it.
export function settled(svg, ids, { off = [], css = {}, vars = {} }, named = '') {
  if (absent(svg, ids).length === ids.length) return svg; const free = id => !named.includes(`"${id}"`);
  for (const [id, own] of Object.entries(css)) if (free(id)) svg = styled(svg, id, own);
  for (const id of new Set(off)) { const g = free(id) && group(svg, id); if (g) svg = put(svg, g.at, g.end, `<defs>${svg.slice(g.at, g.end)}</defs>`); }
  return paint(svg, vars);
}
export const absent = (svg, ids) => ids.filter(id => !group(svg, id));
