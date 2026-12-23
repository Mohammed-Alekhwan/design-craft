// The day as one line: what holds now, what is left of the day, what comes later.
const min = t => { const [h, m] = String(t).split(':'); return h * 60 + +m; }, names = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
// a time as people say it: 7 am, 11:30, 16 Uhr
const clock = (n, locale) => { const f = o => new Intl.DateTimeFormat(locale, { timeZone: 'UTC', hour: 'numeric', ...(/^(en|ar)/.test(locale) ? { hour12: true } : {}), ...o }).format(new Date((n % 1440) * 6e4)), s = f(n % 60 ? { minute: '2-digit' } : {}); return (/^\d+$/.test(s) ? f({ minute: '2-digit' }) : s).replace(/^0(?=\d)/, '').replace(/([AP])M$/, x => x.toLowerCase()); };
const days = s => String(s || '').toLowerCase().match(/[a-z]+|\d{4}-\d\d-\d\d/g) || [];

export default {
  id: 'today', name: { en: 'Today', ar: 'اليوم عندنا', de: 'Heute', fr: 'Aujourd’hui', es: 'Hoy' }, first: false, scripts: ['town.js'],
  line: {
    en: 'The page is the day itself: what is over is filled in, what is left stays open, and the biggest words say what you have right now.',
    ar: 'الصفحة هي اليوم نفسه: ما مضى منه يُملأ، وما بقي يظل مفتوحًا، وأكبر الكلمات تقول ما عندكم في هذه اللحظة.',
    de: 'Die Seite ist der Tag selbst: Was vorbei ist, ist ausgefüllt, was noch kommt, bleibt offen, und die größten Worte sagen, was es gerade jetzt gibt.',
    fr: 'La page est la journée même : ce qui est passé est rempli, ce qui reste est ouvert, et les plus grands mots disent ce qu’il y a en ce moment.',
    es: 'La página es el propio día: lo que ya pasó aparece relleno, lo que queda sigue abierto y las palabras más grandes dicen qué hay ahora mismo.',
  },
  answers: 'Are you open, and what is on now?', fits: ['place', 'shop', 'event', 'site'],
  needs: 'a named person who writes the day’s list, or a programme that is fixed in advance, and true opening hours',
  not: ['nobody will write the list: an old one is worse than none', 'the offer is the same all day and all year', 'by appointment only', 'open day and night: the line has no ends'],
  asks: {
    en: 'Who changes the list, and at what hour. Your opening hours, and what you have in each part of the day.',
    ar: 'من يغيّر القائمة، وفي أي ساعة. وأوقات الدوام، وما عندكم في كل جزء من اليوم.',
    de: 'Wer die Liste ändert und um welche Uhrzeit. Ihre Öffnungszeiten und was es in jedem Teil des Tages gibt.',
    fr: 'Qui change la liste, et à quelle heure. Vos horaires, et ce que vous avez à chaque moment de la journée.',
    es: 'Quién cambia la lista y a qué hora. El horario de apertura y qué hay en cada parte del día.',
  },
  cost: 'Two minutes a day for one person: the list is plain text at the top of index.html, or in a file of its own. Script 12 KB, nothing else is loaded.',
  looks: ['poster', 'print', 'grid', 'field', 'cutout', 'boutique', 'night', 'travel'],
  phone: 'The same line across the screen, a finger wide for every part of the day, with the list under it. The button stays at the lower edge.',
  without: 'No script: the parts of the day with their hours, and the list as plain text with the day it was written for. Reduced motion: the light changes at once. Keyboard: every part of the day is a button. Listeners hear the new words once.',
  parts: ['hero:menu-board', 'own:day-bar'],
  words: {
    en: { now: '{w} until {t}', later: '{w} from {t}', past: '{w}: over for today', then: 'After that: {w} from {t}.', again: 'Open again {d} at {t}.', first: 'First: {w} until {t}.', ahead: 'Later today.', gone: 'Earlier today.', isnow: 'Right now: {s}.', mark: 'Now {t}', back: 'Back to now, {t}', line: 'The day', left: '{n} left', out: 'sold out', starts: 'starts {in}', on: 'on now', over: 'over', to: '{a} to {b}', isopen: 'open', day: 'Day', every: 'every day', next: 'tomorrow', old: 'This list is from {d}. The one for {e} is not up yet.', usual: 'The list for {e} is not up yet. This is what we have every day.', none: 'Nothing is listed for this part of the day.', owner: 'This is the part you change. After "Day:" write the date it is for. Then, under each part of the day, one line for each thing: name - price - how it stands. How it stands is what you like: 6 left, sold out, or a time such as 16:30. Save, and look at the page.' },
    ar: { now: '{w} حتى {t}', later: '{w} من {t}', past: '{w}: انتهى اليوم', then: 'بعدها: {w} من {t}.', again: 'نفتح مرة أخرى {d} الساعة {t}.', first: 'البداية مع {w} حتى {t}.', ahead: 'لاحقًا اليوم.', gone: 'في وقت سابق اليوم.', isnow: 'الآن: {s}.', mark: 'الآن {t}', back: 'ارجع إلى الآن، {t}', line: 'أوقات اليوم', left: 'المتبقي {n}', out: 'نفد', starts: 'يبدأ {in}', on: 'جارٍ الآن', over: 'انتهى', to: 'من {a} إلى {b}', isopen: 'مفتوح', day: 'اليوم', every: 'كل يوم', next: 'الغد', old: 'هذه قائمة {d}، ولم ننشر قائمة {e} بعد.', usual: 'لم ننشر قائمة {e} بعد. هذا ما نقدّمه كل يوم.', none: 'لم يُكتب شيء لهذا الوقت.', owner: 'هذا هو الجزء الذي تغيّره. اكتب بعد "اليوم:" التاريخ أو اسم اليوم. ثم تحت كل جزء من اليوم سطر لكل صنف: الاسم - السعر - حالته. والحالة كما تحب: المتبقي 6، أو نفد، أو وقت مثل 16:30. احفظ الملف ثم افتح الصفحة لتتأكد.' },
    de: { now: '{w} bis {t}', later: '{w} ab {t}', past: '{w}: für heute vorbei', then: 'Danach: {w} ab {t}.', again: 'Wieder geöffnet {d} um {t}.', first: 'Zuerst: {w} bis {t}.', ahead: 'Später heute.', gone: 'Heute schon vorbei.', isnow: 'Jetzt gerade: {s}.', mark: 'Jetzt {t}', back: 'Zurück zu jetzt, {t}', line: 'Der Tag', left: 'noch {n}', out: 'ausverkauft', starts: 'beginnt {in}', on: 'läuft gerade', over: 'vorbei', to: '{a} bis {b}', isopen: 'geöffnet', day: 'Tag', every: 'jeden Tag', next: 'morgen', old: 'Diese Liste ist von {d}. Die für {e} steht noch nicht hier.', usual: 'Die Liste für {e} steht noch nicht hier. Das haben wir jeden Tag.', none: 'Für diese Zeit steht nichts auf der Liste.', owner: 'Diesen Teil ändern Sie. Hinter "Tag:" kommt das Datum. Darunter für jeden Teil des Tages eine Zeile pro Sache: Name - Preis - Stand. Der Stand ist frei: noch 6, ausverkauft oder eine Uhrzeit wie 16:30. Speichern, dann die Seite ansehen.' },
    fr: { now: '{w} jusqu’à {t}', later: '{w} dès {t}', past: '{w} : fini pour aujourd’hui', then: 'Ensuite : {w} dès {t}.', again: 'Réouverture {d} à {t}.', first: 'D’abord : {w} jusqu’à {t}.', ahead: 'Plus tard aujourd’hui.', gone: 'Plus tôt aujourd’hui.', isnow: 'En ce moment : {s}.', mark: 'Il est {t}', back: 'Revenir à maintenant, {t}', line: 'La journée', left: 'reste {n}', out: 'épuisé', starts: 'commence {in}', on: 'en cours', over: 'terminé', to: 'de {a} à {b}', isopen: 'ouvert', day: 'Jour', every: 'tous les jours', next: 'demain', old: 'Cette liste date de {d}. Celle pour {e} n’est pas encore là.', usual: 'La liste pour {e} n’est pas encore là. Voici ce que nous avons tous les jours.', none: 'Rien n’est noté pour ce moment de la journée.', owner: 'C’est la partie à changer. Après "Jour:", la date. Puis, sous chaque moment, une ligne par chose : nom - prix - état. L’état est libre : reste 6, épuisé, ou une heure comme 16:30. Enregistrez, puis regardez la page.' },
    es: { now: '{w} hasta las {t}', later: '{w} desde las {t}', past: '{w}: se acabó por hoy', then: 'Después: {w} desde las {t}.', again: 'Abrimos de nuevo {d} a las {t}.', first: 'Primero: {w} hasta las {t}.', ahead: 'Más tarde hoy.', gone: 'Hoy, más temprano.', isnow: 'Ahora mismo: {s}.', mark: 'Ahora, {t}', back: 'Volver a ahora, {t}', line: 'El día', left: 'quedan {n}', out: 'agotado', starts: 'empieza {in}', on: 'en curso', over: 'terminado', to: 'de {a} a {b}', isopen: 'abierto', day: 'Día', every: 'todos los días', next: 'mañana', old: 'Esta lista es de {d}. La de {e} aún no está.', usual: 'La lista de {e} aún no está. Esto lo tenemos todos los días.', none: 'No hay nada apuntado para este momento del día.', owner: 'Esta es la parte que cambias. Después de "Día:" va la fecha. Luego, en cada parte del día, una línea por cosa: nombre - precio - estado. El estado es libre: quedan 6, agotado o una hora como 16:30. Guarda y mira la página.' },
  },
  data: `"hours": { "tue": ["07:00","16:00"], "wed": ["12:30","16:00","18:30","00:30"], "mon": null }, "zone": "Europe/London",      two spans a day are four times
  "today": { "parts": [ { "name": "Midday", "from": "11:00", "to": "14:00", "what": "crab rolls" } ],
   "cards": [ { "for": "2026-12-23", "note": "one sentence, if today is different", "list": { "Midday": [["Crab roll", "£6.50", 14], ["Fish soup", "£4.80", "out"], ["Choir", "free", "16:30"]] } } ],
   "file": "today.txt" }                                                             a card may name the day’s own dish: "what": { "Midday": "crab soup" }
  parts: two to six, in order. "what" stands in "{what} until 2 pm": two to four words, small first letter. "for" is a date, weekdays ("mon thu") or "every". Third value: how many are left, "out", a time (then the page counts down to it), your own words, or nothing.
  When no card is for today, the page says so and shows the one for "every", or the last one with its day and without what was left. So always write one for "every".
  In the finished page the cards are plain text at the top of index.html, and the owner changes only that: Day: 2026-12-24, the name of a part of the day (Midday, or Midday: crab soup), and under it Crab roll - £6.50 - 14 left. Tomorrow’s card can stand there tonight.
  "file" is optional: the same text in a file beside the page, read again every five minutes, so nobody touches index.html. It needs a web server.
  "example": true until the prices are confirmed: the list then says so.`,
  check(x, { d }) {
    const bad = [], p = x.parts || [], c = x.cards || [], hours = Object.entries(d.hours || {}).filter(([, h]) => h), time = t => /^\d\d:\d\d$/.test(t);
    if (!hours.length) bad.push('"today" needs "hours" in the choice file, such as {"tue": ["07:00","16:00"], "mon": null}');
    if (!d.zone) bad.push('"today" needs "zone", the town’s own clock, such as "Europe/London"');
    for (const [k, h] of hours) if (!names.includes(k) || h.length % 2 || !h.every(time)) bad.push(`"hours": ${k} must be two or four times such as "07:00"`);
    if (p.length < 2 || p.length > 6) bad.push('"today" needs two to six "parts" of the day');
    for (const q of p) { if (!q.name || !q.what || !time(q.from) || !time(q.to)) bad.push(`"today": the part "${q.name || '?'}" needs name, what, from and to`); else if (q.what.length > 28) bad.push(`"today": "${q.what}" is too long for the biggest words on the page. Two to four words`); }
    if (!c.length) bad.push('"today" needs "cards": at least one list, for a date, for weekdays or for "every"');
    if (c.length && c.every(q => /\d/.test(q.for)) ) bad.push('"today" needs a card for "every" day as well: what is true when nobody has written today’s list');
    for (const q of c) { if (!days(q.for).length || !days(q.for).every(w => w === 'every' || names.includes(w) || /^\d/.test(w))) bad.push(`"today": "for": "${q.for}" is neither a date, nor weekdays such as "mon thu", nor "every"`); for (const k of Object.keys(q.list || {})) if (!p.some(y => y.name === k)) bad.push(`"today": the card for ${q.for} lists "${k}", which is not a part of the day`); }
    if (c.some(q => Object.values(q.list || {}).flat(2).some(v => / [-–—|] /.test(String(v))))) bad.push('"today": no " - " inside a name or a price: it separates them in the list the owner writes. Use a comma'); return bad;
  },
  html({ data, d, esc, t, btn, art, locale }) {
    const day = n => new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, 0, 7 + n)));
    const when = f => days(f).map(w => w === 'every' ? t('every') : names.includes(w) ? day(names.indexOf(w)) : w).join(', '), state = s => s == null || s === '' ? '' : typeof s === 'number' ? t('left', { n: s }) : s === 'out' ? t('out') : s;
    const text = data.cards.map(c => `${t('day')}: ${when(c.for)}\n${c.note ? c.note + '\n' : ''}\n${data.parts.filter(p => c.list?.[p.name]).map(p => `${p.name}${c.what?.[p.name] ? ': ' + c.what[p.name] : ''}\n${c.list[p.name].map(r => [r[0], r[1], state(r[2])].filter(Boolean).join(' - ')).join('\n')}`).join('\n\n')}`).join('\n\n');
    return `<section class="way today" id="way" data-way="today">
${data.example ? `<p class="sample">${esc(t('example'))}</p>\n` : ''}<!-- ${t('owner').replace(/--/g, '')} -->
<pre>
${esc(text)}
</pre>
<div class="field"><p class="words d"></p><p class="then"></p>
<ol class="parts" aria-label="${esc(t('line'))}">${data.parts.map(p => `<li><b>${esc(p.name)}</b> <span>${esc(t('to', { a: clock(min(p.from), locale), b: clock(min(p.to), locale) }))}</span> <i>${esc(p.what)}</i></li>`).join('')}</ol></div>
<div class="shop">${art ? `<div class="art" aria-hidden="true">${art}</div>` : ''}<h1>${esc(d.title)}</h1><p class="text">${esc(d.text)}</p></div>
<div class="board"><h2></h2><p class="for"></p><ul></ul></div>
<p class="act">${btn(undefined, ' data-order')}</p>
</section>`;
  },
};
