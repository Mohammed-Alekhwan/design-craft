// Several real products put together: each stands on a shelf with its price on the edge, the visitor swaps them, and the total follows.
import { colors } from '../drawing.mjs'; import { facts } from './photo.mjs';
const list = v => Array.isArray(v) ? v : [], all = x => list(x.places).flatMap(p => list(p?.options)), linked = x => all(x).some(o => o?.link), solid = v => /^#([\da-f]{3}|[\da-f]{6})$/i.test(v);
// what stands there first: the client's own choice, else the first one that can be had. '' is an empty place
const begin = x => Object.fromEntries(x.places.map(p => [p.id, x.start?.[p.id] ?? (p.options.find(o => !o.gone) || (p.optional ? { id: '' } : p.options[0])).id]));

export default {
  id: 'set', name: { en: 'Put it together, see the total', ar: 'نسّق الطقم واعرف المجموع', de: 'Alles zusammen, eine Summe', fr: 'L’ensemble et son total', es: 'El conjunto y su total' }, first: false,
  line: {
    en: 'Your real products stand side by side as on a shelf, each with its price on the edge. People tap one, swap it for another or leave it out, and the total follows at once.',
    ar: 'تقف منتجاتكم الحقيقية جنبًا إلى جنب كما على الرف، وسعر كل منها على حافته. يضغط الزائر على قطعة فيبدّلها أو يستغني عنها، ويتغيّر المجموع في الحال.',
    de: 'Ihre echten Produkte stehen nebeneinander wie im Regal, jedes mit seinem Preis an der Kante. Man tippt eins an, tauscht es oder lässt es weg, und die Summe geht sofort mit.',
    fr: 'Vos vrais produits se tiennent côte à côte comme sur une étagère, chacun avec son prix sur le bord. On en touche un, on l’échange ou on l’enlève, et le total suit aussitôt.',
    es: 'Sus productos reales están uno al lado del otro como en un estante, cada uno con su precio en el borde. Se toca uno, se cambia o se quita, y el total lo sigue al momento.',
  },
  answers: 'What goes together, and what does all of it cost?', fits: ['shop', 'site', 'place'],
  needs: 'three to six kinds of things that people buy together, two to five of each, with a photo on a plain ground and a price',
  not: ['one thing in several sizes or materials: that is "build"', 'the home page of a shop with hundreds of products: people look for a size and a price there. Give one collection such a page', 'pieces that are not sold one by one: sell the set as one product', 'photos with a room or a street behind them: beside each other they do not become one picture', 'goods that sell out within days, when nobody looks after the page'],
  asks: {
    en: 'What people buy together: for each kind two to five products with a photo on a plain ground, the price, the link in your shop and the height in centimetres. And which of them you would put together yourself.',
    ar: 'ما يشتريه الناس معًا: من كل نوع منتجان إلى خمسة، مع صورة بخلفية سادة والسعر ورابطه في متجركم وارتفاعه بالسنتيمتر. وأيّها تختارونه أنتم معًا.',
    de: 'Was zusammen gekauft wird: von jeder Art zwei bis fünf Produkte mit einem Foto vor ruhigem Grund, dem Preis, dem Link in Ihrem Shop und der Höhe in Zentimetern. Und welche davon Sie selbst zusammenstellen würden.',
    fr: 'Ce que l’on achète ensemble : pour chaque sorte, deux à cinq produits avec une photo sur fond uni, le prix, le lien dans votre boutique et la hauteur en centimètres. Et ceux que vous réuniriez vous-même.',
    es: 'Lo que se compra junto: de cada tipo, de dos a cinco productos con una foto sobre fondo liso, el precio, el enlace en su tienda y la altura en centímetros. Y cuáles juntaría usted mismo.',
  },
  cost: 'A photo and a price for each piece. When one sells out or its price changes, one line of choice.json changes and the page is taken again. Script 11 KB, nothing else is loaded; the photos may stay in the shop.',
  looks: ['boutique', 'quiet', 'workshop', 'friendly', 'magazine', 'print', 'grid', 'travel'],
  phone: 'All pieces on one board where they have room, otherwise on two, both to the same scale. What can stand in the chosen place lies open below it, the total stays at the bottom edge.',
  without: 'No script: the first set with its prices, and below it everything that can stand in each place, with its price. Reduced motion: a piece changes at once. Keyboard: every place is a link to its choices, arrows choose. Listeners hear the new piece and the total.',
  words: {
    en: { total: 'Total', none: 'None', add: 'Add', gone: 'sold out', list: 'Your list', open: 'See it in the shop', from: 'One by one in the shop', swap: 'Choose: {x}' },
    ar: { total: 'المجموع', none: 'بدون', add: 'أضف', gone: 'نفد', list: 'قائمتك', open: 'شاهده في المتجر', from: 'قطعة قطعة من المتجر', swap: 'اختر: {x}' },
    de: { total: 'Summe', none: 'Ohne', add: 'Dazu', gone: 'ausverkauft', list: 'Ihre Liste', open: 'Im Shop ansehen', from: 'Stück für Stück im Shop', swap: 'Auswählen: {x}' },
    fr: { total: 'Total', none: 'Sans', add: 'Ajouter', gone: 'épuisé', list: 'Votre liste', open: 'Voir dans la boutique en ligne', from: 'Pièce par pièce dans la boutique en ligne', swap: 'Choisir : {x}' },
    es: { total: 'Total', none: 'Sin', add: 'Añadir', gone: 'agotado', list: 'Su lista', open: 'Ver en la tienda en línea', from: 'Pieza a pieza en la tienda en línea', swap: 'Elegir: {x}' },
  },
  data: `"set": { "places": [
     { "id": "lamp", "name": "Lamp", "optional": true, "options": [ { "id": "arc", "name": "Arc lamp", "price": 145, "tall": 185, "picture": "arc.jpg", "link": "https://...", "note": "Reaches over the chair" } ] } ],
   "start": { "lamp": "arc", "plant": "" }, "always": [ ["Delivery", 25] ], "note": "VAT included." }
  Three to six places, in the order in which they stand. name: one word for the label on the shelf. Two to five options each; a place with "optional": true may have a single one and may stay empty.
  picture: one file or the https:// address of a photo in the shop. Best are pictures without a ground (PNG, WebP, SVG). Photos have one: "ground": "#ffffff" beside "places" is its color, and the shelf takes it, so that no edges show. It also helps where a piece gets lost on the ground of the look. An SVG may be recolored for one option with "p1" to "p4".
  tall: the real height in centimetres, of all options or of none. The pieces then stand to scale: nothing should be ten times as high as the smallest. Cut the pictures close to the thing: air above it counts as height.
  price: a number. link: its page in the shop; the list then leads there piece by piece. note: what the price covers, a size, one honest reason. "gone": true: sold out, still shown, not to be chosen.
  start: the set you would put together yourself, "" for a place that begins empty. always: lines that come on top, whatever is chosen.`,
  sums: x => [...all(x).map(o => o?.price), ...list(x.always).map(a => a?.[1])], reads: { '': 'places start always note ground', places: 'id name optional options', 'places.options': 'id name price picture tall note link gone p1 p2 p3 p4' },
  act: c => linked(c.data) ? '#set-list' : undefined,
  // the script needs the numbers and the words, not the pictures: they stand in the page
  keep: x => ({ places: x.places.map(p => ({ id: p.id, name: p.name, options: p.options.map(({ id, name, price, link, note }) => ({ id, name, price, link, note })) })), start: begin(x), always: x.always }),
  check(x) {
    const bad = [], say = t => bad.push(`"set": ${t}`), ps = list(x.places).map(p => ({ ...p, options: list(p?.options).map(o => ({ ...o })) })), id = v => typeof v === 'string' && /^[^.\s&=#]+$/.test(v);
    if (ps.length < 3) say('needs "places", a list of three to six kinds of things that are bought together'); if (ps.length > 6) say(`${ps.length} places: more than six cannot be told apart on a phone. Make two sets of them`);
    if (new Set(ps.map(p => p.id)).size < ps.length) say('two places have the same id'); const talls = ps.flatMap(p => p.options.map(o => o.tall)), some = talls.some(v => v != null);
    for (const p of ps) {
      const at = p.name || p.id || 'a place', os = p.options; if (!id(p.id) || !p.name) say(`${at} needs "id" (in quotes, without spaces) and "name"`); if (os.length < (p.optional ? 1 : 2) || os.length > 5) say(`${at} needs two to five "options"${os.length === 1 ? ', or "optional": true if people may leave it out' : ''}`);
      if (new Set(os.map(o => o.id)).size < os.length) say(`two options of ${at} have the same id`); if (os.length && os.every(o => o.gone) && !p.optional) say(`everything in ${at} is sold out`);
      for (const o of os) { const it = `${at}: ${o.name || o.id || 'an option'}`; if (!id(o.id) || !o.name) say(`${it} needs "id" (in quotes, without spaces) and "name"`); if (typeof o.price !== 'number' || !(o.price >= 0)) say(`${it} needs "price" as a number, without quotes or currency: 47.5`);
        if (!o.picture) say(`${it} has no "picture": here people choose by eye`); if (some && !(typeof o.tall === 'number' && o.tall > 0)) say(`${it} needs "tall", its height in centimetres as a number, because others have one`); if (o.link && !/^(https?:\/\/|[^:]*$)/i.test(o.link)) say(`${it}: "link" is a page in the shop, not ${o.link}`); }
      const first = x.start?.[p.id]; if (first === '' ? !p.optional : first != null && !os.some(o => o.id === first)) say(first === '' ? `"start" leaves ${at} empty, but it is not "optional"` : `"start": there is no ${first} in ${at}`); else if (first && os.find(o => o.id === first).gone) say(`"start" shows ${at}: ${first}, which is sold out`);
    }
    for (const k of Object.keys(Object(x.start))) if (!ps.some(p => p.id === k)) say(`"start": there is no place "${k}"`);
    if (x.ground != null && !solid(x.ground)) say(`"ground" is the color behind the photos, such as "#ffffff", not ${JSON.stringify(x.ground)}`);
    for (const a of x.always == null ? [] : [x.always].flat()) if (!Array.isArray(a) || typeof a[1] !== 'number') { say('"always" is a list of lines with a number: [["Delivery", 47.5]]'); break; } return bad;
  },
  html({ data: x, d, note, esc, t, btn, load, money, tag, go, ratio, say }) {
    const start = begin(x), ps = x.places, with_ = [...list(x.always).map(a => `${a[0]} ${money(a[1])}`), x.note].filter(Boolean).join(' · '), half = ps.length > 3 ? Math.ceil(ps.length / 2) : ps.length, most = Math.max(...all(x).map(o => o.tall || 1)), shop = linked(x), now = p => p.options.find(o => o.id === start[p.id]), lines = list(x.always);
    // a photo that is a file here says its size, so nothing moves when it arrives, and whether it brings a ground of its own
    const seen = new Map(), known = o => b => { const f = facts(b); seen.set(o.picture, f || {}); return f ? ` width="${f.w}" height="${f.h}"` : ''; }; for (const o of all(x)) if (!/\.svg$/i.test(o.picture)) load(o.picture, known(o));
    const web = o => /^https:/i.test(o.picture), photos = all(x).filter(o => web(o) || seen.get(o.picture)?.flat), dyed = [...new Set(photos.map(o => seen.get(o.picture)?.color || ''))], ground = x.ground || (photos.length ? dyed.length === 1 && dyed[0] || '#ffffff' : ''), sum = ps.reduce((n, p) => n + (now(p)?.price || 0), 0) + lines.reduce((n, a) => n + a[1], 0);
    if (photos.length && !x.ground) note(dyed.length === 1 && dyed[0] ? `set: the shelf has the color behind your photos, ${dyed[0]}. Another one: "ground": "#f4f1ec"` : 'set: the shelf is white, as most photos are behind the thing. If yours have another color there, give it as "ground": "#f4f1ec"');
    if (all(x).every(o => o.tall == null)) note('set: no "tall", so all pieces stand equally high. With the real heights in centimetres they stand to scale');
    { const [low, ...more] = all(x).filter(o => o.tall).sort((a, b) => a.tall - b.tall), high = more.at(-1); if (high && low.tall < high.tall / 10) note(`set: "${low.name}" (${low.tall} cm) is not a tenth as high as "${high.name}" (${high.tall} cm) and gets lost on a phone. Put things of like size together, or leave "tall" out everywhere`); }
    { const none = shop ? all(x).filter(o => !o.link).map(o => `"${o.name}"`) : []; if (none.length) note(`set: ${none.join(', ')} ${none.length > 1 ? 'have' : 'has'} no "link", so the list names ${none.length > 1 ? 'them' : 'it'} without a way into the shop`); }
    // a drawing gets the proportions of its viewBox and stands on the shelf, whatever room is left above it
    const see = o => { const pic = load(o.picture, known(o)), own = Object.entries(colors(o)).filter(([, v]) => v).map(([k, v]) => `;--${k}:${v}`).join(''), box = /viewBox="\s*[\d.-]+[\s,]+[\d.-]+[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(/^<svg\b[^>]*>/.exec(pic)?.[0]); return [box ? pic.replace(/^<svg\b(?![^>]*preserveAspectRatio)/, '<svg preserveAspectRatio="xMidYMax meet"').replace(/^<svg\b/, `<svg data-ratio="${+(box[1] / box[2]).toFixed(4)}"`) : pic, own]; };
    const stand = (o, on) => { const [got, own] = see(o), pic = got.replace(' loading="lazy"', on ? '' : ' fetchpriority="low"'); return `<span class="pic" data-id="${esc(o.id)}" style="--tall:${+((o.tall || 1) / most).toFixed(4)}${esc(own)}"${on ? '' : ' hidden'}>${pic}</span>`; };
    const longest = p => [...p.options.map(o => money(o.price)), ...(p.optional ? [t('add')] : [])].sort((a, b) => b.length - a.length)[0], place = p => { const o = now(p); return `<li class="place" data-place="${esc(p.id)}"><a href="#pick-${esc(p.id)}"><span class="stand">${p.options.map(q => stand(q, q === o)).join('')}${p.optional ? `<span class="pic gap" data-id=""${o ? ' hidden' : ''}><b>+</b></span>` : ''}</span><span class="label"><span class="kind">${esc(p.name)}</span> <b data-room="${esc(longest(p))}">${esc(o ? money(o.price) : t('add'))}</b></span></a></li>`; };
    const option = (p, o) => { const on = o.id === start[p.id], [pic, own] = o.id ? see(o) : ['<b>–</b>', '']; return `<label><input type="radio" name="${esc(p.id)}" value="${esc(o.id)}"${on ? ' checked' : ''}${o.gone ? ' disabled' : ''}><span class="thumb" aria-hidden="true"${own ? ` style="${esc(own.slice(1))}"` : ''}>${pic}</span><span class="name">${esc(o.name)}</span> ${o.id ? `<b>${esc(o.gone ? t('gone') : money(o.price))}</b>` : ''}</label>`; };
    const about = (p, o, on) => `<p class="now${on ? ' on' : ''}" data-id="${esc(o?.id || '')}"><span class="kind">${esc(p.name)}</span> <b>${esc(o?.name || t('none'))}</b> <span class="note">${esc(o?.note || '')}</span>${o?.link ? ` <a class="shop" href="${esc(o.link)}">${esc(t('open'))}</a>` : ''}</p>`;
    const reach = go[0] !== '#' || go === '#where' || list(d.facts).some(f => /href="(mailto|tel):/.test(say([].concat(f)[1] ?? ''))), row = (words, n, more = '') => `<li><p>${words}</p><b class="sum">${esc(money(n))}</b>${more}</li>`, ink = ground && (ratio('#111111', ground) >= 4.5 ? '#111111' : '#ffffff');
    return `<section class="way set" id="way" data-way="set">
<h1>${esc(d.title)}</h1>
<div class="shelf${ps.length < 5 ? ' one' : ''}" style="--n:${ps.length}${ground ? `;--ground:${ground};--on-ground:${ink}` : ''}">
${[ps.slice(0, half), ps.slice(half)].filter(b => b.length).map(b => `<ul class="board" style="--m:${b.length}">${b.map(place).join('\n')}</ul>`).join('\n')}</div>
<div class="tray"${ground ? ` style="--ground:${ground};--on-ground:${ink}"` : ''}>${ps.map(p => `<fieldset class="pick" id="pick-${esc(p.id)}" data-place="${esc(p.id)}" tabindex="-1"><legend class="hear">${esc(t('swap', { x: p.name }))}</legend><div class="about">${[...p.options, ...(p.optional ? [null] : [])].map(o => about(p, o, (o || undefined) === now(p))).join('')}</div>
<div class="opts">${[...p.options, ...(p.optional ? [{ id: '', name: t('none') }] : [])].map(o => option(p, o)).join('')}</div></fieldset>`).join('\n')}</div>
<p class="text">${esc(d.text)}</p>
<div class="foot"><p class="total"><span>${esc(t('total'))}${tag()}</span> <b class="d">${esc(money(sum))}</b></p>${shop ? btn(go === '#set-list' ? d.action : t('list'), ' data-list', '#set-list') : btn(d.action, ' data-order')}${with_ ? `<p class="with">${esc(with_)}</p>` : ''}</div>
${shop ? `<div class="bill" id="set-list" tabindex="-1"><h2>${esc(t('list'))}</h2><div><p class="how">${esc(t('from'))}</p><ul>${ps.map(p => { const o = now(p); return `<li data-place="${esc(p.id)}"${o ? '' : ' hidden'}><p><b>${esc(o?.name || '')}</b> <span class="note">${esc(o?.note || '')}</span></p><b class="sum">${esc(o ? money(o.price) : '')}</b><a class="shop" href="${esc(o?.link || '#')}"${o?.link ? '' : ' hidden'} aria-label="${esc(`${t('open')}: ${o?.name || ''}`)}">${esc(t('open'))}</a></li>`; }).join('')}${lines.map(a => row(esc(a[0]), a[1])).join('')}<li class="all"><p>${esc(t('total'))}</p><b class="sum">${esc(money(sum))}</b></li></ul>${reach ? btn(d.action, ' data-order', go[0] === '#' ? '#where' : go) : ''}</div></div>` : ''}
</section>`;
  },
};
