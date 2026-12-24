// The client's own thing in 3D: turn it, take it apart.
import { lacks } from './model.mjs';
export default {
  id: 'object', name: { en: 'Turn it, open it', ar: 'أدِره وافتحه', de: 'Drehen und öffnen', fr: 'Le tourner, l’ouvrir', es: 'Girarlo y abrirlo' }, first: false, three: ['parts-model'], styles: ['three/kit.css'], scripts: [],
  line: {
    en: 'Your product stands on the page: people turn it, take it apart, and see what is inside and why it is worth its price.',
    ar: 'منتجكم على الصفحة نفسها: يديره الزائر ويفككه، فيرى ما بداخله ولماذا يستحق سعره.',
    de: 'Ihr Produkt steht auf der Seite: Man dreht es, zerlegt es und sieht, was darin steckt und warum es seinen Preis wert ist.',
    fr: 'Votre produit est posé sur la page : on le tourne, on le démonte, on voit ce qu’il contient et pourquoi il vaut son prix.',
    es: 'Su producto está en la página: se gira, se desmonta y se ve qué lleva dentro y por qué vale lo que cuesta.',
  },
  answers: 'What is in it? Why does it cost more?', fits: ['shop', 'site', 'software'],
  needs: 'a thing with a real inside: four to seven true parts that simple shapes can build',
  not: ['nothing inside is worth seeing: a bowl, a scarf', 'food, plants, fabric, faces, cut stones: they need an exact likeness, take photos', 'parts nobody can name and check', 'visitors in worry or in a hurry'],
  asks: {
    en: 'The names of four to seven parts, what each is made of, and rough sizes. You check the model once.',
    ar: 'أسماء أربعة إلى سبعة أجزاء، ومادة كل جزء، ومقاسات تقريبية. وتراجعون النموذج مرة واحدة.',
    de: 'Die Namen von vier bis sieben Teilen, woraus jedes besteht, und ungefähre Maße. Das Modell prüfen Sie einmal.',
    fr: 'Les noms de quatre à sept pièces, la matière de chacune et des dimensions approximatives. Vous vérifiez le modèle une fois.',
    es: 'Los nombres de cuatro a siete piezas, de qué está hecha cada una y medidas aproximadas. El modelo lo revisa usted una vez.',
  },
  cost: 'About 210 KB for three.js and the model, loaded only when the picture is in sight. The model is a list of parts: no 3D file, no upkeep until the product changes.',
  looks: ['instrument', 'workshop', 'boutique', 'quiet', 'night', 'grid', 'letters', 'friendly'],
  phone: 'Words, price and button first, then the thing, the sentence about the chosen part, the slider and the parts, all on one screen. A finger moving up or down still scrolls the page.',
  without: 'No WebGL or no script: a still picture and the list of parts with all their texts. Reduced motion: it jumps instead of gliding. Keyboard: a slider opens it, each part is a button, two buttons turn it. Listeners hear the parts as a list.',
  words: {
    en: { split: 'Take it apart', whole: 'Whole', apart: 'In parts', left: 'Turn left', right: 'Turn right', parts: 'What it is made of', drag: 'Drag to turn' },
    ar: { split: 'فكّكه', whole: 'كامل', apart: 'مفكك', left: 'أدِر لليسار', right: 'أدِر لليمين', parts: 'مم يتكوّن', drag: 'اسحب لتديره' },
    de: { split: 'Zerlegen', whole: 'Ganz', apart: 'In Teilen', left: 'Nach links drehen', right: 'Nach rechts drehen', parts: 'Woraus es besteht', drag: 'Ziehen zum Drehen' },
    fr: { split: 'Le démonter', whole: 'Entier', apart: 'En pièces', left: 'Tourner à gauche', right: 'Tourner à droite', parts: 'De quoi il est fait', drag: 'Glisser pour tourner' },
    es: { split: 'Desmontar', whole: 'Entero', apart: 'En piezas', left: 'Girar a la izquierda', right: 'Girar a la derecha', parts: 'De qué está hecho', drag: 'Arrastrar para girar' },
  },
  data: `"object": { "price": "890 SAR", "model": "thing.json", "notes": { "crank": "one sentence: what it is, why it matters" } }
  The model's "name" and the price go along with every order. thing.json is a list of simple shapes: design-craft kit show three:parts-model explains it, kit/assets/three/parts-model/coffee-mill.json is an example.
  "pieces" are what a visitor calls the parts (id, name, apart: where it goes when opened), "parts" the shapes, "materials" their surfaces. Colors "accent" and "ink" follow the look.`,
  sums: x => [x.price], reads: { '': 'price model notes' },
  check(x) {
    const bad = [], m = x.model; if (!Array.isArray(m?.parts)) return ['"object" needs "model": the list of parts (a file or the list itself)'];
    if (x.price != null && !/string|number/.test(typeof x.price)) bad.push('"object": "price" is words such as "890 SAR", or a number: 47.5');
    const p = Array.isArray(m.pieces) ? m.pieces.map(Object) : []; if (p.length < 3) bad.push('"object": the model needs three to seven "pieces" with a name'); if (p.length > 7) bad.push('"object": more than seven pieces are hard to tell apart');
    for (const q of p) { if (!q.name) bad.push(`"object": the piece ${q.id} has no name`); if (!m.parts.some(s => s?.piece === q.id)) bad.push(`"object": no part belongs to the piece ${q.id}`); if (!(x.notes || {})[q.id]) bad.push(`"object": "notes" says nothing about ${q.id}`); }
    for (const s of lacks(m)) bad.push(`"object": ${s}`); if (p.length && !p.some(q => [q.apart].flat().some(Boolean))) bad.push('"object": no piece has "apart", so nothing opens'); return bad;
  },
  // the model stands in the page once, inside .thing, and so does the price; the script needs only the name that goes along with an order
  keep: x => ({ thing: x.model.name }),
  html({ data, d, esc, t, btn, still, art, json, tag, rtl, note, asPrice, info }) {
    const m = data.model, p = m.pieces, price = asPrice(data.price); if (!price) note('object: there is no "price", so neither the page nor an order names one'); else if (!/[^\d\u0660-\u0669\u06f0-\u06f9.,٫٬\s]/.test(price) && info.money !== '{n}') note(`object: the price "${price}" has no currency. As a number, without quotes, it is written like the others`);
    if (!m.name) note('object: the model has no "name", so an order does not say what it is for'); { const lost = Object.keys(data.notes || {}).filter(k => !/^[_$/#]/.test(k) && !p.some(q => q.id === k)); if (lost.length) note(`object: "notes" speaks of ${lost.map(k => `"${k}"`).join(', ')}, which is none of the "pieces"`); }
    const label = `<label><span>${esc(t('split'))}</span><input type="range" min="0" max="100" value="0" aria-valuetext="${esc(t('whole'))}"></label>`;
    // left is left in Arabic too: the thing does not turn round with the text
    const turn = [['left', -45, 'M4 12c0-3 3.6-5 8-5s8 2 8 5-3.6 5-8 5M4 12l-2-3M4 12l3.4-1.6'], ['right', 45, 'M20 12c0-3-3.6-5-8-5s-8 2-8 5 3.6 5 8 5M20 12l2-3M20 12l-3.4-1.6']].map(([k, by, d]) => `<button type="button" data-turn="${by}" aria-label="${esc(t(k))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></button>`); if (rtl) turn.reverse();
    return `<section class="way object" id="way" data-way="object">
<div class="words"><h1>${esc(d.title)}</h1><p class="text">${esc(d.text)}</p></div>
<div class="three thing" data-three="parts-model" data-three-wait data-three-stage="none" data-three-opts='${esc(json({ fill: .68, pitch: 15 }))}'${still ? ` data-three-poster="${esc(still)}"` : ''} role="img" aria-label="${esc(m.label || m.name || d.title)}">${still ? `<img class="three-poster" src="${esc(still)}" alt="">` : art ? `<div class="three-poster drawing">${art}</div>` : ''}<script type="application/json" data-model>${json(m)}</script></div>
<svg class="lines" aria-hidden="true"></svg>
<div class="buy">${price ? `<b class="d">${esc(price)}${tag()}</b>` : ''}${btn(undefined, ' data-order')}</div>
<div class="hand">${turn[0]}${label}${turn[1]}</div>
<div class="made" id="parts"><h2>${esc(t('parts'))}</h2><ol>${p.map(q => `<li data-piece="${esc(q.id)}"><h3>${esc(q.name)}</h3><p>${esc((data.notes || {})[q.id] || '')}</p></li>`).join('')}</ol></div>
</section>`;
  },
};
