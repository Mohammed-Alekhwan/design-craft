// The price row under the first screen, in a language without spaces and on a phone held sideways, and the color that a step or an option gives a group.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
export default async ({ ok, dcSoon, tmp, root, slash, example, ways }) => {
  const { dye } = await import(pathToFileURL(root + '/assets/ways/drawing.mjs').href), dyed = s => dye(s, ['#a']).replace(/ style="([^:]+):var\(--dye,([^)]*)\)"/g, '!$1:$2');
  const got = ['<g id="a"><rect fill="red"/><rect fill="none" stroke="black"/><g fill="red"><path/></g></g>', '<g id="a" fill="blue"><rect/><rect fill="red"/></g>', '<g id="a"><rect/><rect fill="red"/></g>', '<g id="a"><path stroke="gold"/><path stroke="red"/></g>'].map(dyed).join('\n');
  ok('a new color reaches the shapes painted like the first of their group, and nothing else', got === '<g id="a"><rect fill="red"!fill:red/><rect fill="none" stroke="black"/><g fill="red"!fill:red><path/></g></g>\n<g id="a" fill="blue"!fill:blue><rect/><rect fill="red"/></g>\n<g id="a"!fill:><rect/><rect fill="red"/></g>\n<g id="a"><path stroke="gold"!stroke:gold/><path stroke="red"/></g>', got);

  const dir = path.join(tmp, 'prices'), { from, d } = example(ways.find(w => w.id === 'story'), 'en', ['magazine']); fs.cpSync(from, dir, { recursive: true });
  const page = async (name, more) => { fs.writeFileSync(path.join(dir, name + '.json'), JSON.stringify({ ...d, ...more })); const t = await dcSoon(['styles', 'take', '1', slash(path.join(dir, name + '.json')), '--to', slash(path.join(dir, name))]); return [t, slash(path.join(dir, name, 'index.html'))]; };
  const rows = "js (q => q.map(e => [...new Set(Array.from(e.getClientRects(), r => Math.round(r.top)))].length).join('') + ' in ' + new Set(q.map(e => Math.round(e.parentElement.getBoundingClientRect().top))).size)([...document.querySelectorAll('.items span')].map(e => { const r = document.createRange(); r.selectNodeContents(e); r.parentElement = e.parentElement; return r; }))";
  const [[t1, ja], [t2, en]] = await Promise.all([page('ja', { lang: 'ja', title: '割れた茶碗は、金の線でもう一度使えます', items: [['小さな欠け', '4,400円'], ['ひび止め', '5,500円から'], ['割れ（三片まで）', '13,200円から'], ['銀粉仕上げ', '1,100円引き']] }), page('en', {})]);
  const [a, b] = await Promise.all([[ja, '390x844,1024x768'], [en, '390x844,844x390']].map(([p, at]) => dcSoon(['try', p, '--at', at, rows]))), said = [a, b].flatMap(r => [...r.out.matchAll(/-> "([^"]*)"/g)].map(m => m[1])).join(' | ');
  ok('price names stay whole, also in Japanese; four short prices stand in one row where they fit, else two and two', said === '1111 in 2 | 1111 in 1 | 1111 in 2 | 1111 in 1', [said, t1.all, t2.all, a.all, b.all].join('\n'));
};
