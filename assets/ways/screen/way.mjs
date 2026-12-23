// A shop front instead of a website: name over the door, picture in the window, and the facts people come for, each one a button.
const min = t => { const [h, m] = String(t).split(':'); return h * 60 + +m; }, names = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], does = ['hours', 'map', 'call', 'write', 'mail', 'date', 'link', 'none'];
// a time as people say it: 7 am, 11:30, 16 Uhr
const clock = (n, locale) => { const f = o => new Intl.DateTimeFormat(locale, { timeZone: 'UTC', hour: 'numeric', ...(/^(en|ar)/.test(locale) ? { hour12: true } : {}), ...o }).format(new Date((n % 1440) * 6e4)), s = f(n % 60 ? { minute: '2-digit' } : {}); return (/^\d+$/.test(s) ? f({ minute: '2-digit' }) : s).replace(/^0(?=\d)/, '').replace(/[AP]M$/, x => x.toLowerCase()).replace(/\s/g, '\u00a0'); };
// a day and hour in the town, as the calendar file wants it
const utc = (s, zone) => { const guess = Date.parse(s + 'Z'), there = Date.parse(new Date(guess).toLocaleString('sv', { timeZone: zone }).replace(' ', 'T') + 'Z'); return new Date(2 * guess - there).toISOString().replace(/[-:]|\.\d+/g, ''); };
const digits = s => String(s).replace(/[٠-٩]/g, c => c.charCodeAt(0) & 15).replace(/[^\d+]/g, '');

export default {
  id: 'screen', name: { en: 'All on one screen', ar: 'كل شيء في شاشة واحدة', de: 'Alles auf einem Bildschirm', fr: 'Tout sur un écran', es: 'Todo en una pantalla' }, first: false, scripts: ['town.js'],
  line: {
    en: 'A shop front, not a small website: the name over the door, the thing itself in the window, and the one fact that decides set huge. Touch a fact and it does its work.',
    ar: 'واجهة محل لا موقع صغير: الاسم فوق الباب، والشيء نفسه في الواجهة، والمعلومة التي تحسم القرار بأكبر حجم. وكل معلومة تعمل حين تُلمس.',
    de: 'Ein Schaufenster, keine kleine Website: der Name über der Tür, die Sache selbst im Fenster und riesig die eine Angabe, die entscheidet. Ein Tipp auf eine Angabe, und sie tut ihre Arbeit.',
    fr: 'Une devanture, pas un petit site : le nom au-dessus de la porte, la chose elle-même en vitrine et, en très grand, l’information qui décide. On touche une information et elle fait son travail.',
    es: 'Un escaparate, no una web pequeña: el nombre sobre la puerta, la cosa misma en la ventana y, enorme, el dato que decide. Se toca un dato y hace su trabajo.',
  },
  answers: 'Where, when, how much, how do I reach you?', fits: ['place', 'event', 'shop', 'work'],
  needs: 'the whole truth in 80 words or less, and one fact that decides',
  not: ['anything that has to be compared, explained or proved', 'more than one offer of the same weight', 'visitors who need trust first: a clinic, a school, a large sum', 'a page that has to be found for many different searches'],
  asks: {
    en: 'The one fact people decide by, the exact address, the number you answer, and your hours for each day.',
    ar: 'المعلومة الواحدة التي يقرر الناس بها، والعنوان الدقيق، والرقم الذي تردون عليه، وأوقات كل يوم.',
    de: 'Die eine Angabe, nach der sich alle entscheiden, die genaue Adresse, die Nummer, unter der Sie abheben, und Ihre Zeiten für jeden Tag.',
    fr: 'L’information qui fait décider, l’adresse exacte, le numéro auquel vous répondez et vos horaires de chaque jour.',
    es: 'El dato por el que decide la gente, la dirección exacta, el número en el que contestan y el horario de cada día.',
  },
  cost: 'An hour, and nothing to keep up except the hours. Script 7 KB, nothing else is loaded.',
  looks: ['poster', 'workshop', 'print', 'letters', 'grid', 'travel', 'toybox', 'cutout'],
  phone: 'A short page: name, the big fact beside the picture, the button, then the lines below each other. The button is always on the first screen.',
  without: 'No script: every fact is still a working link, the hours of the whole week stand open, only "open now" is missing. Reduced motion: the shutter is up or down at once. Keyboard: every fact is a link or a button, in the order of its weight. Larger letters or a low window: it becomes a longer page.',
  parts: ['section:visit-map-open-now-week-strip', 'tool:map'],
  words: {
    en: { map: 'Open the map', call: 'Call', write: 'Write on WhatsApp', mail: 'Write an email', link: 'Open', date: 'Put it in my calendar', hours: 'See the week', hide: 'Close the week', closed: 'closed', to: '{a} to {b}', and: ', ', soon: 'Closes {in}', opening: 'Opens {in}', onnow: 'On now, until {t}', over: 'It is over', number: 'Number copied' },
    ar: { map: 'افتح الخريطة', call: 'اتصل', write: 'راسلنا على واتساب', mail: 'اكتب لنا بالبريد', link: 'افتح', date: 'أضفه إلى تقويمي', hours: 'أوقات الأسبوع', hide: 'إخفاء الأوقات', closed: 'مغلق', to: '{a} إلى {b}', and: '، ثم ', soon: 'نغلق {in}', opening: 'نفتح {in}', onnow: 'بدأ، ويستمر حتى {t}', over: 'انتهى', number: 'نُسخ الرقم' },
    de: { map: 'Karte öffnen', call: 'Anrufen', write: 'Per WhatsApp schreiben', mail: 'E-Mail schreiben', link: 'Öffnen', date: 'In meinen Kalender', hours: 'Die ganze Woche', hide: 'Woche schließen', closed: 'geschlossen', to: '{a} bis {b}', and: ', ', soon: 'Schließt {in}', opening: 'Öffnet {in}', onnow: 'Läuft gerade, bis {t}', over: 'Es ist vorbei', number: 'Nummer kopiert' },
    fr: { map: 'Ouvrir le plan', call: 'Appeler', write: 'Écrire sur WhatsApp', mail: 'Écrire un e-mail', link: 'Ouvrir', date: 'Ajouter à mon agenda', hours: 'Voir la semaine', hide: 'Fermer la semaine', closed: 'fermé', to: '{a} à {b}', and: ', ', soon: 'Ferme {in}', opening: 'Ouvre {in}', onnow: 'En cours, jusqu’à {t}', over: 'C’est terminé', number: 'Numéro copié' },
    es: { map: 'Abrir el mapa', call: 'Llamar', write: 'Escribir por WhatsApp', mail: 'Escribir un correo', link: 'Abrir', date: 'Añadir a mi calendario', hours: 'Ver la semana', hide: 'Cerrar la semana', closed: 'cerrado', to: '{a} a {b}', and: ', ', soon: 'Cierra {in}', opening: 'Abre {in}', onnow: 'En curso, hasta las {t}', over: 'Ya terminó', number: 'Número copiado' },
  },
  data: `"hours": { "tue": ["09:00","18:00"], "wed": ["09:00","12:00","16:00","22:00"], "mon": null }, "zone": "Europe/London",      two spans a day are four times
  "screen": { "lines": [ { "text": "£14" }, { "do": "hours", "text": "Tuesday to Saturday, 9 to 6", "note": "Last cut at half past five" },
   { "do": "map", "text": "8 Coach Street, Hexham", "note": "Behind the abbey" }, { "do": "call", "text": "01632 960 142" } ] }
  Three to five lines, the one that decides first: it is set huge, so give it 14 letters or less. The second stands alone, the others share a row.
  do: hours (says whether it is open right now, and unfolds the week), map, call, write (WhatsApp, needs "whatsapp"), mail, date, link (with "to" and "label"). Nothing: it only stands there. "to" replaces the address a line opens, such as your own map link.
  A single evening instead of hours: "date": ["2027-01-16T19:30","2027-01-16T23:00"] beside "lines", and a line with "do": "date". It counts the days and goes into the visitor’s calendar.
  The whole page, name and title included, holds 80 words at most. "facts" are not shown here: everything stands in the lines.
  "example": true until the first line, your price, is confirmed: the page then says so.`,
  check(x, { d }) {
    const bad = [], l = x.lines || [], has = k => l.some(q => q.do === k), hours = Object.entries(d.hours || {}).filter(([, h]) => h);
    if (l.length < 3 || l.length > 5) bad.push('"screen" needs three to five "lines", the one that decides first');
    for (const q of l) { if (!q.text) bad.push('"screen": every line needs its "text"'); if (q.do && !does.includes(q.do)) bad.push(`"screen": "do": "${q.do}" is not one of ${does.join(', ')}`); if (q.do === 'link' && !q.to) bad.push(`"screen": the line "${q.text}" needs "to", the address it opens`); if (q.do === 'call' && digits(q.text).length < 5 && !q.to) bad.push(`"screen": "${q.text}" is not a phone number`); }
    if (l[0]?.text?.length > 24) bad.push('"screen": the first line is set huge. 14 letters are good, 24 the most');
    if (String(d.title).length > 44) bad.push('"title" stands over the door beside the name: 44 letters at most');
    if (has('hours') && (!hours.length || !d.zone)) bad.push('"screen": a line with the hours needs "hours" and "zone" in the choice file'); if (has('write') && !d.whatsapp) bad.push('"screen": the line "write" needs "whatsapp", the number with its country code');
    for (const [k, h] of hours) if (!names.includes(k) || h.length % 2 || !h.every(t => /^\d\d:\d\d$/.test(t))) bad.push(`"hours": ${k} must be two or four times such as "07:00"`);
    if (has('date') && !(x.date?.length === 2 && d.zone && x.date.every(t => /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(t)))) bad.push('"screen": a line with the date needs "date": ["2027-01-16T19:30","2027-01-16T23:00"] and "zone"');
    if (!d.link && !['call', 'write', 'mail', 'link', 'map'].some(has)) bad.push('"screen": the button leads nowhere. Give "link", or a line to call, write, mail or map');
    const words = [d.brand, d.title, d.text, d.action, ...l.flatMap(q => [q.text, q.note])].join(' ').split(/\s+/).filter(Boolean).length; if (words > 80) bad.push(`"screen" has ${words} words. More than 80 do not fit on one screen: cut, or take another way`);
    return bad;
  },
  html({ data, d, esc, t, btn, art, locale, rtl }) {
    const day = n => new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, 0, 7 + n))), span = h => { const s = []; for (let i = 0; i < (h || []).length; i += 2) s.push(t('to', { a: clock(min(h[i]), locale), b: clock(min(h[i + 1]), locale) })); return s.join(t('and')) || t('closed'); };
    const ics = x => 'data:text/calendar;charset=utf-8,' + encodeURIComponent(['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//page//EN', 'BEGIN:VEVENT', `UID:${utc(x[0], d.zone)}@page`, `DTSTAMP:${utc(x[0], d.zone)}`, `DTSTART:${utc(x[0], d.zone)}`, `DTEND:${utc(x[1], d.zone)}`, `SUMMARY:${d.brand}: ${d.title}`, `LOCATION:${data.lines.find(q => q.do === 'map')?.text || ''}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n').replace(/,/g, '\\,'));
    const goes = { map: q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${d.brand}, ${q.text}`), call: q => 'tel:' + digits(q.text), write: () => 'https://wa.me/' + digits(d.whatsapp).replace('+', ''), mail: q => 'mailto:' + q.text, date: () => ics(data.date) };
    const line = (q, k) => { const to = q.to || goes[q.do]?.(q), tag = to ? 'a' : 'div', ltr = rtl && ['call', 'mail', 'write'].includes(q.do) && !/[\u0600-\u06ff]/.test(q.text.replace(/[٠-٩]/g, '')), verb = q.do === 'hours' || to ? `<u>${esc(q.label || t(q.do || 'link'))}</u>` : '';
      return `<${tag} class="line${k ? '' : ' big'}" data-do="${esc(q.do || 'none')}"${to ? ` href="${esc(to)}"${q.do === 'date' ? ' download="date.ics"' : ''}` : ''}><b class="d">${ltr ? `<bdi dir="ltr">${esc(q.text)}</bdi>` : esc(q.text)}</b>${q.note || verb ? ` <span>${esc(q.note || '')} ${verb}</span>` : ''}</${tag}>`; };
    const [first, second, ...rest] = data.lines, start = rtl ? 0 : 1, reach = data.lines.find(q => ['call', 'write', 'mail', 'link', 'map'].includes(q.do));
    // "Where and when" is not shown here, so without a "link" the button does what the first line to reach you does
    const act = d.link || !reach ? btn() : btn().replace(/href="[^"]*"/, `href="${esc(reach.to || goes[reach.do]?.(reach))}"`);
    return `<section class="way screen" id="way" data-way="screen">
<div class="name"><b class="d">${esc(d.brand)}</b> <h1>${esc(d.title)}</h1></div>
${line(data.example ? { ...first, note: [t('example') + '.', first.note].filter(Boolean).join(' ') } : first, 0)}
<div class="window">${art ? `<div class="art" aria-hidden="true">${art}</div>` : ''}<i class="shutter"></i></div>
<div class="say"><p class="text">${esc(d.text)}</p>${act}</div>
${line(second, 1)}
${d.hours && data.lines.some(q => q.do === 'hours') ? `<dl class="week" id="week">${[0, 1, 2, 3, 4, 5, 6].map(i => (i + start) % 7).map(i => `<div data-day="${i}"><dt>${esc(day(i))}</dt><dd>${esc(span(d.hours[names[i]]))}</dd></div>`).join('')}</dl>` : ''}
<div class="rest">${rest.map(line).map(s => s.replace('class="line big"', 'class="line"')).join('\n')}</div>
</section>`;
  },
};
