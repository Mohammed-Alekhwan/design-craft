// The whole range as one list of names, set like the index of a book.
import { absent, colors, common, drawn, settled } from '../drawing.mjs';
import { run } from '../hours.mjs';
const { article, filed, marks } = run('index/marks.js'), shows = i => [].concat(i.show || []).map(s => '#' + String(s).replace(/^#/, '')), groups = x => [...new Set(x.items.flatMap(shows))];

// What the filter offers: the values of one property, or steps of a number. Only what exists is offered, each with its count.
function sorts(x, items, c) {
  const f = x.filter; if (!f) return null; const by = f.by || 'kind', s = f.steps, say = v => by === 'price' ? c.money(v) : String(v), has = i => String((by === 'price' ? c.asPrice(i.price) : i[by]) ?? '');
  const names = s ? [c.t('under', { n: say(s[0]) }), ...s.slice(1).map((v, i) => c.t('between', { a: say(s[i]), b: say(v) })), c.t('from', { n: say(s.at(-1)) })] : f.order?.length ? f.order.map(String) : [...new Set(items.map(has).filter(Boolean))];
  // "on request" is no number and belongs to no step; what is free belongs to the lowest
  const step = v => { const n = typeof v === 'number' ? v : c.read(by === 'price' ? c.cost(v) : v) || (/\bfree\b|gratis|gratuit|kostenlos|مجان/i.test(v) ? 0 : ''); return n === '' ? '' : names[s.filter(k => n >= k).length]; }, of = i => s ? step(by === 'price' && typeof i.cost === 'number' ? i.cost : i[by]) : has(i);
  // "8 / 10 / 12 €", "was 60, now 40": which number counts is a guess, so it is said
  // two numbers, one without its currency ("85p", "on request, 3 weeks") or with another one (99¢), thousands as a word (850 ألف, £450k), or "Gr. 38 120 €", which may be 120 or 38,120
  const sign = c.money(1).replace(/[\d\s.,\u0660-\u0669\u06f0-\u06f9\u200e\u200f]/g, ''), vague = p => !/^\D*\d+\s?€\s?\d\d(?!\d)\D*$/.test(p) && c.amounts(p) > 1 || /[\p{L}°#][.:]?\s?[\d\u0660-\u0669\u06f0-\u06f9]{1,2}[ \u00a0\u202f][\d\u0660-\u0669\u06f0-\u06f9]{3}(?![\d\u0660-\u0669\u06f0-\u06f9])/u.test(sign ? p.split(sign).join('  ') : p)
    || /[\d\u0660-\u0669\u06f0-\u06f9][ \u00a0\u202f]?(?:k|m|bn|mio|mil|million\p{L}*|mrd|rb|ribu|jt|juta|тыс|млн|ألف|الف|آلاف|الاف|مليون|ملايين|هزار|میلیون|lakh|crore|bin|milyon|tis|tys|mln|tkr|nghìn|triệu)(?!\p{L})/iu.test(p) || sign && (p.match(/\p{Sc}|¢/gu) || []).some(x => !sign.includes(x)) || sign && c.amounts(p) && /\p{L}/u.test(p) && c.cost(p) === p && !p.includes(sign);
  const unsure = s && by === 'price' ? items.filter(i => typeof i.cost !== 'number' && typeof i.price === 'string' && vague(i.price)) : []; if (unsure.length) c.note(`the filter takes one number out of each price: ${[...new Set(unsure.map(i => `"${i.price}" counts as ${c.read(c.cost(i.price)) || 'nothing'}`))].join(', ')}. Where that is not the price it starts from, give the item that price as a number beside "price", such as "cost": 8`);
  const all = names.map(name => ({ name, n: items.filter(i => of(i) === name).length })).filter(o => o.n), out = items.filter(i => !names.includes(of(i))), some = all.length > 1;
  if (!some || out.length) c.note(some ? `the filter leaves out ${out.map(i => `"${i.name}"`).join(', ')}, seen only under "${c.t('all')}": ${s ? `no number in "${by}"` : 'their kind is not in its "order"'}` : 'the filter has fewer than two choices, so it is left out');
  return some ? { label: f.label || c.t('sort'), of, all } : null;
}

export default {
  id: 'index', name: { en: 'Everything by name', ar: 'القائمة الكاملة', de: 'Alles beim Namen', fr: 'Tout par son nom', es: 'Todo por su nombre' }, first: false, scripts: ['index/marks.js'], keep: () => undefined,
  line: {
    en: 'The whole range stands there as one list of large names, like the index of a good book. Whichever name one points at shows its picture, its story and its price.',
    ar: 'كل ما لديكم في قائمة واحدة بأسماء كبيرة كفهرس كتاب جيد، وكل اسم يشير إليه الزائر يُظهر صورته وقصته وسعره.',
    de: 'Ihr ganzes Angebot steht da als eine Liste großer Namen, wie das Register eines guten Buches. Zu jedem Namen, auf den man zeigt, erscheinen sein Bild, seine Geschichte und sein Preis.',
    fr: 'Toute votre offre tient en une liste de grands noms, comme l’index d’un bon livre. Chaque nom que l’on pointe montre son image, son histoire et son prix.',
    es: 'Toda su oferta aparece como una lista de nombres grandes, como el índice de un buen libro. Cada nombre que se señala muestra su imagen, su historia y su precio.',
  },
  answers: 'What do you have?', fits: ['shop', 'place', 'work', 'site', 'event'],
  needs: 'twelve or more things whose names already mean something to the visitor (eight are enough for a preview)',
  not: ['fewer than eight things: show them all with their pictures', 'names that say nothing, such as model numbers', 'things people choose by eye alone: clothes, flowers, tiles', 'hundreds of things: they need a search and pages of their own'],
  asks: {
    en: 'The list as you keep it: name, one detail, price, and one honest sentence about each. A photo each, or we draw them.',
    ar: 'القائمة كما هي عندكم: الاسم ومعلومة واحدة والسعر وجملة صادقة عن كل صنف. وصورة لكل صنف أو نرسمها نحن.',
    de: 'Die Liste, wie Sie sie führen: Name, eine Einzelheit, Preis und zu jedem ein ehrlicher Satz. Dazu je ein Foto, oder wir zeichnen sie.',
    fr: 'La liste telle que vous la tenez : nom, un détail, prix et une phrase honnête sur chacun. Une photo pour chacun, ou nous les dessinons.',
    es: 'La lista tal como la lleva: nombre, un detalle, precio y una frase sincera sobre cada cosa. Una foto de cada una, o las dibujamos.',
  },
  cost: 'One line of text for each thing, changed when it is sold or its price changes. One drawing in named groups, or a photo each (they load when needed). Script 10 KB, nothing else is loaded.',
  looks: ['magazine', 'grid', 'quiet', 'boutique', 'poster', 'letters', 'print', 'travel'],
  phone: 'The picture opens under the tapped name, with the sentence and the button for this one thing. The letters stand along the lower edge.',
  without: 'No script: every name with its picture, sentence and price, one under the other; the letters still jump. Reduced motion: nothing glides. Keyboard: every name is a button, Tab shows its picture, the next Tab reaches its button. Listeners hear a list with headings.',
  words: {
    en: { sort: 'Kind', all: 'All', letters: 'Letters', shown: '{n} of {all} shown', under: 'Under {n}', between: '{a} to {b}', from: '{n} and more', want: 'I would like: {x}' },
    ar: { sort: 'النوع', all: 'الكل', letters: 'الحروف', shown: 'المعروض: {n} من {all}', under: 'أقل من {n}', between: 'من {a} إلى {b}', from: '{n} فأكثر', want: 'أريد: {x}' },
    de: { sort: 'Art', all: 'Alle', letters: 'Buchstaben', shown: '{n} von {all} zu sehen', under: 'Unter {n}', between: '{a} bis {b}', from: '{n} und mehr', want: 'Ich möchte: {x}' },
    fr: { sort: 'Genre', all: 'Tout', letters: 'Lettres', shown: '{n} sur {all} affichés', under: 'Moins de {n}', between: 'De {a} à {b}', from: '{n} et plus', want: 'Je voudrais : {x}' },
    es: { sort: 'Tipo', all: 'Todo', letters: 'Letras', shown: '{n} de {all} a la vista', under: 'Menos de {n}', between: 'De {a} a {b}', from: '{n} o más', want: 'Quisiera: {x}' },
  },
  data: `"index": { "filter": { "label": "Shelf" }, "items": [
   { "name": "The Moonstone", "detail": "Wilkie Collins, 1925", "price": "£12", "kind": "Dark and strange", "text": "one honest sentence, about 15 words", "show": ["#gem"], "p1": "#4f3a6e" } ] }
  Picture of a thing: "picture": "file.jpg"; or "show": groups of the main SVG that only this one has (groups nobody names stay for all), with "p1" to "p4" for its own colors ("view": [x, y, width, height] beside "items" shows a part of the drawing). Without either, its first letter stands there large.
  Sorted by name, without The, Der, La or ال; "sort": false keeps your order. Letters appear at the edge from 21 sorted names on.
  filter: "by" is "kind" unless you say otherwise ("price", "year" ...); numbers take "steps": [5, 10], words an "order" if it matters. Only what exists is offered, with its count, so no choice leads to an empty page. A price with two numbers ("40 to 60 €") counts as its first; the tool says so, and "cost": 40 beside "price" settles it.`,
  reads: { '': 'filter items sort view', filter: 'by label steps order', items: 'name detail price cost kind text show picture p1 p2 p3 p4 *' },
  sums: x => [...(x.filter?.by === 'price' ? [].concat(x.filter.steps || []) : []), ...[].concat(x.items || []).map(i => i.price)],
  check(x, { pic }) {
    const bad = [], s = [].concat(x.items || []); if (s.length < 8) bad.push('"index" needs "items": twelve or more things with a name (eight for a preview)');
    s.forEach((i, k) => { if (!i.name) bad.push(`"index": item ${k + 1} has no name`); else if (!i.detail && !i.price && i.price !== 0) bad.push(`"index": ${i.name} has neither a detail nor a price`); if (i.picture && typeof i.picture !== 'string') bad.push(`"index": "picture" of ${i.name} takes one file, here stands ${JSON.stringify(i.picture)}`); });
    const twice = s.map(i => i.name).find((v, k, a) => v && a.indexOf(v) !== k); if (twice) bad.push(`"index": ${twice} stands there twice`);
    const ids = groups({ items: s }); if (ids.length && !pic?.svg) bad.push('"index": "show" needs a "picture" as SVG with named groups'); else for (const id of absent(pic?.svg || '', ids)) bad.push(`"index": there is no ${id} in the picture`);
    if (x.view && !(Array.isArray(x.view) && x.view.length === 4 && !x.view.some(isNaN))) bad.push('"index": "view" needs four numbers: [x, y, width, height]');
    const f = x.filter, n = f?.steps; if (n && !(Array.isArray(n) && n.length && n.every((v, i) => typeof v === 'number' && !(v <= n[i - 1])))) bad.push('"index": the filter needs "steps" as a list of numbers from small to large, without quotes or currency: [5, 10]'); if (f?.order && !Array.isArray(f.order)) bad.push('"index": the filter needs "order" as a list, such as ["Love", "Sea"]');
    if (f && !n) { const v = new Set(s.map(i => i[f.by || 'kind'])); if (v.has(undefined)) bad.push(`"index": the filter needs "${f.by || 'kind'}" on every item`); if (v.size > 6) bad.push('"index": more than six kinds are a second list; join some'); }
    return bad;
  },
  main(x, svg) { const ids = groups(x), one = x.items.find(i => i.show); return settled(svg, ids, { off: ids.filter(id => !shows(one).includes(id)), vars: colors(one || {}) }); },
  html(c) {
    const { d, data, esc, t, btn, pic, load, number: num, tag, asPrice, note } = c, cost = i => String(asPrice(i.price) ?? ''), sort = data.sort !== false, order = new Intl.Collator(c.lang, { numeric: true });
    const items = sort ? [...data.items].sort((a, b) => order.compare(filed(String(a.name)), filed(String(b.name)))) : data.items, all = groups(data), f = sorts(data, items, c), m = sort && items.length > 20 ? marks(items.map(i => String(i.name)), c.locale) : [];
    // what the filter sorts by is a field as well, whatever its name, so the fields of an item are looked at here
    const takes = [...new Set(['name', 'detail', 'price', 'kind', 'text', 'show', 'picture', 'p1', 'p2', 'p3', 'p4', 'example', 'cost', data.filter?.by])].filter(Boolean), odd = [...new Set(items.flatMap(Object.keys))].filter(k => !takes.includes(k) && !/^[_$/#]/.test(k)); if (odd.length) note(`nothing reads ${odd.map(k => `"${k}"`).join(', ')} in "index" at "items", which takes ${takes.join(', ')}`);
    const twice = items.filter(i => i.picture && shows(i).length); if (twice.length) note(`"index": ${twice.map(i => `"${i.name}"`).join(', ')} ${twice.length > 1 ? 'have' : 'has'} a "picture" and "show": the page shows the "picture"`);
    const left = all.length && pic?.svg ? common(pic.svg, all).filter(id => !JSON.stringify(d).includes(`"${id}"`)) : []; if (left.length) note(`no item names ${left.join(', ')}, so it stands in every picture: right for a part they share, wrong for a thing that is gone`);
    const see = i => i.picture ? load(i.picture) : pic?.svg && (i.show || i.p1) ? drawn(pic.svg, all, shows(i), colors(i), data.view) : `<b class="d" aria-hidden="true">${esc([...filed(String(i.name))][0])}</b>`;
    const title = n => { const s = String(n), a = article.exec(s); return a ? `<span>${esc(a[0].trim())}</span>${/\s$/.test(a[0]) ? ' ' : ''}${esc(s.slice(a[0].length))}` : esc(s); };
    return `<section class="way index${m.length ? ' lettered' : ''}" id="way" data-way="index">
<div class="head"><h1>${esc(d.title)}</h1><p class="text">${esc(d.text)}</p></div>
${f ? `<fieldset class="sift"><legend>${esc(f.label)}</legend>${[{ name: t('all'), n: items.length }, ...f.all].map((o, k) => `<label><input type="radio" name="sift" value="${k ? esc(o.name) : ''}"${k ? '' : ' checked'}><span>${esc(o.name)} <b>${num(o.n)}</b></span></label>`).join('')}</fieldset>` : ''}
${m.length ? `<nav class="tabs" aria-label="${esc(t('letters'))}">${m.map(o => `<a href="#name-${o.i + 1}">${esc(o.label)}</a>`).join('')}</nav>` : ''}
<ol>${items.map((i, k) => `
<li${f?.of(i) ? ` data-sort="${esc(f.of(i))}"` : ''}><div class="row"><h2 id="name-${k + 1}">${title(i.name)}</h2><p>${i.detail ? `<span>${esc(i.detail)}</span>` : ''}${cost(i) ? `<b>${`${tag(i, cost(i))} ${esc(cost(i))}`.trim()}</b>` : ''}</p></div>
<div class="more"><figure>${see(i)}</figure><div class="note">${i.text ? `<p>${esc(i.text)}</p>` : ''}</div>${btn(d.action, ` data-order aria-label="${esc(`${d.action}: ${i.name}`)}"`)}</div></li>`).join('')}
</ol>
</section>`;
  },
};
