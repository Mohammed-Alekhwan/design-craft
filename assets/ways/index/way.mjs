// The whole range as one list of names, set like the index of a book.
import { absent, drawn } from '../drawing.mjs';
const n = s => +String(s ?? '').replace(/[\u0660-\u0669]/g, c => c.charCodeAt(0) & 15).replace(/[,\u066c' \u00a0](?=\d{3})/g, '').replace(/\u066b/g, '.').match(/\d+(\.\d+)?/)?.[0] || 0;
// An index files "The Moonstone" under M and «الطلح» under ط.
const lead = /^(the|an?|der|die|das|le|la|les|el|los|las)\s+(?=\S)|^l[’'](?=\S)/i, key = s => s.replace(lead, '').replace(/^ال(?=\S{2})/, ''), plain = c => c.normalize('NFD').replace(/[\u0300-\u036f\u0653-\u0655]/g, '').toUpperCase();

// What the filter offers: the values of one property, or steps of a number. Only what exists is offered, each with its count.
function sorts(x, items, c) {
  const f = x.filter; if (!f) return null; const by = f.by || 'kind', s = f.steps, say = v => by === 'price' ? c.money.replace('{n}', c.num(v)) : String(v);
  const names = s ? [c.t('under', { n: say(s[0]) }), ...s.slice(1).map((v, i) => c.t('between', { a: say(s[i]), b: say(v) })), c.t('from', { n: say(s.at(-1)) })] : f.order || [...new Set(items.map(i => i[by]).filter(Boolean))];
  const of = i => s ? s.filter(v => n(i[by]) >= v).length : names.indexOf(i[by]), all = names.map((name, k) => ({ name, k, n: items.filter(i => of(i) === k).length })).filter(o => o.n);
  return all.length > 1 ? { label: f.label || c.t('sort'), of, all } : null;
}
// Letters for the edge, several on one mark where a letter has few names, never more than seven marks
function marks(items) {
  const g = []; items.forEach((it, i) => { const l = plain([...key(it.name)][0]); g.at(-1)?.l === l ? g.at(-1).n++ : g.push({ l, i, n: 1 }); });
  const out = [], fair = items.length / 7; for (const x of g) { const o = out.at(-1); if (o && (out.length === 7 || Math.abs(o.n + x.n - fair) <= Math.abs(o.n - fair))) { o.to = x.l; o.n += x.n; } else out.push({ from: x.l, to: x.l, i: x.i, n: x.n }); } return out;
}

export default {
  id: 'index', name: { en: 'Everything by name', ar: 'القائمة الكاملة', de: 'Alles beim Namen', fr: 'Tout par son nom', es: 'Todo por su nombre' }, first: false, scripts: [],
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
  cost: 'One line of text for each thing, changed when it is sold or its price changes. One drawing in named groups, or a photo each (they load when needed). Script 5 KB, no library.',
  looks: ['magazine', 'grid', 'quiet', 'boutique', 'poster', 'letters', 'print', 'travel'],
  phone: 'The picture opens under the tapped name, with the sentence and the button for this one thing. The letters stand along the lower edge.',
  without: 'No script: every name with its picture, sentence and price, one under the other; the letters still jump. Reduced motion: nothing glides. Keyboard: every name is a button, Tab shows its picture, the next Tab reaches its button. Listeners hear a list with headings.',
  parts: ['nothing from the kit; type:index-list is its small relative, for a list of links inside a page'],
  words: {
    en: { sort: 'Kind', all: 'All', letters: 'Letters', shown: '{n} of {all} shown', under: 'Under {n}', between: '{a} to {b}', from: '{n} and more', prices: 'The prices are examples.', want: 'I would like: {x}' },
    ar: { sort: 'النوع', all: 'الكل', letters: 'الحروف', shown: 'المعروض: {n} من {all}', under: 'أقل من {n}', between: 'من {a} إلى {b}', from: '{n} فأكثر', prices: 'الأسعار أمثلة.', want: 'أريد: {x}' },
    de: { sort: 'Art', all: 'Alle', letters: 'Buchstaben', shown: '{n} von {all} zu sehen', under: 'Unter {n}', between: '{a} bis {b}', from: '{n} und mehr', prices: 'Die Preise sind Beispiele.', want: 'Ich möchte: {x}' },
    fr: { sort: 'Genre', all: 'Tout', letters: 'Lettres', shown: '{n} sur {all} affichés', under: 'Moins de {n}', between: 'De {a} à {b}', from: '{n} et plus', prices: 'Les prix sont des exemples.', want: 'Je voudrais : {x}' },
    es: { sort: 'Tipo', all: 'Todo', letters: 'Letras', shown: '{n} de {all} a la vista', under: 'Menos de {n}', between: 'De {a} a {b}', from: '{n} o más', prices: 'Los precios son ejemplos.', want: 'Quisiera: {x}' },
  },
  data: `"index": { "filter": { "label": "Shelf" }, "items": [
   { "name": "The Moonstone", "detail": "Wilkie Collins, 1925", "price": "£12", "kind": "Dark and strange", "text": "one honest sentence, about 15 words", "show": ["#gem"], "p1": "#4f3a6e" } ] }
  Picture of a thing: "picture": "file.jpg"; or "show": groups of the main SVG that only this one has (groups nobody names stay for all), with "p1" to "p4" for its own colors ("view": [x, y, width, height] beside "items" shows a part of the drawing). Without either, its first letter stands there large.
  Sorted by name, without The, Der, La or ال; "sort": false keeps your order. Letters appear at the edge from 21 sorted names on.
  filter: "by" is "kind" unless you say otherwise ("price", "year" ...); numbers take "steps": [5, 10], words an "order" if it matters. Only what exists is offered, with its count, so no choice leads to an empty page. "example": true marks prices that are not confirmed.`,
  check(x, { pic }) {
    const bad = [], s = x.items || []; if (s.length < 8) bad.push('"index" needs "items": twelve or more things with a name (eight for a preview)');
    s.forEach((i, k) => { if (!i.name) bad.push(`"index": item ${k + 1} has no name`); else if (!i.detail && !i.price) bad.push(`"index": ${i.name} has neither a detail nor a price`); });
    const twice = s.map(i => i.name).find((v, k, a) => v && a.indexOf(v) !== k); if (twice) bad.push(`"index": ${twice} stands there twice`);
    const ids = [...new Set(s.flatMap(i => i.show || []))]; if (ids.length && !pic?.svg) bad.push('"index": "show" needs a "picture" as SVG with named groups'); else for (const id of absent(pic?.svg || '', ids)) bad.push(`"index": there is no ${id} in the picture`);
    const f = x.filter; if (f && !f.steps) { const v = new Set(s.map(i => i[f.by || 'kind'])); if (v.has(undefined)) bad.push(`"index": the filter needs "${f.by || 'kind'}" on every item`); if (v.size > 6) bad.push('"index": more than six kinds are a second list; join some'); }
    return bad;
  },
  html(c) {
    const { d, data, esc, t, btn, pic, load, locale, money } = c, num = v => new Intl.NumberFormat(locale).format(v), sort = data.sort !== false, order = new Intl.Collator(c.lang, { numeric: true });
    const items = sort ? [...data.items].sort((a, b) => order.compare(key(a.name), key(b.name))) : data.items, all = [...new Set(items.flatMap(i => i.show || []))], f = sorts(data, items, { t, money, num }), m = sort && items.length > 20 ? marks(items) : [];
    const see = i => i.picture ? load(i.picture) : pic?.svg && (i.show || i.p1) ? drawn(pic.svg, all, i.show || [], { p1: i.p1, p2: i.p2, p3: i.p3, p4: i.p4 }, data.view) : `<b class="d" aria-hidden="true">${esc([...key(i.name)][0])}</b>`;
    const title = s => { const a = lead.exec(s); return a ? `<span>${esc(a[0].trim())}</span>${/\s$/.test(a[0]) ? ' ' : ''}${esc(s.slice(a[0].length))}` : esc(s); };
    return `<section class="way index${m.length ? ' lettered' : ''}" id="way" data-way="index" style="--rows:${items.length}">
<div class="head"><h1>${esc(d.title)}</h1><p class="text">${esc(d.text)}${data.example ? ` ${esc(t('prices'))}` : ''}</p></div>
${f ? `<fieldset class="sift"><legend>${esc(f.label)}</legend>${[{ name: t('all'), k: '', n: items.length }, ...f.all].map(o => `<label><input type="radio" name="sift" value="${o.k}"${o.k === '' ? ' checked' : ''}><span>${esc(o.name)} <b>${num(o.n)}</b></span></label>`).join('')}</fieldset>` : ''}
${m.length ? `<nav class="tabs" aria-label="${esc(t('letters'))}">${m.map(o => `<a href="#name-${o.i + 1}">${esc(o.from === o.to ? o.from : `${o.from}–${o.to}`)}</a>`).join('')}</nav>` : ''}
<ol>${items.map((i, k) => `
<li style="--i:${k + 3}"${f ? ` data-sort="${f.of(i)}"` : ''}><div class="row" id="name-${k + 1}"><h2>${title(i.name)}</h2><p><span>${esc(i.detail || '')}</span><b>${esc(i.price || '')}</b></p></div>
<div class="more"><figure>${see(i)}</figure><p class="what" aria-hidden="true">${esc(i.name)}</p><div class="note">${i.text ? `<p>${esc(i.text)}</p>` : ''}${data.example && i.price ? `<p class="ex">${esc(i.price)} (${esc(t('example'))})</p>` : ''}</div>${btn(d.action, ` data-order aria-label="${esc(`${d.action}: ${i.name}`)}"`)}</div></li>`).join('')}
</ol>
</section>`;
  },
};
