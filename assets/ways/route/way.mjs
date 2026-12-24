// The page is the map: a drawn road runs down it, and the space between two stops is the real way between them.
import { named } from '../drawing.mjs';
import { run } from '../hours.mjs';
const times = locale => run('route/times.js').times(locale), kinds = ['road', 'path', 'water', 'wire'];

export default {
  id: 'route', name: { en: 'Follow the route', ar: 'على الطريق', de: 'Die Strecke entlang', fr: 'Suivre le parcours', es: 'Seguir el recorrido' }, first: true, scripts: ['route/times.js'],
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
  cost: 'One small drawing for each stop, or none. The road, the milestones and the sum follow the times, also when one changes. Script 13 KB, GSAP 26 KB more over the network.',
  looks: ['travel', 'cutout', 'field', 'toybox', 'poster', 'print', 'friendly', 'workshop'],
  phone: 'The road runs along one side and swings across the page between two stops; the words stand beside it.',
  without: 'No script: a list of stops in order, with times, along a plain line, spaced as on the road. No GSAP: the road follows the scroll directly. Reduced motion: the traveller stands at the last stop reached. Listeners hear a numbered list, times in the headings.',
  words: {
    en: { route: 'The route', stop: 'Stop {n} of\u00a0{all}', start: 'the start', from: '{x} from the start', whole: 'from start to finish', unread: 'Only you see this. No clear time in “{l}”, so the total is left out. Write it like this: 13:50 or 1:50 pm' },
    ar: { route: 'خط السير', stop: 'المحطة {n} من\u00a0{all}', start: 'نقطة البداية', from: '{x} من البداية', whole: 'من البداية إلى النهاية', unread: 'هذا السطر يظهر لك وحدك. الوقت غير واضح في «{l}»، لذلك حذفنا المدة الكاملة. اكتبه هكذا: 13:50 أو 1:50 م' },
    de: { route: 'Die Strecke', stop: 'Halt {n} von\u00a0{all}', start: 'der Start', from: '{x} vom Start', whole: 'von Anfang bis Ende', unread: 'Das sehen nur Sie. Die Uhrzeit in „{l}“ ist nicht klar, darum fehlt die Gesamtdauer. So wird sie verstanden: 13:50' },
    fr: { route: 'Le parcours', stop: 'Étape {n} sur\u00a0{all}', start: 'le départ', from: '{x} depuis le départ', whole: 'du départ à l’arrivée', unread: 'Vous seul voyez ceci. L’heure n’est pas claire dans « {l} », la durée totale est donc retirée. À écrire ainsi : 13:50' },
    es: { route: 'El recorrido', stop: 'Parada {n} de\u00a0{all}', start: 'la salida', from: '{x} desde la salida', whole: 'de principio a fin', unread: 'Esto solo se ve aquí. No está clara la hora en «{l}», por eso falta la duración total. Se escribe así: 13:50' },
  },
  data: `"route": { "kind": "road", "title": "Out at ten, back by two", "stops": [ { "time": "10:00", "name": "Howth station", "text": "one or two sentences", "fact": "what waits, a price, a distance", "mark": "#boat" },
    { "time": "10:25", "name": "West Pier", "text": "", "far": 8, "leg": "on foot along the harbour" } ],
   "end": { "time": "13:50", "name": "Back at the station", "text": "", "far": 35, "leg": "down the old tram path", "price": "€58", "per": "per person, food included", "more": [["7.5 km", "on foot"]] } }
  Four to eight stops. The first is where people set out, so it has no far and no leg. kind: road (cars, vans), path (on foot), water (boats), wire (thin; goods, a cable car). far: the way from the stop before, in minutes; it sets the space between them, and "8 min" stands before the words of leg. Without far the difference of the times counts. time: as people write it, "13:50", "1:50 pm", "3 Uhr nachmittags". "unit": "km" or "day" when the way is counted in those; stops without a clock time need "at": 3 (counted from the start).
  mark: a drawing beside the stop: a <symbol id="boat" viewBox="..."> inside <defs> of the picture, or any group in it. "picture": true at one stop shows the whole picture there. The total comes from the times. The prices stand in #end: "menu": ["The walk", ["Prices", "#end"]].
`,
  reads: { '': 'kind title stops end unit', stops: 'time name text fact far leg mark picture at', end: 'time name text far leg price per more at' },
  sums: x => [x.end?.price],
  check(x, { pic, locale }) {
    const s = [].concat(x.stops || []), bad = [], say = t => bad.push(`"route"${t[0] === ':' ? '' : ' '}${t}`); if (s.length < 4) return ['"route" needs "stops": four to eight true ones']; if (s.length > 8) say('has more than eight stops: join some, or show the most important');
    if (x.kind && !kinds.includes(x.kind)) say(`: "kind" is one of ${kinds.join(', ')}`); if (!x.end?.name || !x.end.price) say('needs "end": where and when it ends, with "name", "time" and "price" (a word such as "Free" will do)');
    const { plan, spell } = times(locale); { let ok = !/^(min.|hour|day.)/i.test(x.unit); try { spell(1, x.unit || 'min'); } catch { ok = false; } if (!ok) say(`: "unit" is "km" or "day", not ${JSON.stringify(x.unit)}. Without it the way counts in minutes, and long ones are written in hours`); }
    if (x.end?.more && !(Array.isArray(x.end.more) && x.end.more.every(m => Array.isArray(m) && m.length))) say(`: "more" of "end" is a list of rows, each a figure and its words: [["7.5 km", "on foot"]], not ${JSON.stringify(x.end.more)}`);
    s.forEach((q, i) => { if (!q.name || !q.text || !q.time) say(`: stop ${i + 1} needs "time", "name" and "text"`); if (q.mark && !(pic?.svg && new RegExp(`\\bid="${named(q.mark)}"`).test(pic.svg))) say(`: there is no ${q.mark} in the picture (SVG)`); });
    if (s.every(q => q.time)) {
      const list = [...s, x.end || {}], clock = (x.unit || 'min') === 'min', name = i => i < s.length ? `stop ${i + 1}` : '"end"', odd = [];
      // first whether each time and each way can be read at all, then whether they follow each other
      list.forEach((q, i) => {
        if (i && q.far != null && q.far !== '' && !(+q.far > 0)) odd.push(`: ${name(i)} needs "far" as a number, without words: 30, not ${JSON.stringify(q.far)}`);
        if (q.at != null ? isNaN(+q.at) : clock && isNaN(plan([{ time: q.time }])[0].from)) odd.push(`: ${name(i)} ${q.at != null ? `needs "at" as a number, without words: 3, not ${JSON.stringify(q.at)}` : q.time ? `has "${q.time}", which the page cannot read as a time. Write 13:50 or 1:50 pm` : 'needs its "time"'}`);
      });
      if (!odd.length) plan(list, x.unit).forEach((q, i, all) => { if (i && !(q.gap > 0)) odd.push(`: ${name(i)} needs ${clock ? 'a time later than the one before, or "at"' : '"far", counted from the stop before, or "at", counted from the start'}`); else if (q.doubt) odd.push(`: ${name(i)}, "${q.time}", comes ${Math.round(q.doubt / 60)} hours after the one before, "${all[i - 1].time}". Morning or afternoon? Write 13:50 or 1:50 pm, and 01:50 for the night`); });
      odd.forEach(say);
    }
    if (s.filter(q => q.picture).length > 1) say('shows the picture at more than one stop'); return bad;
  },
  // the page reads its times where people read them
  keep: () => undefined,
  html(c) {
    const { data, esc, say, t, art, btn, tag, note, asPrice } = c, unit = data.unit || 'min', { plan, spell } = times(c.locale), given = [...data.stops, data.end], all = plan(given, unit), n = all.length - 1, end = all[n], num = c.number, len = v => spell(v, unit), box = /viewBox="([^"]+)"/.exec(art)?.[1] || '0 0 400 400';
    all.forEach((s, i) => { if (s.hour) note(`"route": ${i < n ? `stop ${i + 1}` : '"end"'}, "${s.time}", counts as ${s.hour}. If minutes are meant, write them in figures: 9:15`); });
    if (all[0].far || all[0].leg) note('"route": stop 1 is the start, so nothing shows its "far" and "leg", and the sum counts from there. If people set out somewhere else, make that place the first stop');
    all.forEach((s, i) => { if (i && unit === 'min' && [s, all[i - 1]].every(q => q.at == null) && s.far > s.step) note(`"route": the way to ${i < n ? `stop ${i + 1}` : '"end"'} takes ${s.far} minutes, but only ${s.step} lie between "${all[i - 1].time}" and "${s.time}". One of them is wrong`); });
    { const i = data.stops.findIndex(q => q.picture && q.picture !== true); if (i >= 0) note(`"route": stop ${i + 1} shows the picture of the whole page, not ${JSON.stringify(data.stops[i].picture)}: "picture" can only be true there`); }
    // (from one clock time to the next is not the length of the way: people stay a while)
    const leg = s => { const v = s.far ?? (unit === 'min' ? null : s.gap); return s.leg || v ? `<p class="leg">${v ? `<b class="d">${esc(len(v))}</b> ` : ''}${esc(s.leg || '')}</p>` : ''; };
    const mark = s => s.picture && art ? `<div class="mark whole" aria-hidden="true">${art.replace(/\sid="[^"]*"/g, '').replace(/<defs>[\s\S]*?<\/defs>/g, '')}</div>` : s.mark ? `<svg class="mark"${new RegExp(`<symbol[^>]*\\bid="${named(s.mark)}"`).test(art) ? '' : ` viewBox="${box}" data-crop`} aria-hidden="true"><use href="${esc(s.mark.replace(/^#?/, '#'))}"/></svg>` : '';
    const head = (s, own) => `<h3>${s.time ? `<span class="d time">${esc(s.time)}</span> ` : ''}<span>${esc(s.name)}</span></h3>${s.text ? `<p>${say(s.text)}${s.fact ? '' : tag(own, '')}</p>` : ''}`, total = (a, b, mark, is = '') => `<div><dt>${esc(b)}${mark}</dt><dd class="d"${is}>${esc(a)}</dd></div>`, far = (s, i) => !i || s.far == null ? '' : ` data-far="${esc(s.far)}"`;
    return `<section class="way route" id="way" data-way="route"${unit === 'min' && given.every(s => s.at == null) ? ' data-clock' : ''} data-kind="${kinds.includes(data.kind) ? data.kind : 'road'}">
<h2>${esc(data.title || t('route'))}${tag(data)}</h2>
<ol>${all.slice(0, n).map((s, i) => `
<li style="--leg:${s.part}"${far(s, i)} data-at="${esc(`${t('stop', { n: num(i + 1), all: num(n) })}|${s.from ? t('from', { x: len(s.from) }) : t('start')}`)}">${i ? leg(s) : ''}<div class="stop">${s.picture ? '' : mark(s)}${head(s, given[i])}${s.fact ? `<p class="fact">${say(s.fact)}${tag(given[i], s.fact)}</p>` : ''}${s.picture ? mark(s) : ''}</div></li>`).join('')}
</ol>
<div class="end" id="end" style="--leg:${end.part}"${far(end, n)}>${leg(end)}<div class="stop">${head(end, {})}</div>
<dl>${total(len(end.from), t('whole'), tag({}, '0'), ' data-sum')}${(end.more || []).map(m => total(typeof m[0] === 'number' ? num(m[0], { useGrouping: 'min2' }) : m[0], m[1], tag(m, m[0]))).join('')}${total(asPrice(end.price), end.per || '', tag(data.end, end.price))}</dl><p class="go">${btn()}</p></div>
<div class="edge" aria-hidden="true"><p><b></b> <span></span></p></div>
</section>`;
  },
};
