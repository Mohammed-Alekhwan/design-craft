// Made to order: the thing changes while one chooses, and the order slip beside it writes itself, with the price.
import path from 'node:path';
import { run } from '../hours.mjs'; import { dye, settled } from '../drawing.mjs'; import { idle, lacks } from '../object/model.mjs';
const slip = x => run('build/slip.js').slip(x), inked = (x, svg) => dye(svg, x.choices.flatMap(c => c.options).flatMap(o => Object.keys(o.paint || {})).filter(k => k[0] === '#'));
// every price there is, also in a file that is not checked yet
const list = v => Array.isArray(v) ? v : [], sums = x => [...list(x.choices).flatMap(c => list(c?.options).flatMap(o => Object.values(Object(o?.price)).concat(o?.price))), ...list(x.always).map(a => a?.[1])];
// what may stand as a color in a style block: #8a5527, tan, rgb(...), var(--accent)
const color = v => /^\s*(#[\da-f]{3,8}|[a-z]+|[a-z-]+\([^<>{};]*\))\s*$/i.test(v);
// options of one choice between which the thing stays the same: [["kit.built", "kit.flat"]]
const alike = x => (x.choices || []).flatMap(c => {
  const seen = {}, { dress, start } = slip(x), m = x.model?.choices?.find(q => q.id === c.id)?.options || [];
  for (const o of c.options) (seen[JSON.stringify([o.open, x.model ? { ...m.find(q => q.id === o.id), id: 0 } : dress({ ...start, [c.id]: o.id })])] ||= []).push(`${c.id}.${o.id}`); return Object.values(seen).filter(s => s.length > 1);
});

export default {
  id: 'build', name: { en: 'Build yours, see the price', ar: 'صمّمه واعرف السعر', de: 'Selbst zusammenstellen, Preis sehen', fr: 'Composer le sien, voir le prix', es: 'Hacerlo a medida y ver el precio' }, first: false, three: ['parts-model'], styles: ['three/kit.css'], scripts: ['build/slip.js'],
  line: {
    en: 'People choose size, material and details. The thing changes before their eyes, and an order slip beside it writes itself with the price, ready to send.',
    ar: 'يختار الزائر المقاس والمادة والتفاصيل، فيتغيّر المنتج أمامه، ويُكتب الطلب بجانبه سطرًا سطرًا بسعره، جاهزًا للإرسال.',
    de: 'Man wählt Größe, Material und Einzelheiten. Das Stück verändert sich vor den Augen, und daneben schreibt sich der Bestellzettel mit dem Preis, fertig zum Senden.',
    fr: 'On choisit la taille, la matière et les détails. L’objet change sous les yeux et, à côté, le bon de commande s’écrit tout seul avec le prix, prêt à envoyer.',
    es: 'Se eligen tamaño, material y detalles. La pieza cambia a la vista y al lado se escribe sola la nota de pedido con el precio, lista para enviar.',
  },
  answers: 'Can I have it in my size and my material, and what will it cost?', fits: ['shop', 'site', 'work'],
  needs: 'a price for every option, and rules for what fits together',
  not: ['stock goods in two colors: two pictures and two prices do it', 'prices the client will not name: a slip without a total is only a form', 'more than six decisions: ask the rest by phone', 'things that depend on a visit first, such as a roof'],
  asks: {
    en: 'A price for each size, material and extra, what does not go together and why, and the version you sell most.',
    ar: 'سعر كل مقاس ومادة وإضافة، وما لا يجتمع مع غيره ولماذا، والنموذج الأكثر طلبًا عندكم.',
    de: 'Ein Preis für jede Größe, jedes Material und jedes Extra, was nicht zusammenpasst und warum, und die Ausführung, die Sie am meisten verkaufen.',
    fr: 'Un prix pour chaque taille, matière et option, ce qui ne va pas ensemble et pourquoi, et la version que vous vendez le plus.',
    es: 'Un precio para cada tamaño, material y extra, qué no combina y por qué, y la versión que más se vende.',
  },
  cost: 'Every option has to be modeled or drawn once. A new price or option is changed in choice.json, and the page taken again. As a 3D model about 210 KB more over the network, as a drawing in layers nothing.',
  looks: ['workshop', 'boutique', 'quiet', 'magazine', 'field', 'grid', 'travel', 'instrument'],
  phone: 'The thing stays small at the top while one chooses, the total and the button stay at the bottom edge. Held sideways, it stands beside the slip.',
  without: 'No script: the finished example with its price, and every other option with what it would change. No WebGL: the picture stays, slip and price still work. Reduced motion: the thing jumps to its new size. Keyboard: radio groups, arrows choose. Listeners hear the new line and the total.',
  words: {
    en: { total: 'Total', included: 'included', same: 'same price', off: 'not with this', turn: 'Turn the picture', stays: 'The picture shows the first version. The slip and the price are right.' },
    ar: { total: 'المجموع', included: 'مشمول', same: 'السعر نفسه', off: 'غير متاح', turn: 'أدِر الصورة', stays: 'الصورة للنموذج الأول. أما الطلب والسعر فصحيحان.' },
    de: { total: 'Summe', included: 'enthalten', same: 'gleicher Preis', off: 'passt nicht dazu', turn: 'Bild drehen', stays: 'Das Bild zeigt die erste Fassung. Zettel und Preis stimmen.' },
    fr: { total: 'Total', included: 'compris', same: 'même prix', off: 'pas avec ce choix', turn: 'Tourner l’image', stays: 'L’image montre la première version. Le bon et le prix sont justes.' },
    es: { total: 'Total', included: 'incluido', same: 'mismo precio', off: 'no con esta elección', turn: 'Girar la imagen', stays: 'La imagen muestra la primera versión. La nota y el precio son correctos.' },
  },
  data: `"build": { "name": "Dining table", "model": "table.json", "example": true,
   "choices": [ { "id": "length", "name": "Length", "options": [ { "id": "180", "name": "180 cm", "line": "180 × 90 cm, seats six", "price": 1420, "measure": { "x": "180 cm" } } ] },
     { "id": "wood", "name": "Wood", "by": "length", "options": [ { "id": "ash", "name": "Ash", "line": "Pale ash, soaped", "color": "#e2cfae", "price": { "160": -90, "180": -100 } } ] } ],
   "start": { "length": "180", "wood": "oak" }, "never": [ { "of": ["length.240", "legs.steel"], "why": "Steel legs carry up to 200 cm." } ],
   "always": [ ["Delivery in West Yorkshire", 85] ], "note": "VAT included." }
  Three to six choices. name: two words on the option. line: what the slip says, in the client's words; it is also the message that is sent. price: what the option adds; for a choice with "by" one price for each option of that other choice.
  start: the version they sell most, complete. never: options that cannot stand together, with the reason. always: lines that are on every slip. measure: x length, y height, z depth (only of a model), as text on a dimension line. A girth is no straight line: leave measure out. color: the real color of a material.
  The thing, either: "model", a parts list (design-craft kit show three:parts-model) whose "choices" have the same ids; its options change it with mat, hide and grow. "open": true on an option here opens the model once.
  Or: "picture" as SVG in named groups. Each option takes "show": ["#double"], "hide": [...], "paint": { "--p1": "#8a5527", "#knob": "#222" }. "#knob" colors the shapes painted like the first one in that group. What one option shows, the others of its choice hide; pairs with another way show the start. An option without a look, such as delivery, takes none of these. "span": "#door", beside "choices", is the group the dimension lines measure.`,
  sums, reads: { '': 'name model choices start never always note span', choices: 'id name by options', 'choices.options': 'id name line price measure color show hide paint open', never: 'of why' },
  check(x, { pic }) {
    // a price that is no number would count as nothing: the total would be too low, on the page and in the order
    const bad = [], say = t => bad.push(`"build": ${t}`), cs = list(x.choices).map(c => ({ ...c, options: list(c?.options).map(o => ({ ...o })) })), has = (c, o) => cs.find(q => q.id === c)?.options.some(q => q.id === o), priced = (v, at) => typeof v === 'number' || say(`${at} needs "price" as a number, without quotes or currency: 47.5`), file = pic?.file ? path.basename(pic.file) : 'the picture', drawn = id => pic.svg.includes(`id="${id.slice(1)}"`);
    if (cs.length < 3) say('needs three to six "choices". With fewer it is stock goods: take another way'); if (cs.length > 6) say('more than six choices: people give up'); if (!x.name) say('"name" is missing: what is being built');
    if (new Set(cs.map(c => c.id)).size !== cs.length) say('two choices have the same id');
    for (const c of cs) {
      const os = c.options, by = cs.find(q => q.id === c.by && q !== c); if (typeof c.id !== 'string' || !c.name) say('a choice needs "id" and "name", both in quotes'); if (os.length < 2 || os.length > 6) say(`${c.id} needs two to six options`); if (c.by && !by) say(`${c.id}: there is no other choice "${c.by}"`); if (new Set(os.map(o => o.id)).size < os.length) say(`two options of ${c.id} have the same id`);
      for (const o of os) { const at = `${c.id}.${o.id}`; if (typeof o.id !== 'string' || !o.id || /[.\s]/.test(o.id)) say(`${at}: an id stands in quotes and has no dot and no space`); if (!o.name || !o.line) say(`${at} needs "name" and "line"`);
        if (o.price == null) say(`${at} has no "price" (0 if it is included)`); else if (typeof o.price !== 'object') priced(o.price, at); else if (!c.by) say(`${at} has several prices, but ${c.id} has no "by": the choice they depend on`); else for (const q of by?.options || []) if (o.price[q.id] == null) say(`${at} has no price for ${q.id}`); else priced(o.price[q.id], `${at}, for ${q.id},`);
        if (x.model) { const own = list(x.model.choices).find(q => q?.id === c.id); if (own && !list(own.options).some(q => q?.id === o.id)) say(`the model has no option ${at}`); continue; }
        for (const k of ['show', 'hide']) if (o[k] != null && !(Array.isArray(o[k]) && o[k].every(id => /^#./.test(id)))) say(`${at}: "${k}" is a list of groups: ["#name"]`); else if (pic?.svg) for (const id of o[k] || []) if (!drawn(id)) say(`${at}: there is no ${id} in ${file}`);
        if (o.paint != null && (typeof o.paint !== 'object' || !Object.entries(o.paint).every(([k, v]) => /^(#|--)./.test(k) && color(v)))) say(`${at}: "paint" gives colors to "--p1" or to a group: { "--p1": "#8a5527", "#knob": "#222" }`); else if (pic?.svg) for (const k of Object.keys(o.paint || {})) if (k[0] === '#' ? !drawn(k) : !pic.svg.includes(k)) say(`${at}: there is no ${k} in ${file}`); }
    }
    if (x.model) list(x.model.parts).length ? lacks(x.model).forEach(say) : say('the "model" has no list of "parts"'); else if (!pic?.svg) say('needs a "model" (parts list), or beside "build" a "picture" as SVG with named groups'); else if (x.span && !/^#./.test(x.span)) say(`"span" is the name of a group: "#door", not ${JSON.stringify(x.span)}`); else if (x.span && !drawn(x.span)) say(`"span": there is no ${x.span} in ${file}`);
    for (const a of x.always == null ? [] : [x.always].flat()) if (!Array.isArray(a)) { say('"always" is a list of lines: [["Delivery", 47.5]]'); break; } else priced(a[1], `"${a[0]}" in "always"`);
    const sizes = cs.flatMap(c => c.options.flatMap(o => Object.keys(o.measure || {}))); if (!x.model && !x.span && sizes.length) say('"span" is missing: the group that the dimension line measures');
    for (const k of new Set(sizes)) if (!(x.model ? ['x', 'y', 'z'] : ['x', 'y']).includes(k)) say(`"measure" of a ${x.model ? 'model takes x, y and z' : 'drawing takes x and y'}, not ${k}`);
    for (const c of cs) if (!has(c.id, x.start?.[c.id])) say(`"start" has no valid ${c.id}`);
    if (x.never != null && !Array.isArray(x.never)) say('"never" is a list of rules: [{ "of": ["size.small", "top.glass"], "why": "..." }]');
    for (const r of list(x.never).map(Object)) { const of = list(r.of); if (!r.why) say('a rule in "never" has no "why"'); for (const q of of) if (!has(...String(q).split('.'))) say(`"never": there is no ${q}`); if (of.length < 2) say('"never" needs two options that do not go together'); }
    if (!bad.length && slip(x).against(x.start).length) say('"start" breaks a rule in "never"'); if (!bad.length && cs.every(c => alike(x).some(s => s.length === c.options.length && s[0].startsWith(`${c.id}.`)))) say('nothing changes in the picture, whatever one chooses'); return bad;
  },
  // where the drawing stands as a whole it shows the start
  main(x, svg, named) { if (x.model) return svg; const s = slip(x), { groups, colors } = s.dress(s.start); return settled(inked(x, svg), Object.keys(groups), { css: groups, vars: colors }, named); },
  html({ data: x, d, note, esc, t, btn, still, art, info, amount, json, look, tag }) {
    const { start: picks, option, costs, sum, more: apart, against, paint } = slip(x), all = sum(picks), [pre, post] = info.money.split('{n}').map(s => s.trim()), unit = pre || post, m = x.model;
    const more = n => n ? amount(n, undefined, { signDisplay: 'always' }) : t('same'), cost = n => n ? amount(n) : t('included');
    const big = amount(all), row = (words, n, cls = '') => `<div class="row ${cls}"><p>${esc(words)}</p><b class="sum">${esc(cost(n))}</b></div>`;
    if (!x.choices.some(c => c.options.some(o => o.measure))) note('build: no option has a "measure", so no size stands on the thing. Right for a girth; a length or a height belongs there');
    if (m) idle(m).forEach(s => note(`build: ${s}`));
    for (const s of alike(x)) note(`build: the picture is the same for ${s.join(' and ')}. Right for delivery or an engraving`);
    return `<section class="way build${look.more.stage === look.more.surface ? ' even' : ''}" id="way" data-way="build">
<div class="side"><div class="words"><h1>${esc(d.title)}</h1><p class="text">${esc(d.text)}</p></div>
<div class="thing">${m ? `<div class="three host" data-three="parts-model" data-three-wait data-three-stage="none" data-three-opts='${esc(json({ fill: .94, lift: .04, pitch: m.pitch ?? 15 }))}'${still ? ` data-three-poster="${esc(still)}"` : ''} role="img" aria-label="${esc(m.label || x.name)}">${still ? `<img class="three-poster" src="${esc(still)}" alt="">` : art ? `<div class="three-poster">${art}</div>` : ''}</div>`
    : `<style>${paint(picks)}</style><div class="draw host" role="img" aria-label="${esc(x.name)}">${inked(x, art)}</div>`}
<div class="dims" aria-hidden="true"></div>${m ? `<button type="button" class="turn" aria-label="${esc(t('turn'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12c0-3-3.6-5-8-5s-8 2-8 5 3.6 5 8 5M20 12l2-3M20 12l-3.4-1.6"/></svg></button><p class="stays">${esc(t('stays'))}</p>` : ''}</div></div>
<div class="slip" style="--len:${Math.max(...sums(x).filter(Number.isFinite).map(n => cost(n).length))}"><div class="lines">
<div class="row head"><h2>${esc(x.name)}</h2><span class="sum">${esc(unit)}</span></div>
${x.choices.map(c => { const now = option(c, picks); return `<fieldset class="row" data-choice="${esc(c.id)}"><legend>${esc(c.name)}</legend><p class="what">${esc(now.line)}</p><b class="sum">${esc(cost(costs(c, picks)))}</b>
<div class="opts">${c.options.map(o => { const on = o === now, next = { ...picks, [c.id]: o.id }, no = against(next).length; return `<label><input type="radio" name="${esc(c.id)}" value="${esc(o.id)}"${on ? ' checked' : ''}${o.color ? ` style="--own:${esc(o.color)}"` : ''}><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 17l7 8C18 16 24 8 31 2"/><path d="M6 17l7 8C18 16 24 8 31 2"/></svg><span data-name="${esc(o.name)}">${esc(o.name)} <small dir="${on || no ? 'auto' : 'ltr'}">${on ? '' : esc(no ? t('off') : more(apart(picks, next)))}</small></span></label>`; }).join('')}</div><p class="why" id="why-${esc(c.id)}">${esc([...new Set(c.options.flatMap(o => against({ ...picks, [c.id]: o.id }).map(r => r.why)))].join(' '))}</p></fieldset>`; }).join('\n')}
${(x.always || []).map(a => row(...a)).join('\n')}
<div class="row rest"><p class="note">${esc(x.note || '')}</p><b class="sum"></b></div></div>
<div class="foot"><p class="total" style="--n:${big.length + unit.length * .5}"><span>${esc(t('total'))}${tag()}</span> <b class="d">${pre ? `<small>${esc(pre)}</small>` : ''}<span>${esc(big)}</span>${post ? ` <small>${esc(post)}</small>` : ''}</b></p>${btn(d.action, ' data-order')}</div>
</div>
</section>`;
  },
};
