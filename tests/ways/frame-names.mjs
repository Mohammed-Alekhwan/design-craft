// A key is a field only where a field stands. Every name that the client of an example made up (choices, answers, blanks, parts, the field a filter reads) is called name, text, link, to, price ... in turn:
// the file is taken, no new "!" line appears, and the page is the same apart from that name. A place that a way does not describe in "reads" is found here.
import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
const words = ['name', 'text', 'title', 'note', 'link', 'to', 'do', 'price', 'say', 'mark', 'what', 'leg', 'picture', 'example'], keys = o => Object.keys(o || {}), ids = l => (l || []).map(o => o.id);
// the choices apart from what can be chosen: a new name often stands beside an old one, "link": "180"
const made = {
  answer: x => [keys(x.blanks), Object.values(x.blanks).flatMap(b => (b.pick || []).map(o => [].concat(o)[0]))], build: x => [ids(x.choices), x.choices.flatMap(c => ids(c.options))], guide: x => [ids(x.ask), x.ask.flatMap(q => ids(q.answers)), ids(x.names)],
  index: x => [[x.filter.by]], object: x => [keys(x.notes)], today: x => [x.parts.map(p => p.name)],
};
// the kind of a material and the type of a shape are the words of the model, no names. A name stands as a key, as a text of its own, as { name } in a sentence, and in "length.240" and "200 300"
const called = (v, to, all) => Array.isArray(v) ? v.map(q => called(q, to, all)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, q]) => [to[k] ?? k, ['type', 'kind'].includes(k) && !all.includes(k) ? q : called(q, to, all)]))
  : typeof v !== 'string' ? v : to[v] ?? (v.split(/[ .]/).every(s => all.includes(s)) ? v.replace(/[^ .]+/g, s => to[s] ?? s) : v.replace(/\{([^{}]+)\}/g, (m, k) => to[k] ? `{${to[k]}}` : m));
export default async ({ ok, root, ways }) => {
  const { context, misfits, page, picture, resolve, steady, tongue } = await import(pathToFileURL(root + '/assets/ways/frame.mjs').href), bad = []; let n = 0;
  for (const way of ways) for (const lang of ['en', 'ar']) {
    const from = `${root}/assets/ways/${way.id}/example`, d = JSON.parse(fs.readFileSync(`${from}/${lang}.json`, 'utf8')), x = d[way.id]; if (typeof x.model === 'string') x.model = JSON.parse(fs.readFileSync(`${from}/${x.model}`, 'utf8'));
    if (way.id === 'index') { x.filter = { ...x.filter, by: 'shelf' }; for (const i of x.items) { i.shelf = i.kind; delete i.kind; } } d.looks = [{ look: 'quiet', way: way.id }]; const lists = made[way.id]?.(x) || [], all = lists.flat(), pic = picture(d.picture, from), look = resolve(d.looks[0]);
    const make = to => { const f = { ...d, [way.id]: called(x, to, all) }, odd = misfits(f); if (odd.length) return { bad: odd }; const s = steady(f, tongue(f).rtl), no = way.check(s[way.id], { ...context(look, s), pic, from }); return no.length ? { bad: no } : { bad: [], ...page(look, s, pic, { files: true, from }) }; };
    for (const list of lists) for (let names = [...new Set(list)], i = 0; i < names.length; i += words.length) for (let turn = 0; turn < words.length; turn++) {
      // beside it the same page with a name of the same length that means nothing
      const some = names.slice(i, i + words.length), taken = way.id === 'index' ? ['name', 'text', 'price', 'picture', 'example'] : [], to = {}, plain = {}, back = {}; some.forEach((name, k) => { const w = words[(k + turn) % words.length], z = `${'qzjxwkvqzjxwkv'[k]}${'zjqwxvkjqzkvxw'[k]}`.padEnd(w.length, 'q'); if (taken.includes(w)) return; to[name] = w; plain[name] = z; back[z] = w; });
      if (!keys(to).length) continue; n++; const a = make(plain), b = make(to), same = s => s.replace(new RegExp(keys(back).sort((p, q) => q.length - p.length).join('|'), 'g'), z => back[z]), said = r => r.notes.map(same).join('\n'), of = `${way.id} ${lang}, ${Object.entries(to).slice(0, 3).map(e => e.join(' = ')).join(', ')} ...: `;
      if (b.bad.length || a.bad.length) bad.push(of + 'refused: ' + [...b.bad, ...a.bad.map(s => 'plain: ' + s)].slice(0, 2).join(' | ')); else if (said(a) !== said(b)) bad.push(of + b.notes.filter(s => !said(a).includes(s)).join(' | ')); else if (same(a.html) !== b.html) { const [p, q] = [same(a.html), b.html]; let k = 0; while (p[k] === q[k]) k++; bad.push(`${of}...${p.slice(k - 40, k + 60)}... => ...${q.slice(k - 40, k + 60)}...`); }
    }
  }
  { const from = `${root}/assets/ways/answer/example`, d = JSON.parse(fs.readFileSync(from + '/en.json', 'utf8')); d.answer = { say: 'I need {what} coats for {rooms}.', blanks: { what: { label: 'Coats', start: 1, pick: [[1, 90], [2, 160]] }, rooms: { label: 'Rooms', start: 3, pick: [[1, 10], [3, 20]] } }, instead: [{ if: { rooms: 3, what: 2 }, say: 'We come and look first' }] }; const s = steady(d, false), look = resolve({ look: 'quiet', way: 'answer' }), way = look.way, no = way.check(s.answer, context(look, s)); if (no.length) bad.push('a number under the name of a field: ' + no.join(' | ')); }
  ok(`a name the client made up may be the name of a field (${n} files)`, n > 200 && !bad.length, bad.slice(0, 12).join('\n') + `\n${bad.length} of ${n}`);
};
