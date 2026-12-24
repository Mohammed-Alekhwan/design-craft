// A few questions, one answer: the whole range stands as a wall of names, and every answer takes some of them away.
import fs from 'node:fs'; import { again, named } from '../drawing.mjs';
// The table of what suits whom is read by one piece of way.js, here for the check and in the browser for the visitor.
const { sift, suits: set } = new Function('Way', fs.readFileSync(new URL('./way.js', import.meta.url), 'utf8') + ';return Way')({ define() {} });
// Every way through the questions, as a visitor would go: a question that changes nothing is left out.
function paths(x, a = {}, out = []) { const r = sift(x, a); if (!r.next) out.push({ a, r }); else r.next.answers.forEach((w, i) => paths(x, { ...a, [r.next.id]: i }, out)); return out; }
// what was answered on such a way, in words
const told = (x, p) => x.ask.filter(q => p.a[q.id] != null).map(q => q.answers[p.a[q.id]].say).join(' / ');

const words = {
  en: { rest: 'The others', press: 'Press a name to read about it', left: '{n} of {all} left', gone: 'Not for you', near: 'Close behind', still: 'Also in the running', change: 'Change this answer', again: 'Start again with all {n}', back: 'Back', why: 'Because you {list}.', but: 'But you {list}.', closest: 'Nothing we have fits every answer. This comes closest.', not: 'Not the one for you.', for: 'For you if you {list}.', all: 'All {n} at a glance', want: 'I would like the {name} ({price}).' },
  ar: { rest: 'البقية', press: 'اضغط أي اسم لتقرأ عنه', left: 'بقي {n} من {all}', gone: 'لا تناسبك', near: 'الأقرب بعده', still: 'ما زالت معنا', change: 'غيّر هذا الجواب', again: 'من البداية بكل الأسماء ({n})', back: 'رجوع', why: 'لأنك {list}.', but: 'لكنك {list}.', closest: 'لا يوجد عندنا ما يوافق كل أجوبتك، وهذا أقربها.', not: 'ليس الأنسب لك.', for: 'لك إن كنت {list}.', all: 'الأسماء كلها ({n})', want: 'أريد {name} ({price}).' },
  de: { rest: 'Die anderen', press: 'Auf einen Namen drücken, um mehr zu lesen', left: 'Noch {n} von {all}', gone: 'Nichts für Sie', near: 'Knapp dahinter', still: 'Noch im Rennen', change: 'Diese Antwort ändern', again: 'Von vorn mit allen {n}', back: 'Zurück', why: 'Weil Sie {list}.', but: 'Dagegen spricht, dass Sie {list}.', closest: 'Nichts passt zu allen Antworten. Das hier kommt am nächsten.', not: 'Nicht das Richtige für Sie.', for: 'Für Sie, wenn Sie {list}.', all: 'Alle {n} auf einen Blick', want: 'Ich hätte gern {name} ({price}).' },
  fr: { rest: 'Les autres', press: 'Touchez un nom pour en savoir plus', left: 'Il en reste {n} sur {all}', gone: 'Pas pour vous', near: 'Juste derrière', still: 'Encore en lice', change: 'Changer cette réponse', again: 'Recommencer avec les {n}', back: 'Retour', why: 'Parce que vous {list}.', but: 'Mais vous {list}.', closest: 'Rien ne correspond à toutes vos réponses. Voici le plus proche.', not: 'Pas le bon choix pour vous.', for: 'Pour vous si vous {list}.', all: 'Les {n} d’un coup d’œil', want: 'Je voudrais {name} ({price}).' },
  es: { rest: 'Los demás', press: 'Pulsar un nombre para leer más', left: 'Quedan {n} de {all}', gone: 'No encajan', near: 'Muy cerca', still: 'Siguen en juego', change: 'Cambiar esta respuesta', again: 'Empezar de nuevo con los {n}', back: 'Volver', why: 'Porque {list}.', but: 'Pero {list}.', closest: 'Nada encaja con todas las respuestas. Esto es lo más parecido.', not: 'No es el más indicado.', for: 'Indicado si {list}.', all: 'Los {n} de un vistazo', want: 'Quiero {name} ({price}).' },
};

export default {
  id: 'guide', name: { en: 'A few questions, one answer', ar: 'أسئلة قليلة وجواب واحد', de: 'Ein paar Fragen, eine Antwort', fr: 'Quelques questions, une réponse', es: 'Unas preguntas, una respuesta' }, first: false, scripts: [],
  line: {
    en: 'Your whole range stands on the page as a wall of names. Three to five easy questions, and with every answer the names that do not fit step back, until one stands there large with its price and the reason.',
    ar: 'كل ما تبيعونه على الصفحة جدار من الأسماء. ثلاثة إلى خمسة أسئلة سهلة، ومع كل جواب تتنحّى الأسماء التي لا تناسب، حتى يبقى اسم واحد كبير ومعه سعره وسبب اختياره.',
    de: 'Ihr ganzes Angebot steht als Wand aus Namen auf der Seite. Drei bis fünf leichte Fragen, und mit jeder Antwort treten die Namen zurück, die nicht passen, bis einer groß dasteht, mit Preis und Begründung.',
    fr: 'Toute votre offre forme un mur de noms. Trois à cinq questions faciles et, à chaque réponse, les noms qui ne conviennent pas s’effacent, jusqu’à ce qu’un seul reste, en grand, avec son prix et la raison.',
    es: 'Toda su oferta está en la página como un muro de nombres. De tres a cinco preguntas fáciles y, con cada respuesta, los nombres que no encajan se retiran, hasta que queda uno en grande con su precio y el motivo.',
  },
  answers: 'Which one is right for me?', fits: ['shop', 'site', 'place', 'software'],
  needs: 'about twelve to thirty similar things, and somebody who knows which of them suits whom',
  not: ['fewer than eight things: people see them all at once', 'health, medicine, diet, money or law: it never plays doctor', 'the owner cannot say who a thing is for', 'one thing in many sizes or colors: that is a choice in the shop'],
  asks: {
    en: 'The list of names with prices, the three to five things you ask in the shop before you recommend one, and for each name which answers it suits.',
    ar: 'قائمة الأسماء بأسعارها، والأسئلة الثلاثة إلى الخمسة التي تسألونها في المحل قبل أن تنصحوا، ولكل اسم الأجوبة التي يناسبها.',
    de: 'Die Liste der Namen mit Preisen, die drei bis fünf Dinge, die Sie im Laden fragen, bevor Sie etwas empfehlen, und zu jedem Namen die Antworten, zu denen er passt.',
    fr: 'La liste des noms avec les prix, les trois à cinq choses que vous demandez en boutique avant de conseiller, et, pour chaque nom, les réponses auxquelles il convient.',
    es: 'La lista de nombres con precios, las tres a cinco cosas que se preguntan en la tienda antes de recomendar, y a qué respuestas corresponde cada nombre.',
  },
  cost: 'Script 14 KB, nothing else is loaded. When a name comes or goes, one entry of the list in the page changes: the wall and the count follow it.',
  looks: ['grid', 'poster', 'letters', 'boutique', 'field', 'print', 'magazine', 'cutout'],
  phone: 'The wall stands above, the question and its answers below it under the thumb. The list of all names follows further down.',
  without: 'No script: the wall of names leads to the list below, where each has its price and whom it is for. Reduced motion: the names stand in their new places at once. Keyboard: every answer and every name is a button or a link; after an answer the next question has the focus. Listeners hear how many are left.',
  words,
  data: `"title" is the question people come with ("Which knife do I need?"), "text" says how many things there are and what happens.
  "guide": {
    "ask": [ { "id": "cut", "ask": "What do you cut most?", "answers": [ { "id": "veg", "say": "Vegetables", "why": "mostly cut vegetables" }, { "id": "bread", "say": "Bread", "why": "mostly cut bread" }, { "id": "any", "say": "No idea", "any": true } ] } ],
    "names": [ { "id": "nakiri", "name": "Nakiri", "price": "£89", "note": "what it is, in one or two sentences", "for": { "cut": "veg any", "board": "small" }, "part": "#nakiri", "view": [172, 4, 56, 190] } ],
    "act": "Order this knife", "want": "I would like the {name} ({price})." }
  "for" is the table: the answers a name suits, by question, with spaces between. A question left out suits everybody. A name made for one answer comes before one that suits several; after that the order of the list counts, so put first what you would recommend first.
  "why" is the end of a sentence and must sound right after another one ("Because you mostly cut vegetables and have a small board."):
${Object.entries(words).map(([l, w]) => `    ${l}: ${w.why} ${w.but} ${w.for}`).join('\n')}
  In Arabic it begins with a verb (تضعها في الحديقة, never عندك), as in assets/ways/guide/example/ar.json. "ui": { "why": "Because the child {list}." } inside "guide" changes a sentence.
  A question about money gets "price": true and its answers go from cheap to dear; the list below, which shows the price anyway, does not repeat it. "any": true takes nothing away and needs no "why".
  Questions are asked in this order, so begin with the one that matters most: when nothing suits every answer, it weighs most. A question that would change nothing is skipped, and the page stops asking when one name is left. Three or four questions that anybody can answer without knowing the subject. Three to six answers of one to four words.
  The picture: "part" is a group in "picture" (SVG), "view" the piece of the drawing it stands in (x, y, width, height). Or a file of its own: "picture": "nakiri.jpg".`,
  reads: { '': 'ask names act want', ask: 'id ask answers price', 'ask.answers': 'id say why any', names: 'id name price note for part view picture' },
  sums: x => [].concat(x.names || []).map(n => n.price),
  check(x, { pic }) {
    const bad = [], no = s => bad.push('"guide": ' + s), Q = x.ask, N = x.names; if (![Q, N].every(l => Array.isArray(l) && l.length)) return ['"guide" needs two lists: "names" (the range, with what suits whom) and "ask" (the questions)'];
    if (N.length < 8) no('fewer than eight names: show them all instead'); if (N.length > 30) no('more than thirty names do not fit on one wall: take the ones people can really choose from'); if (Q.length < 2 || Q.length > 5) no('two to five questions, three or four are best');
    for (const q of Q) { if (!/^[^\s:;]+$/.test(q.id || '') || !q.ask) no('every question needs "ask" and an "id" of one word'); const w = [].concat(q.answers || []); if (w.length < 2 || w.length > 6) no(`"${q.ask}" needs two to six answers`); for (const o of w) { if (!o.id || !o.say) no(`every answer to "${q.ask}" needs "id" and "say"`); else if (!o.any && !o.why || o.why && typeof o.why !== 'string') no(`the answer "${o.say}" needs "why", the end of the sentence "Because you ..."`); if (String(o.say).length > 32) no(`the answer "${o.say}" is too long for a button`); } }
    for (const l of [N, Q]) { const ids = l.map(o => o.id); for (const id of new Set(ids)) if (ids.indexOf(id) !== ids.lastIndexOf(id)) no(`"${id}" stands twice`); }
    for (const n of N) {
      if (!/^[a-z][\w-]*$/i.test(n.id || '') || ['way', 'where', 'all', 'also'].includes(n.id)) no(`"${n.id || n.name}" needs an "id" of Latin letters: it becomes the address of this name`); if (!n.name) no(`${n.id} has no "name"`); if (!n.note) no(`${n.name || n.id} needs a "note": what it is, in a sentence`);
      for (const [k, v] of Object.entries(n.for || {})) { const q = Q.find(o => o.id === k); if (!q) no(`${n.name}: there is no question "${k}"`); else for (const a of set(n, q)) if (![].concat(q.answers || []).some(o => o.id === a)) no(`${n.name}: the question "${k}" has no answer "${a}"`); }
      if (n.picture && typeof n.picture !== 'string') no(`"picture" of ${n.name || n.id} takes one file, here stands ${JSON.stringify(n.picture)}`);
      if (n.part) { if (!pic?.svg) no(`${n.name} has a "part", but "picture" is not an SVG`); else if (!new RegExp(`\\bid="${named(n.part)}"`).test(pic.svg)) no(`${n.name}: there is no ${n.part} in the picture`); if (n.view?.length !== 4 || n.view.some(isNaN)) no(`${n.name}: "part" needs "view": [x, y, width, height]`); }
    }
    if (bad.length) return bad;
    const all = paths(x), none = all.filter(p => !p.r.left.length), seen = new Set(all.flatMap(p => [p.r.all[0], ...p.r.beside].map(o => o.n.id))), asked = new Set(all.flatMap(p => Object.keys(p.a)));
    if (none.length > all.length / 4) no(`${none.length} of ${all.length} ways through the questions end with nothing that fits, such as: ${none.slice(0, 3).map(p => told(x, p)).join('; ')}`);
    for (const n of N) if (!seen.has(n.id)) no(`${n.name} never comes out, not even beside another one: look at its "for"`); for (const q of Q) if (!asked.has(q.id)) no(`"${q.ask}" is never asked, because it changes nothing`);
    // who answered "no idea" keeps more names, and that is right
    const firm = all.filter(p => !Q.some(q => q.answers[p.a[q.id]]?.any)); if (firm.filter(p => p.r.left.length > 3).length > firm.length / 4) no('after the last question more than three names are often still there: the questions do not tell them apart');
    return bad;
  },
  // the names stand in the list of the page, with whom they suit
  keep: ({ names, ...x }) => x,
  html({ d, data: x, esc, t, btn, pic, load, locale, number: num, tag, note, asPrice }) {
    const all = paths(x), none = all.filter(p => !p.r.left.length); if (none.length) note(`"guide": ${none.length} of ${all.length} ways through the questions end with nothing that fits, and show the nearest name. Another name, or an answer less, closes such a gap: ${none.slice(0, 6).map(p => `${told(x, p)} (${p.r.all[0].n.name})`).join('; ')}${none.length > 6 ? '; ...' : ''}`);
    const N = x.names, twice = N.filter(n => n.picture && n.part); if (twice.length) note(`"guide": ${twice.map(n => `"${n.name}"`).join(', ')} ${twice.length > 1 ? 'have' : 'has'} a "picture" and a "part": the page shows the "picture"`);
    const join = (l, type) => new Intl.ListFormat(locale, { type }).format(l);
    // whom a name is for, in words: only what makes it special, so the answers it shares with most others stay out
    const whom = n => { const l = x.ask.map(q => [q, set(n, q)]).filter(([q, s]) => !q.price && s.length && s.length < 3 && s.length < q.answers.filter(o => !o.any).length).map(([q, s]) => join(q.answers.filter(o => s.includes(o.id) && o.why).map(o => o.why), 'disjunction')).filter(Boolean); return l.length ? t('for', { list: join(l, 'conjunction') }) : ''; };
    // what joins two reasons, and three or more: a browser does not know it in every language ("og" on an Icelandic page)
    const and = [2, 3].flatMap(n => new Intl.ListFormat(locale).formatToParts(Array(n).fill(x.ask[0].answers.find(w => w.why).why)).filter(p => p.type === 'literal').map(p => p.value)).join('|');
    const part = n => n.picture ? load(n.picture) : n.part ? `<svg viewBox="${n.view.join(' ')}" aria-hidden="true"><use href="#g-${esc(n.part.replace(/^#/, ''))}"/></svg>` : '', drawn = N.some(n => n.part) && pic?.svg;
    // the drawing stands once in the page, out of sight, and every name shows its own piece of it; g- keeps its ids apart from the addresses of the names
    const sheet = drawn ? again(pic.svg, 'g-') : '', wide = n => n.view ? Math.round(n.view[2] / n.view[3] * 100) / 100 : 1;
    return `<section class="way guide" id="way" data-way="guide">
<div class="first">
<div class="top"><h1>${esc(d.title)}</h1><p class="text">${esc(d.text)}</p></div>
<div class="wall"><ul class="names d">${N.map(n => `<li><a href="#${esc(n.id)}">${esc(n.name)}</a></li>`).join('')}</ul><div class="near" hidden><b></b><ul class="d"></ul></div><div class="shot" hidden></div></div>
<div class="ask"><div class="asks"><h2 class="quest" tabindex="-1">${esc(x.ask[0].ask)}</h2><p class="count" aria-hidden="true">${esc(t('press'))}</p><p class="why" data-and="${esc(and)}" hidden></p></div><div class="answers" role="group"></div><div class="got"><b class="price d"></b>${tag(N.find(n => n.example))}<p class="note"></p></div><div class="foot">${btn(d.action, ' data-order')}<button type="button" class="again" hidden></button></div></div>
<div class="out" hidden><b>${esc(t('gone'))}</b><ul></ul></div>
</div>
<div class="all" id="all"><h2>${esc(t('all', { n: '\u0001' })).replace('\u0001', `<span class="n">${num(N.length)}</span>`)}</h2><ul>${N.map(n => `<li id="${esc(n.id)}" data-for="${esc(Object.keys(n.for || {}).map(id => `${id}: ${set(n, { id }).join(' ')}`).join('; '))}"><div class="part" style="--wide:${wide(n)}">${part(n)}</div><div><h3><a href="#${esc(n.id)}">${esc(n.name)}</a>${n.price || n.price === 0 ? ` <span>${esc(asPrice(n.price))}${tag(n)}</span>` : ''}</h3><p>${esc(n.note)}</p><p class="whom">${esc(whom(n))}</p></div></li>`).join('')}</ul></div>
${drawn ? `<div class="sheet-of-parts" aria-hidden="true">${sheet}</div>` : ''}</section>`;
  },
};
