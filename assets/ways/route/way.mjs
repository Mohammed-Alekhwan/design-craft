// The page is the map: a drawn road runs down it, and the space between two stops is the real way between them.
const west = s => String(s ?? '').replace(/[\u0660-\u0669]/g, c => c.charCodeAt(0) & 15);
// "10:25", "2.30 pm", "5:40 ص" as minutes since midnight
const clock = s => { const m = /(\d{1,2})(?:[:.](\d{2}))?\s*(.*)/.exec(west(s)); if (!m) return NaN; let h = +m[1]; if (h < 12 && /^(p\.?m|م|ظ|ع)/i.test(m[3])) h += 12; if (h === 12 && /^(a\.?m|ص)/i.test(m[3])) h = 0; return h * 60 + +(m[2] || 0); };
// How far every stop is from the start, and how long the way to it is. The end counts as the last one.
export function plan(x) {
  const min = (x.unit || 'min') === 'min'; let was = 0, sum = 0, first = 0;
  const all = [...(x.stops || []), x.end || {}].map((s, i) => { sum += i ? +s.far || 0 : 0; let at = s.at ?? (min ? clock(s.time) : sum); if (min && i) while (at < was) at += 1440; const gap = i ? s.far ?? at - was : 0; if (!i) first = at; was = at; return { ...s, from: at - first, gap }; });
  const most = Math.max(...all.map(s => s.gap)); return all.map(s => ({ ...s, part: +(s.gap / most || 0).toFixed(3) }));
}
// 80 -> "1 h 20 min", "ساعة و20 دقيقة"; 7.5 -> "7.5 km"
const spell = (n, unit, { arabic, locale }) => {
  const one = (v, u) => u === 'day' || arabic ? new Intl.NumberFormat(locale, { style: 'unit', unit: { min: 'minute', h: 'hour', km: 'kilometer', day: 'day' }[u], unitDisplay: u === 'km' ? 'short' : 'long' }).format(v) : `${new Intl.NumberFormat(locale).format(v)}\u00a0${u}`;
  if (unit !== 'min') return one(n, unit); const h = Math.floor(n / 60), m = Math.round(n % 60); return [h && one(h, 'h'), (m || !h) && one(m, 'min')].filter(Boolean).join(arabic ? ' و' : ' ');
};
const kinds = ['road', 'path', 'water', 'wire'];

export default {
  id: 'route', name: { en: 'Follow the route', ar: 'على الطريق', de: 'Die Strecke entlang', fr: 'Suivre le parcours', es: 'Seguir el recorrido' }, first: true, scripts: [],
  line: {
    en: 'The page is the map: a drawn road leaves the first screen and runs from stop to stop, and the longer the real way, the longer the road.',
    ar: 'الصفحة هي الخريطة: طريق مرسوم يخرج من الشاشة الأولى ويمر بالمحطات واحدة بعد أخرى، وكلما طالت المسافة في الواقع طال الطريق.',
    de: 'Die Seite ist die Karte: Eine gezeichnete Straße beginnt ganz oben und läuft von Halt zu Halt. Je länger der Weg in Wirklichkeit, desto länger die Straße.',
    fr: 'La page est la carte : une route dessinée part du premier écran et va d’étape en étape ; plus le vrai trajet est long, plus la route est longue.',
    es: 'La página es el mapa: un camino dibujado sale de la primera pantalla y va de parada en parada; cuanto más largo es el trayecto real, más largo es el camino.',
  },
  answers: 'Where does it go, or where does it come from? When am I where?', fits: ['site', 'shop', 'place', 'event', 'work'],
  needs: 'four or more true stops, each with a time or a distance',
  not: ['steps that happen in one place: then one picture that changes (story)', 'people who have to find the way with it: they need a real street map', 'opening hours or a price list bent into a road'],
  asks: {
    en: 'The stops in order, with the time at each, how long the way between them takes, and what waits there.',
    ar: 'المحطات بترتيبها، ووقت كل محطة، ومدة الطريق بينها، وما الذي ينتظر الناس فيها.',
    de: 'Die Halte der Reihe nach, mit der Uhrzeit an jedem, wie lange der Weg dazwischen dauert und was dort wartet.',
    fr: 'Les étapes dans l’ordre, avec l’heure à chacune, la durée du trajet entre elles et ce qui attend les gens sur place.',
    es: 'Las paradas en orden, con la hora de cada una, cuánto dura el trayecto entre ellas y qué espera allí.',
  },
  cost: 'One small drawing for each stop, or none. The road draws itself from the times. When a time changes, change one line. Script 9 KB, GSAP 34 KB more over the network.',
  looks: ['travel', 'cutout', 'field', 'toybox', 'poster', 'print', 'friendly', 'workshop'],
  phone: 'The road runs along one side and swings across the page between two stops; the words stand beside it.',
  without: 'No script: a list of stops in order, with times, along a plain line, spaced as on the road. No GSAP: the road follows the scroll directly. Reduced motion: the traveller stands at the last stop reached. Listeners hear a numbered list, times in the headings.',
  parts: ['scroll:draw'],
  words: {
    en: { route: 'The route', stop: 'Stop {n} of\u00a0{all}', start: 'the start', from: '{x} from the start', whole: 'from start to finish' },
    ar: { route: 'خط السير', stop: 'المحطة {n} من\u00a0{all}', start: 'نقطة البداية', from: '{x} من البداية', whole: 'من البداية إلى النهاية' },
    de: { route: 'Die Strecke', stop: 'Halt {n} von\u00a0{all}', start: 'der Start', from: '{x} vom Start', whole: 'von Anfang bis Ende' },
    fr: { route: 'Le parcours', stop: 'Étape {n} sur\u00a0{all}', start: 'le départ', from: '{x} depuis le départ', whole: 'du départ à l’arrivée' },
    es: { route: 'El recorrido', stop: 'Parada {n} de\u00a0{all}', start: 'la salida', from: '{x} desde la salida', whole: 'de principio a fin' },
  },
  data: `"route": { "kind": "road", "title": "Out at ten, back by two", "stops": [ { "time": "10:25", "name": "West Pier", "text": "one or two sentences", "fact": "what waits, a price, a distance", "far": 8, "leg": "on foot along the harbour", "mark": "#boat" } ],
   "end": { "time": "13:50", "name": "Back at the station", "text": "", "far": 35, "leg": "down the old tram path", "price": "€58", "per": "per person, food included", "more": [["7.5 km", "on foot"]] } }
  Four to eight stops. kind: road (cars, vans), path (on foot), water (boats), wire (thin; goods, a cable car). far: the way from the stop before, in minutes; it sets the space between them, and
  "8 min" stands before the words of leg. Without far the difference of the times counts. "unit": "km" or "day" when the way is counted in those; stops without a clock time need "at": 3 (counted from the start).
  mark: a drawing beside the stop: a <symbol id="boat" viewBox="..."> inside <defs> of the picture, or any group in it. "picture": true at one stop shows the whole picture there. The total comes from the times.
  "example": true while the client has not confirmed the prices.`,
  check(x, { pic }) {
    const s = x.stops || [], bad = [], say = t => bad.push(`"route"${t[0] === ':' ? '' : ' '}${t}`); if (s.length < 4) return ['"route" needs "stops": four to eight true ones']; if (s.length > 8) say('has more than eight stops: join some, or show the most important');
    if (x.kind && !kinds.includes(x.kind)) say(`: "kind" is one of ${kinds.join(', ')}`); if (!x.end?.name || !x.end.price) say('needs "end": where and when it ends, with "name", "time" and "price" (a word such as "Free" will do)');
    s.forEach((q, i) => { if (!q.name || !q.text || !q.time) say(`: stop ${i + 1} needs "time", "name" and "text"`); if (q.mark && !(pic?.svg && new RegExp(`\\bid="${q.mark.slice(1)}"`).test(pic.svg))) say(`: there is no ${q.mark} in the picture (SVG)`); });
    plan(x).forEach((q, i) => { if (!Number.isFinite(q.from) || i && !(q.gap > 0)) say(`: ${i < s.length ? `stop ${i + 1}` : '"end"'} needs a time later than the one before, or "at"`); else if (!x.unit && i && q.gap > 720) say(`: ${i < s.length ? `stop ${i + 1}` : '"end"'} comes ${Math.round(q.gap / 60)} hours after the one before. Morning or afternoon? Write 13:50 or 1:50 pm`); });
    if (s.filter(q => q.picture).length > 1) say('shows the picture at more than one stop'); return bad;
  },
  html(c) {
    const { data, esc, t, art, btn } = c, all = plan(data), n = all.length - 1, end = all[n], unit = data.unit || 'min', num = v => new Intl.NumberFormat(c.locale).format(v), len = v => spell(v, unit, c), box = /viewBox="([^"]+)"/.exec(art)?.[1] || '0 0 400 400';
    // (from one clock time to the next is not the length of the way: people stay a while)
    const leg = s => { const v = s.far ?? (unit === 'min' ? null : s.gap); return s.leg || v ? `<p class="leg">${v ? `<b class="d">${esc(len(v))}</b> ` : ''}${esc(s.leg || '')}</p>` : ''; };
    const mark = s => s.picture && art ? `<div class="mark whole" aria-hidden="true">${art.replace(/\sid="[^"]*"/g, '').replace(/<defs>[\s\S]*?<\/defs>/g, '')}</div>` : s.mark ? `<svg class="mark"${new RegExp(`<symbol[^>]*\\bid="${s.mark.slice(1)}"`).test(art) ? '' : ` viewBox="${box}" data-crop`} aria-hidden="true"><use href="${esc(s.mark)}"/></svg>` : '';
    const head = s => `<h3>${s.time ? `<span class="d time">${esc(s.time)}</span> ` : ''}<span>${esc(s.name)}</span></h3>${s.text ? `<p>${esc(s.text)}</p>` : ''}`, total = (a, b) => `<div><dt>${esc(b)}</dt><dd class="d">${esc(a)}</dd></div>`;
    return `<section class="way route" id="way" data-way="route" data-kind="${kinds.includes(data.kind) ? data.kind : 'road'}">
<h2>${esc(data.title || t('route'))}</h2>
<ol>${all.slice(0, n).map((s, i) => `
<li style="--leg:${s.part}" data-at="${esc(`${t('stop', { n: num(i + 1), all: num(n) })}|${s.from ? t('from', { x: len(s.from) }) : t('start')}`)}">${i ? leg(s) : ''}<div class="stop">${s.picture ? '' : mark(s)}${head(s)}${s.fact ? `<p class="fact">${esc(s.fact)}</p>` : ''}${s.picture ? mark(s) : ''}</div></li>`).join('')}
</ol>
<div class="end" style="--leg:${end.part}">${leg(end)}<div class="stop">${head(end)}</div>
<dl>${total(len(end.from), t('whole'))}${(end.more || []).map(([a, b]) => total(a, b)).join('')}${total(end.price, [end.per, data.example && t('example')].filter(Boolean).join(', '))}</dl><p class="go">${btn()}</p></div>
<div class="edge" aria-hidden="true"><p><b></b> <span></span></p></div>
</section>`;
  },
};
