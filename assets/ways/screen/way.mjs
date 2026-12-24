// A shop front instead of a website: name over the door, picture in the window, and the facts people come for, each one a button.
const does = ['hours', 'map', 'call', 'write', 'mail', 'date', 'link', 'none'];
// what a line opens; the button does what the first line that reaches somebody does, and the map only when no other line does
const goes = (q, { d, data, whatsapp, town, call }) => q.to || { map: () => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${d.brand}, ${q.text}`), call: () => 'tel:' + call(q.text), write: () => 'https://wa.me/' + whatsapp, mail: () => 'mailto:' + q.text, date: () => ics(d, data, town) }[q.do]?.();
const ics = (d, { date: x, lines }, town) => { const stamp = s => new Date(town.utc(Date.parse(s + 'Z') / 6e4)).toISOString().replace(/[-:]|\.\d+/g, ''); return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//page//EN', 'BEGIN:VEVENT', `UID:${stamp(x[0])}@page`, `DTSTAMP:${stamp(x[0])}`, `DTSTART:${stamp(x[0])}`, `DTEND:${stamp(x[1])}`, `SUMMARY:${d.brand}: ${d.title}`, `LOCATION:${lines.find(q => q.do === 'map')?.text || ''}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n').replace(/,/g, '\\,')); };
// a place that never closes has no moments to show and no week to unfold
const closes = h => Boolean(h) && !(Object.keys(h).length > 6 && Object.values(h).every(x => String(x) === '00:00,24:00'));
const digits = s => String(s).replace(/[٠-٩۰-۹]/g, c => c.charCodeAt(0) & 15).replace(/[^\d+]/g, '');

export default {
  id: 'screen', name: { en: 'All on one screen', ar: 'كل شيء في شاشة واحدة', de: 'Alles auf einem Bildschirm', fr: 'Tout sur un écran', es: 'Todo en una pantalla' }, first: false, alone: true, hours: true, plays: d => Boolean(d.screen?.date || closes(d.hours)),      // alone: no menu, no contact part and no list of what else there is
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
  cost: 'An hour, and nothing to keep up except the hours. Script 11 KB, nothing else is loaded.',
  looks: ['poster', 'workshop', 'print', 'letters', 'grid', 'travel', 'toybox', 'cutout'],
  phone: 'A short page: name, the big fact across the whole width (a very short one shares it with the picture), the text, the button, then the lines below each other. The button is on the first screen unless the fact is very long.',
  without: 'No script: every fact is still a working link, the hours of the whole week and every exception stand open, only "open now" is missing. Reduced motion: the shutter is up or down at once. Keyboard: every fact is a link or a button, in the order of its weight. Larger letters or a low window: it becomes a longer page. Printed: one sheet to hang up, with the hours of the week.',
  words: {
    en: { map: 'Open the map', call: 'Call', write: 'Write on WhatsApp', mail: 'Write an email', link: 'Open', date: 'Put it in my calendar', hours: 'See the week', hide: 'Close the week', soon: 'Closes {in}', opening: 'Opens {in}', onnow: 'On now, until {t}', over: 'It is over', number: 'Number copied' },
    ar: { map: 'افتح الخريطة', call: 'اتصل', write: 'راسلنا على واتساب', mail: 'اكتب لنا بالبريد', link: 'افتح', date: 'أضفه إلى تقويمي', hours: 'أوقات الأسبوع', hide: 'إخفاء الأوقات', soon: 'نغلق {in}', opening: 'نفتح {in}', onnow: 'بدأ، ويستمر حتى {t}', over: 'انتهى', number: 'نُسخ الرقم' },
    de: { map: 'Karte öffnen', call: 'Anrufen', write: 'Per WhatsApp schreiben', mail: 'E-Mail schreiben', link: 'Öffnen', date: 'In meinen Kalender', hours: 'Die ganze Woche', hide: 'Woche schließen', soon: 'Schließt {in}', opening: 'Öffnet {in}', onnow: 'Läuft gerade, bis {t}', over: 'Es ist vorbei', number: 'Nummer kopiert' },
    fr: { map: 'Ouvrir le plan', call: 'Appeler', write: 'Écrire sur WhatsApp', mail: 'Écrire un e-mail', link: 'Ouvrir', date: 'Ajouter à mon agenda', hours: 'Voir la semaine', hide: 'Fermer la semaine', soon: 'Ferme {in}', opening: 'Ouvre {in}', onnow: 'En cours, jusqu’à {t}', over: 'C’est terminé', number: 'Numéro copié' },
    es: { map: 'Abrir el mapa', call: 'Llamar', write: 'Escribir por WhatsApp', mail: 'Escribir un correo', link: 'Abrir', date: 'Añadir a mi calendario', hours: 'Ver la semana', hide: 'Cerrar la semana', soon: 'Cierra {in}', opening: 'Abre {in}', onnow: 'En curso, hasta las {t}', over: 'Ya terminó', number: 'Número copiado' },
  },
  data: `"screen": { "lines": [ { "text": "£14" }, { "do": "hours", "text": "Tuesday to Saturday, 9 to 6", "note": "Last cut at half past five" },
   { "do": "map", "text": "8 Coach Street, Hexham", "note": "Behind the abbey" }, { "do": "call", "text": "01632 960 142" } ] }
  Three to five lines, the one that decides first: it is set huge, so give it 14 letters or less. The second stands alone, the others share a row.
  do: hours (says whether it is open right now, and unfolds the week), map, call, write (WhatsApp, needs "whatsapp"), mail, date, link (with "to" and "label"). Nothing: it only stands there. "to" replaces the address a line opens, such as your own map link.
  A single evening instead of hours: "date": ["2027-01-16T19:30","2027-01-16T23:00"] beside "lines", and a line with "do": "date". It counts the days and goes into the visitor’s calendar. After the last hour the page says that it is over, and the button is gone.
  The title stands over the door beside the name: 44 letters at most. The whole page, both included, holds 80 words at most. "menu", "items" and "facts" are not shown: everything stands in the lines.
  Without "link" and "whatsapp" the button does what the first line to call, write, mail or open a link does, and opens the map only if there is none.`,
  reads: { '': 'lines date', lines: 'text do note to label' },
  check(x, { d, whatsapp }) {
    const bad = [], l = [].concat(x.lines || []), has = k => l.some(q => q.do === k), hours = Object.values(d.hours || {}).some(Boolean);
    if (l.length < 3 || l.length > 5) bad.push('"screen" needs three to five "lines", the one that decides first');
    for (const q of l) { if (!q.text || typeof q.text !== 'string') { bad.push('"screen": every line needs its "text", in quotes and as people read it: "£14"'); continue; } if (q.do && !does.includes(q.do)) bad.push(`"screen": "do": "${q.do}" is not one of ${does.join(', ')}`); if (q.do === 'link' && !q.to) bad.push(`"screen": the line "${q.text}" needs "to", the address it opens`); if (q.do === 'call' && digits(q.text).length < 5 && !q.to) bad.push(`"screen": "${q.text}" is not a phone number`); if (q.do === 'mail' && !/\S@\S/.test(q.text) && !q.to) bad.push(`"screen": "${q.text}" is not an e-mail address`); }
    if (l[0]?.text?.length > 24) bad.push('"screen": the first line is set huge. 14 letters are good, 24 the most');
    if (String(d.title).length > 44) bad.push('"title" stands over the door beside the name: 44 letters at most');
    if (has('hours') && !hours) bad.push('"screen": a line with the hours needs "hours" and "zone" in the choice file'); if (has('write') && !whatsapp) bad.push('"screen": the line "write" needs "whatsapp", the number with its country code');
    const evening = x.date?.length === 2 && d.zone && x.date.every(t => /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(t) && new Date(t + 'Z').toJSON()?.startsWith(t));
    if ((has('date') || x.date) && !evening) bad.push('"screen": a single evening needs "date": ["2027-01-16T19:30","2027-01-16T23:00"] and "zone"'); else if (x.date && x.date[1] <= x.date[0]) bad.push(`"screen": "date" ends before it begins. What goes on after midnight ends on the next day: ["2027-01-16T19:30","2027-01-17T02:00"]`);
    if (!d.link && !whatsapp && !['call', 'write', 'mail', 'link', 'map'].some(has)) bad.push('"screen": the button leads nowhere. Give "link", or a line to call, write, mail or map');
    const words = [d.brand, d.title, d.text, d.action, ...l.flatMap(q => [q.text, q.note])].join(' ').split(/\s+/).filter(Boolean).length; if (words > 80) bad.push(`"screen" has ${words} words. More than 80 do not fit on one screen: cut, or take another way`);
    return bad;
  },
  act: c => ['call write mail link', 'map'].map(k => c.data.lines.find(q => q.do && k.includes(q.do))).filter(Boolean).slice(0, 1).map(q => goes(q, c))[0],
  html(c) {
    const { data, d, look, esc, t, btn, art, town, rtl, tag, note } = c; if (data.date && !data.lines.some(q => q.do === 'date')) note('"screen" has a "date", but no line with "do": "date", so nothing counts the days or puts it into a calendar'); if (d.hours && !data.lines.some(q => q.do === 'hours')) note('"screen" does not show the "hours": no line has "do": "hours"');
    const day = i => town.fmt((3 + i) * town.DAY, { weekday: 'long' }), row = (k, name, hours) => `<div${k}><dt>${esc(name)}</dt><dd>${esc(hours)}</dd></div>`;
    const unfolds = closes(d.hours), line = (q, k) => { const to = goes(q, c), words = q.do === 'mail' ? esc(q.text).replace('@', '@<wbr>') : esc(q.text), el = to ? 'a' : 'div', mark = k && !q.example ? '' : tag(q), ltr = rtl && ['call', 'mail', 'write'].includes(q.do) && !/[\u0600-\u06ff]/.test(q.text.replace(/[٠-٩۰-۹]/g, '')), verb = q.do === 'hours' && unfolds || to ? `<u>${esc(q.label || t(q.do || 'link'))}</u>` : '';
      return `<${el} class="line${k ? '' : ' big'}" data-do="${esc(q.do || 'none')}"${to ? ` href="${esc(to)}"${q.do === 'date' ? ' download="date.ics"' : ''}` : ''}><b class="d">${ltr ? `<bdi dir="ltr">${words}</bdi>` : words}</b>${q.note || verb || mark ? ` <span>${mark} ${esc(q.note || '')} ${verb}</span>` : ''}</${el}>`; };
    const [first, second, ...rest] = data.lines, n = (Math.max(3, ...first.text.split(/[ -]/).map(w => w.length)) * (/[\u0600-\u06ff]/.test(first.text) ? .55 : look.d.wdth > 100 ? .95 : .68)).toFixed(2), start = rtl ? 0 : 1, dated = k => { const [a, b] = k.split(' to ').map(x => [Date.parse(`${x.length < 6 ? '2024-' : ''}${x}Z`) / 6e4, { day: 'numeric', month: 'long', ...(x.length > 6 && { year: 'numeric' }) }]); return b ? t('to', { a: town.fmt(...a), b: town.fmt(...b) }) : town.fmt(...a); }, own = h => h && !Array.isArray(h) ? Object.entries(h).map(([w, x]) => `${day(town.keys.indexOf(w))} ${town.said(x)}`).join(t('and')) : town.said(h);
    // it unfolds right below its line, also where that is the first
    const week = unfolds && data.lines.some(q => q.do === 'hours') ? `\n<dl class="week" id="week">${[0, 1, 2, 3, 4, 5, 6].map(i => (i + start) % 7).map(i => row(` data-day="${i}"`, day(i), town.said(d.hours[town.keys[i]]))).join('')}${Object.keys(d.hours).filter(k => /\d/.test(k)).map(k => row(' class="once"', dated(k), own(d.hours[k]))).join('')}</dl>` : '';
    return `<section class="way screen" id="way" data-way="screen" style="--n:${n};--p:${Math.sqrt(first.text.length * .55).toFixed(2)}">
<div class="name"><b class="d">${esc(d.brand)}</b> <h1>${esc(d.title)}</h1></div>
${line(first, 0)}${first.do === 'hours' ? week : ''}
<div class="window">${art ? `<div class="art" aria-hidden="true">${art}</div>` : `<div class="art pic none" aria-hidden="true">${esc([...d.brand][0])}</div>`}<i class="shutter"></i></div>
<div class="say">${d.text ? `<p class="text">${esc(d.text)}</p>` : ''}${btn()}</div>
${line(second, 1)}${first.do === 'hours' ? '' : week}
<div class="rest">${rest.map(q => line(q, 1)).join('\n')}</div>
</section>`;
  },
};
