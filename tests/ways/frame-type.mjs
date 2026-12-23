// Letters and long words: names, headlines, prices, colors of drawings, and pages in a language the ways do not know.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
export default async ({ ok, dcSoon, few, tmp, root, slash, example, ways, looks }) => {
  const { ratio, resolve, steady, type } = await import(pathToFileURL(root + '/assets/ways/frame.mjs').href), hard = s => s.replace(/\u00a0/g, '~');
  const got = ['desde 65 €', '12 SAR', 'SAR 1 200', 'من 25.500 إلى 35.750 د.أ', '35 دينارًا', '349 kr. for alle', 'Wer kommt ?', '12 TV', 'for 65 people'].map(s => hard(steady(s, false))).join(' | ');
  ok('a price never leaves its currency on the line before', got === 'desde 65~€ | 12~SAR | SAR~1~200 | من 25.500 إلى 35.750~د.أ | 35~دينارًا | 349~kr. for alle | Wer kommt~? | 12 TV | for 65 people', got);
  const flat = looks.map(l => { const r = resolve(l.id), c = x => x[0] === '#' ? x : r.v[x.slice(6, -1)]; return [l.id, ratio(c(r.p[0]), c(r.p[3])), ratio(r.more.stage, c(r.p[3]))]; }).filter(([, n, m]) => n < 2 || m < 1.6);
  ok('dark lines show on the main shape of a drawing and on the ground behind it, in every look', !flat.length && !resolve('quiet').notes.length && resolve({ look: 'quiet', p1: '#101010' }).notes.length === 1, flat.join('\n'));
  const tight = looks.filter(l => type(l, true).lh < 1.25 || l.d.caps && type(l, false, { title: 'Über uns' }).lh < 1.1).map(l => l.id);
  ok('lines of large letters leave room for Arabic tails and for the dots of Ü', !tight.length, tight.join());

  // a language no way knows: one piece to paste, and nothing once it is there
  const put = (name, id, more, look) => { const w = ways.find(x => x.id === id), { from, d } = example(w, 'en', [look]), dir = path.join(tmp, 'type', name); fs.cpSync(from, dir, { recursive: true }); Object.assign(d, typeof more === 'function' ? more(d) : more); fs.writeFileSync(path.join(dir, 'choice.json'), JSON.stringify(d)); return dir; };
  const take = (dir, to = 'out') => dcSoon(['styles', 'take', '1', slash(path.join(dir, 'choice.json')), '--to', slash(path.join(dir, to))]);
  const dir = put('pl', 'cases', { lang: 'pl' }, 'quiet'), first = await take(dir), piece = JSON.parse(`{${/Still in English \(pl\)[^\n]*\n\s*(.+)/.exec(first.out)?.[1] || ''}}`), d = JSON.parse(fs.readFileSync(path.join(dir, 'choice.json'), 'utf8')), w = ways.find(x => x.id === 'cases');
  const whole = Object.keys(w.words.en).every(k => piece.cases?.ui?.[k]) && piece.ui?.where; d.ui = piece.ui; d.cases = { ...d.cases, ...piece.cases }; const one = Object.keys(piece.cases?.ui || {})[0]; fs.writeFileSync(path.join(dir, 'choice.json'), JSON.stringify(d)); const all = await take(dir, 'all'); delete d.cases.ui?.[one]; fs.writeFileSync(path.join(dir, 'choice.json'), JSON.stringify(d)); const last = await take(dir, 'last');
  ok('another language gets every missing word to translate, each one by itself', whole && !/Still in English/.test(all.out) && new RegExp(`"cases": \\{ "ui": \\{ "${one}": [^,]*\\} \\}`).test(last.out), [first, all, last].map(r => r.all).join('\n'));

  // long names and words in a real browser
  const long = o => ({ lang: 'de', brand: 'Fassbinderei & Küferei Oberegger-Hochstrasser', title: 'Regenwasserfässer: Eichendauben tauschen vor Ort', ...o }), pages = [put('page', 'page', d => long({ page: { parts: [{ ...d.page.parts[0], title: 'Dichtheitskontrolle' }, ...d.page.parts.slice(1)] } }), 'letters'), put('route', 'route', long({}), 'workshop'), put('inside', 'inside', long({}), 'friendly')];
  const see = `[document.scrollingElement.scrollWidth-innerWidth>0?'sideways':'',...[...document.querySelectorAll('h1,h2,h3')].filter(h=>h.offsetWidth).flatMap(h=>{const w=document.createTreeWalker(h,4),out=[];for(let n;(n=w.nextNode());)for(const m of n.data.matchAll(/\\p{L}{4,}/gu)){const r=document.createRange();r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);const t=[...r.getClientRects()].filter(q=>q.width>1);if(t.length>1&&t.at(-1).top-t[0].top>5)out.push('torn '+m[0])}return out}),(h=>h&&parseFloat(getComputedStyle(h).fontSize)<(innerWidth<400?18:28)?'small '+getComputedStyle(h).fontSize:'')(document.querySelector('h1'))].filter(Boolean).join()||'good'`;
  const bad = (await few(pages, async p => { const t = await take(p), r = await dcSoon(['try', slash(path.join(p, 'out/index.html')), '--at', '320x640,844x390,1280x800', 'js ' + see]); return /"good"/.test(r.out) && !/sideways|torn |small /.test(r.out.replace(/js .*? {2}->/g, '')) ? '' : t.all + r.all; })).filter(Boolean);
  ok('a long name wraps, no word of a headline is torn, and it stays large on a phone held sideways', !bad.length, bad.join('\n'));
};
