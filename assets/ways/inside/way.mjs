// The place itself, as a paper theatre: go in before you go there.
import path from 'node:path';
const list = v => Array.isArray(v) ? v.map(Object) : [], numbers = (v, n) => Array.isArray(v) && v.length === n && v.every(Number.isFinite), boxOf = (x, svg) => x.view || (/viewBox="([^"]+)"/.exec(svg || '')?.[1] || '0 0 400 400').trim().split(/[\s,]+/).map(Number);
// "Where do we sign in? At the desk." The question becomes the heading, the rest answers it.
const parts = s => { const m = /^([^?؟]{3,90}[?؟])\s+([\s\S]+)$/.exec(s.text || ''); return m ? [m[1], m[2]] : [s.name, s.text || '']; };
const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

export default {
  id: 'inside', name: { en: 'A look inside', ar: 'جولة في الداخل', de: 'Ein Blick hinein', fr: 'Un coup d’œil à l’intérieur', es: 'Un vistazo por dentro' }, first: false, three: ['paper-stage'], styles: ['three/kit.css'], scripts: [],
  line: {
    en: 'Your place stands on the page as a paper theatre: people go from stop to stop, and at each one a short text answers the question they have there.',
    ar: 'مكانكم على الصفحة كمسرح من ورق: ينتقل الزائر من محطة إلى أخرى، وفي كل محطة جواب قصير عن السؤال الذي يخطر له هناك.',
    de: 'Ihre Räume stehen als Papiertheater auf der Seite: Man geht von Station zu Station, und an jeder beantwortet ein kurzer Text die Frage, die man dort hat.',
    fr: 'Votre lieu est posé sur la page comme un théâtre de papier : on va d’étape en étape et, à chacune, un court texte répond à la question que l’on s’y pose.',
    es: 'Su local aparece en la página como un teatro de papel: se va de parada en parada y en cada una un texto breve responde a la pregunta que surge allí.',
  },
  answers: 'What is it like there? What will I find? Where do I go first?', fits: ['place', 'site', 'event'],
  needs: 'a place people pay for or are afraid of, and four to six stops in it that you know well: what stands there, what happens, one fact each',
  not: ['a place that is only an address: an office, a store room, a branch among many', 'rooms nobody can describe exactly: a wrong door or a missing step costs trust', 'visitors who only want the hours and the way there', 'real photos of the rooms exist and are good: then show those'],
  asks: {
    en: 'A walk through the place in four to six stops: what stands there, what people ask there, one fact. Ten phone photos so the drawing is true.',
    ar: 'جولة في المكان من أربع إلى ست محطات: ماذا يوجد هناك، وماذا يسأل الناس، ومعلومة واحدة لكل محطة. وعشر صور بالجوال ليكون الرسم مطابقًا.',
    de: 'Ein Rundgang in vier bis sechs Stationen: was dort steht, was dort gefragt wird, eine Angabe. Zehn Handyfotos, damit die Zeichnung stimmt.',
    fr: 'Une visite en quatre à six étapes : ce qui s’y trouve, ce que l’on y demande, une information. Dix photos prises au téléphone pour que le dessin soit juste.',
    es: 'Un recorrido en cuatro a seis paradas: qué hay, qué se pregunta allí, un dato. Diez fotos del móvil para que el dibujo sea fiel.',
  },
  cost: 'One careful drawing in five to seven layers, the largest part of the work. About 210 KB for three.js and the stage, loaded after the page. When a room changes, its layer in the drawing changes.',
  looks: ['cutout', 'friendly', 'boutique', 'field', 'travel', 'magazine', 'print', 'cinema'],
  phone: 'The question and its answer stand above the picture, the numbers of the stops below it, where the thumb is. The camera goes closer, so a phone sees each thing as large as a computer does.',
  without: 'No script: the flat drawing with numbers and a numbered list with every text. No WebGL: the flat drawing itself moves and grows. Reduced motion: it cuts from stop to stop. Keyboard: every stop is a link, two buttons go back and on. Listeners hear question, answer and fact of the stop they chose.',
  words: {
    en: { stops: 'Stops', whole: 'The whole room', in: 'Come in', next: 'Next', back: 'Back' },
    ar: { stops: 'المحطات', whole: 'الغرفة كاملة', in: 'تفضّلوا', next: 'التالي', back: 'السابق' },
    de: { stops: 'Stationen', whole: 'Der ganze Raum', in: 'Hereinkommen', next: 'Weiter', back: 'Zurück' },
    fr: { stops: 'Étapes', whole: 'Toute la pièce', in: 'Entrer', next: 'Suivant', back: 'Retour' },
    es: { stops: 'Paradas', whole: 'Toda la sala', in: 'Pasar', next: 'Siguiente', back: 'Atrás' },
  },
  data: `"inside": { "label": "what the drawing shows, in one sentence",
   "layers": [ { "id": "#front", "depth": 0 }, { "id": "#desk", "depth": 180 }, { "id": "#wall", "depth": 400 }, { "id": "#view", "depth": 560 } ],
   "stops": [ { "name": "The green desk", "text": "Where do we sign in? At the green desk, left of the door. 15 to 40 words.", "fact": "No forms", "at": [120, 240], "zoom": 1.8 } ],
   "view": [-90, 0, 580, 400], "whole": "The whole room" }
  Layers are groups in the picture (SVG), front to back, five to seven of them. depth: how far behind the first one, in units of the drawing; 80 to 120 between neighbours looks like paper, more looks like a hall. Things stand on a strip of floor that belongs to their layer, or on the lower edge. Windows and doors are real holes in the wall, so the layer behind shows; "lit": true on that layer keeps the shadow of the wall off it. Paint behind things too: the camera looks past them. What a text names by its color gets that color directly.
  at: the middle of the thing. zoom: 1.4 to 2.6. fact: two to five words, it hangs at the thing like a tag; "tag": [x, y] names a free spot for it where it would cover something. The text starts with the question people have there.
  view: only if the drawing goes on left and right of its square (here 90 units), which wide screens show. That is scenery: every stop stays in the square, a sixteenth of its height away from the edge. whole: how the list calls the view of everything (the hall, the workshop).
  Letters in the drawing are outlines, or they lose their typeface.`,
  reads: { '': 'label layers stops view whole', layers: 'id depth lit', stops: 'name text fact at zoom tag depth' },
  check(x, { pic }) {
    const bad = [], l = list(x.layers), s = list(x.stops);
    if (!pic?.svg) return ['"inside" needs a "picture" as SVG, beside "inside" and not in it: the room, drawn in groups that stand one behind the other'];
    if (l.length < 3 || l.length > 8) bad.push('"inside" needs "layers", three to eight groups of the picture from front to back');
    for (const q of l) if (!/^#./.test(q.id)) bad.push(`"inside": the "id" of a layer is the name of its group: "#front", not ${JSON.stringify(q.id)}`); else if (!pic.svg.includes(`id="${q.id.slice(1)}"`)) bad.push(`"inside": there is no group ${q.id} in ${pic.file ? path.basename(pic.file) : 'the picture'}`);
    if (new Set(l.map(q => q.id)).size < l.length) bad.push('"inside": two "layers" have the same "id"');
    if (l.some((q, i) => !Number.isFinite(q.depth) || i && q.depth <= l[i - 1].depth)) bad.push('"inside": the "depth" of the layers must grow from front to back');
    if (x.view != null && !numbers(x.view, 4)) return [...bad, '"inside": "view" is four numbers: [-90, 0, 580, 400]'];
    if (s.length < 4 || s.length > 6) bad.push('"inside" needs four to six "stops"'); const [a, b, w, h] = boxOf(x, pic.svg);
    for (const q of s) {
      if (!q.name || !q.text) bad.push(`"inside": a stop needs "name" and "text" (${q.name || 'no name'})`); if (!q.fact) bad.push(`"inside": "${q.name}" has no "fact"`);
      if (!(q.at?.[0] >= a && q.at[0] <= a + w && q.at[1] >= b && q.at[1] <= b + h)) bad.push(`"inside": "at" of "${q.name}" is not a point of the drawing`);
      if (q.zoom && !(q.zoom >= 1.1 && q.zoom <= 3)) bad.push(`"inside": "zoom" of "${q.name}" should be 1.4 to 2.6`); if (q.tag != null && !numbers(q.tag, 2)) bad.push(`"inside": "tag" of "${q.name}" is two numbers: [120, 240]`); if (String(q.text || '').split(/\s+/).length > 50) bad.push(`"inside": the text of "${q.name}" is too long, 40 words are enough`);
    }
    if (/\bid="(way|where)"/.test(pic.svg)) bad.push('"inside": call the groups something else than "way" or "where"');
    return bad;
  },
  // the texts stand in the page; the script needs where each stop is, and its name and fact when one is added
  keep: ({ stops, layers }) => ({ stops: stops.map(({ text, example, ...s }) => s), layers }),
  html({ data, d, esc, t, btn, json, pic, rtl, tag, say, note }) {
    const s = data.stops, whole = data.whole || t('whole'), box = boxOf(data, pic.svg), [x, y, w, h] = box, two = n => +n.toFixed(2);
    const art = pic.svg.replace(/<svg\b[^>]*>/, m => m.replace(/\s(width|height|viewBox|preserveAspectRatio|class|aria-hidden)="[^"]*"/g, '').replace('<svg', `<svg viewBox="${box.join(' ')}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"`));
    const aside = s.filter(q => w > h && Math.abs(q.at[0] - x - w / 2) > h * 7 / 16).map(q => `"${q.name}"`); if (aside.length) note(`"inside": ${aside.join(', ')} ${aside.length > 1 ? 'stand' : 'stands'} at the side of the drawing, where many screens cut the number off or do not show it. "at" should be from ${Math.round(x + w / 2 - h * 7 / 16)} to ${Math.round(x + w / 2 + h * 7 / 16)}`);
    return `<section class="way inside" id="way" data-way="inside">
<div class="intro"><h1>${esc(d.title)}</h1><p class="text">${esc(d.text)}</p></div>
<div class="go">${btn()}</div>
<div class="view" style="--w:${w};--h:${h}">
<div class="three room" data-three="paper-stage" data-three-wait data-three-stage="none" data-three-opts='${esc(json({ view: box, light: [rtl ? -1 : 1, 1] }))}' role="img" aria-label="${esc(data.label || d.title)}">${art}</div>
<div class="marks" aria-hidden="true">${s.map((q, i) => `<a href="#stop-${i + 1}" tabindex="-1" style="--x:${two(q.at[0] - x - w / 2)};--y:${two(q.at[1] - y - h / 2)}"><b>${i + 1}</b><span>${esc(q.fact)}</span></a>`).join('')}</div>
</div>
<nav aria-label="${esc(t('stops'))}"><ol><li><a href="#way" aria-label="${esc(whole)}"><b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9V5h4M15 5h4v4M19 15v4h-4M9 19H5v-4"/></svg></b><span>${esc(whole)}</span></a></li>${s.map((q, i) => `<li><a href="#stop-${i + 1}" aria-label="${i + 1}. ${esc(q.name)}"><b>${i + 1}</b><span>${esc(q.name)}</span></a></li>`).join('')}</ol></nav>
<div class="step"><button type="button" class="back" aria-label="${esc(t('back'))}">${arrow}</button><button type="button" class="on"><span>${esc(t('in'))}</span>${arrow}</button></div>
<ol class="stops">${s.map((q, i) => { const [ask, rest] = parts(q); return `<li id="stop-${i + 1}"><h2>${esc(ask)}</h2><p>${say(rest)}</p><p class="fact">${ask === q.name ? '' : `<b>${esc(q.name)}.</b> `}${esc(q.fact)}${tag(q, q.fact)}</p></li>`; }).join('')}</ol>
</section>`;
  },
};
