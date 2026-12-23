// Shared by every way: a drawing on the page color, French marks, and the header of the look inside a way.
import { pathToFileURL } from 'node:url';
export default async ({ ok, root, ways, looks }) => {
  const { context, page, ratio, resolve } = await import(pathToFileURL(root + '/assets/ways/frame.mjs').href);
  const gone = looks.map(l => { const r = resolve(l.id), c = x => x[0] === '#' ? x : r.v[x.slice(6, -1)], on = r.more.behind; return [l.id, ratio(c(r.p[3]), on === 'transparent' ? r.v.paper : on)]; }).filter(([, n]) => n < 1.5);
  ok('the dark lines of a drawing show in every look, also where it stands on the page', !gone.length, gone.join('\n'));
  const loose = ways.flatMap(w => Object.entries(context(resolve({ look: 'quiet', way: w.id }), { title: 'Combien ?', lang: 'fr' }).words).filter(([, s]) => / [:;?!»]|« /.test(s)).map(([k, s]) => `${w.id} ${k}: ${s}`));
  ok('French: no colon and no question mark falls to the start of a line', !loose.length, loose.join('\n'));
  const spread = page(resolve({ look: 'grid', way: 'page' }), { brand: 'B', title: 'T', menu: ['One', 'Two'], items: [], page: { parts: [] } }, null).html, desk = page(resolve({ look: 'grid', way: 'answer' }), { brand: 'B', title: 'T', text: '', action: 'A', menu: ['One', 'Two'], answer: { say: '{a}', blanks: { a: { label: 'A', pick: ['x', 'y'] } }, instead: [{ say: 'Yes' }] } }, null).html;
  ok('look grid: the menu stands in the columns of its own page, and at the edge over a way', /nav a\{flex:1\}/.test(spread) && !/nav a\{flex:1\}|\.desk header\{display:grid/.test(desk));
};
