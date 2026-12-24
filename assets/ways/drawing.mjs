// Pieces of the client's drawing (SVG in named groups), for ways that show one thing at a time.
let copies = 0;
// Where a group stands in the file, and its opening tag
export function group(svg, id) {
  const m = new RegExp(`<([\\w:]+)\\b[^>]*\\sid="${String(id).replace(/^#/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>`).exec(svg); if (!m) return null; let end = m.index + m[0].length;
  if (!m[0].endsWith('/>')) { const re = new RegExp(`<${m[1]}\\b[^>]*?(/?)>|</${m[1]}>`, 'g'); re.lastIndex = m.index; let deep = 0, q; while ((q = re.exec(svg))) { deep += q[0][1] === '/' ? -1 : q[1] ? 0 : 1; end = re.lastIndex; if (!deep) break; } }
  return { at: m.index, end, tag: m[0] };
}
const put = (svg, at, end, by = '') => svg.slice(0, at) + by + svg.slice(end);
// CSS in a tag, after what it has of its own
export const dress = (tag, css, more = '') => tag.replace(/\sstyle="([^"]*)"|(?=\s*\/?>$)/, (m, own) => `${more} style="${[own, css.replace(/"/g, '&quot;')].filter(Boolean).join(';')}"`);
const paint = (svg, vars) => { const css = Object.entries(vars).filter(([, v]) => v).map(([p, v]) => `${p.replace(/^-*/, '--')}:${v}`).join(';'); return css ? svg.replace(/<svg\b[^>]*>/, tag => dress(tag, css)) : svg; };
export const styled = (svg, id, css, more) => { const g = group(svg, id); return g ? put(svg, g.at, g.at + g.tag.length, dress(g.tag, css, more)) : svg; };
// Gives groups a color that can change: --dye, set on the group. It colors the shapes painted like the first one in it, or the lines where nothing
// is filled; a dark edge or a light keeps its own.
const own = (tag, kind) => new RegExp(`[\\s";]${kind}(?:="|:\\s*)([^";]+)`).exec(tag)?.[1];
export function dye(svg, ids) {
  const shape = /^(path|rect|circle|ellipse|polygon|polyline|line|text|use)$/, tags = /<(\/?)([\w:]+)\b[^>]*?(\/?)>/g;
  for (const id of new Set(ids)) for (const kind of ['fill', 'stroke']) {
    const g = group(svg, id); if (!g) break; const all = svg.slice(g.at, g.end), open = ['']; let first;
    for (const [tag, shut, name, alone] of all.matchAll(tags)) { if (shut) { open.pop(); continue; } const c = own(tag, kind) ?? open.at(-1); if (shape.test(name) && c !== 'none' && (c || kind === 'fill' && !own(tag, 'stroke'))) { first = c; break; } if (!alone) open.push(c); }
    if (first == null) continue; svg = put(svg, g.at, g.end, all.replace(tags, (tag, shut, name, alone, at) => !shut && (first ? own(tag, kind) === first : !at) ? dress(tag, `${kind}:var(--dye,${first})`) : tag)); break;
  }
  return svg;
}
// The drawing a second time in the same page: every id gets "by" in front of it, so that no copy points into another one, and listeners do not hear it again
export const again = (svg, by) => svg.replace(/(\s)id="/g, `$1id="${by}`).replace(/url\(#/g, `url(#${by}`).replace(/(href=")#/g, `$1#${by}`).replace(/<svg\b(?![^>]*aria-hidden)/, '<svg aria-hidden="true"');
// Drawing programs give their colors in a <style> of the file, and every file calls them .st0 or .cls-1: in one page the last file would win. Each keeps its own.
export const alone = (svg, by) => !/<style/i.test(svg) ? svg : svg.replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/gi, (m, a, css, z) => a + css.replace(/([^{}]*)\{/g, (m, sel) => /^\s*(@|from\b|to\b|[\d.]+%)/.test(sel) ? m : sel.replace(/([.#])(-?[a-z_][\w-]*)/gi, `$1${by}$2`).replace(/(^|,)(\s*)(?=[a-z*])/gi, `$1$2:where([data-of="${by}"]) `) + '{') + z)
  .replace(/(\sclass=")([^"]*)"/g, (m, a, names) => `${a}${names.trim().split(/\s+/).map(n => by + n).join(' ')}"`).replace(/<svg\b/, `<svg data-of="${by}"`);
// The colors of the look that one thing has for itself
export const colors = ({ p1, p2, p3, p4 }) => ({ p1, p2, p3, p4 });
// The drawing for one thing. Of the groups that any of them names only its own stay, so a copy is small and shows without a script.
export function drawn(svg, all, own, vars = {}, view) {
  for (const id of all) { const g = !own.includes(id) && group(svg, id); if (g) svg = put(svg, g.at, g.end); }
  if (view) svg = svg.replace(/viewBox="[^"]*"/, `viewBox="${view.join(' ')}"`);
  const used = new Set([...svg.matchAll(/url\(#([^)]+)\)|href="#([^"]+)"/g)].map(m => m[1] || m[2]));
  return paint(again(svg.replace(/\sid="([^"]+)"/g, (m, id) => used.has(id) ? m : ''), `n${++copies}-`).replace(/>\s+</g, '><'), vars);
}
// The whole drawing in one true state, for the main(data, svg, named) of a way: of its groups (ids) those in `off` are out of sight, and `css` and `vars` say how it looks:
// { off: ["#before"], css: { "#lid": "--dye:red" }, vars: { p1: "#8a5527" } }. A picture that holds none of the groups, such as the sign of another choice, stays as it is, and so does a group that another way has named before.
// All ids stay, and what is out of sight goes into <defs>, because a page may <use> it.
export function settled(svg, ids, { off = [], css = {}, vars = {} }, named = '') {
  if (absent(svg, ids).length === ids.length) return svg; const free = id => !named.includes(`"${id}"`);
  for (const [id, own] of Object.entries(css)) if (free(id)) svg = styled(svg, id, own);
  for (const id of new Set(off)) { const g = free(id) && group(svg, id); if (g) svg = put(svg, g.at, g.end, `<defs>${svg.slice(g.at, g.end)}</defs>`); }
  return paint(svg, vars);
}
// the name of a group as a pattern: Figma writes "beans (1)"
export const named = id => String(id).replace(/^#/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const absent = (svg, ids) => ids.filter(id => !group(svg, id));
// Groups that have a name but are none of these, nor inside or around one: they stay in every copy
export function common(svg, ids) {
  svg = svg.replace(/<(defs|symbol|clipPath|mask|pattern)\b[\s\S]*?<\/\1>/g, ''); const own = ids.map(id => group(svg, id)).filter(Boolean);
  return [...svg.matchAll(/<g\b[^>]*?\sid="([^"]+)"/g)].map(m => '#' + m[1]).filter(id => { const g = group(svg, id); return !own.some(o => o.at < g.end && g.at < o.end); });
}
