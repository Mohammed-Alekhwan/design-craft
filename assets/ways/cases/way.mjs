// Finished jobs on a ruler of prices. The visitor sets it to what they have in mind, and the nearest job opens.
import path from 'node:path';
import { absent, colors, drawn, settled } from '../drawing.mjs';
// A ruler from zero to a round number beyond the dearest job, with four to eight long marks
const scale = max => { const p = 10 ** Math.floor(Math.log10(max || 1)), step = [.1, .2, .25, .5, 1, 2, 2.5].map(k => k * p).find(s => max / s <= 8), end = Math.ceil(max / step - 1e-9) * step; return { step, end, fine: step / 5, marks: Math.round(end / step) }; };
const common = (a, b) => b < .005 ? a : common(b, a % b);
// The drawing for one side of a job: the groups any job names are taken out, except its own
const list = v => Array.isArray(v) ? v : [], shown = p => list(p?.show).map(id => '#' + String(id).replace(/^#/, '')), named = x => [...new Set(list(x.jobs).flatMap(j => [j?.before, j?.after]).flatMap(shown))], part = (x, svg, p) => drawn(svg, named(x), shown(p), colors(p));
const begin = x => x.start ?? x.jobs.map(j => j.price).sort((a, b) => a - b)[x.jobs.length - 1 >> 1];

export default {
  id: 'cases', name: { en: 'Jobs like yours', ar: 'أعمال تشبه طلبك', de: 'Ähnliche Aufträge', fr: 'Des travaux semblables', es: 'Trabajos parecidos' }, first: false, scripts: [],
  line: {
    en: 'Your finished jobs lie on a ruler from the smallest price to the largest. People set it to what they have in mind, and the nearest job opens: before and after, what was done, the days, the price.',
    ar: 'أعمالكم المنجزة على مسطرة من أقل سعر إلى أعلى سعر. يضبطها الزائر على ميزانيته، فيُفتح له أقرب عمل: قبل وبعد، وما الذي تم، وكم يومًا، وبكم.',
    de: 'Ihre fertigen Arbeiten liegen auf einem Lineal vom kleinsten bis zum größten Preis. Man stellt ein, was man ausgeben möchte, und der ähnlichste Auftrag öffnet sich: vorher und nachher, was getan wurde, die Tage, der Preis.',
    fr: 'Vos travaux terminés sont posés sur une règle, du plus petit prix au plus grand. On la règle sur son budget et le travail le plus proche s’ouvre : avant et après, ce qui a été fait, les jours, le prix.',
    es: 'Sus trabajos terminados están sobre una regla, del precio más bajo al más alto. Se ajusta a lo que uno tiene pensado y se abre el trabajo más cercano: antes y después, qué se hizo, los días, el precio.',
  },
  answers: 'What did it cost others? How long did it take? Can you do mine?', fits: ['site', 'work', 'place'],
  needs: 'about six true jobs with price and time; until then typical examples that are called examples',
  not: ['prices nobody may see', 'every job costs about the same: a price list is enough', 'fewer than four jobs', 'work without a price of its own: insurance cases, research'],
  asks: {
    en: 'Six finished jobs: name and size in plain words, price, days, three things you did, what made it dearer or cheaper. A photo before and after, if you have them.',
    ar: 'ستة أعمال منجزة: الاسم والمقاس بكلام بسيط، والسعر، وعدد الأيام، وثلاثة أشياء عملتموها، وما الذي رفع السعر أو خفّضه. وصورة قبل وبعد إن وُجدت.',
    de: 'Sechs fertige Arbeiten: Name und Größe in einfachen Worten, Preis, Tage, drei Dinge, die Sie getan haben, was es teurer oder günstiger machte. Ein Foto vorher und nachher, wenn Sie es haben.',
    fr: 'Six travaux terminés : nom et taille en mots simples, prix, jours, trois choses que vous avez faites, ce qui l’a rendu plus cher ou moins cher. Une photo avant et après, si vous en avez.',
    es: 'Seis trabajos terminados: nombre y tamaño con palabras sencillas, precio, días, tres cosas que se hicieron, qué lo encareció o lo abarató. Una foto de antes y otra de después, si las hay.',
  },
  cost: 'Seven short lines for each job. A new job is one more entry in choice.json, and the page is taken again: the ruler finds its own length. Prices need a look once a year. Script 9 KB, nothing else is loaded.',
  looks: ['instrument', 'workshop', 'quiet', 'grid', 'friendly', 'field', 'poster', 'cutout'],
  phone: 'The ruler with its slider, small marks where the jobs lie, and the nearest job open right under it, so that every move of the finger shows a result. Then all jobs in the same order, as rows with bars.',
  without: 'No script: all jobs from small to large, open, each with its bar, pictures and texts; no slider. Reduced motion: nothing glides. Keyboard: a slider, two buttons, and every job is a button. Listeners hear the amount together with the nearest job.',
  words: {
    en: { kind: 'Kind of job', any: 'Any job', mind: 'What I have in mind', less: 'Less', more: 'More', before: 'Before', after: 'After', dearer: 'Made it dearer:', cheaper: 'Kept it cheaper:', like: 'Something like this', typical: 'These are typical examples.', over: '{n} more than you have in mind', under: '{n} less than you have in mind', nearest: 'Nearest job: {x}', ask: 'Something like this: {job} ({price}, {time}).', about: 'I have about {n} in mind.', days_one: '{n} day', days_other: '{n} days', weeks_one: '{n} week', weeks_other: '{n} weeks' },
    ar: { kind: 'نوع العمل', any: 'أي عمل', mind: 'ميزانيتي', less: 'أقل', more: 'أكثر', before: 'قبل', after: 'بعد', dearer: 'ما رفع السعر:', cheaper: 'ما خفّض السعر:', like: 'أريد شيئًا مثله', typical: 'هذه أمثلة نموذجية.', over: 'أعلى من ميزانيتك بـ {n}', under: 'أقل من ميزانيتك بـ {n}', nearest: 'أقرب عمل: {x}', ask: 'أريد شيئًا مثل: {job} ({price}، {time}).', about: 'ميزانيتي نحو {n}.', days_one: 'يوم واحد', days_two: 'يومان', days_few: '{n} أيام', days_many: '{n} يومًا', days_other: '{n} يوم', weeks_one: 'أسبوع واحد', weeks_two: 'أسبوعان', weeks_few: '{n} أسابيع', weeks_many: '{n} أسبوعًا', weeks_other: '{n} أسبوع' },
    de: { kind: 'Art der Arbeit', any: 'Alle', mind: 'So viel habe ich im Sinn', less: 'Weniger', more: 'Mehr', before: 'Vorher', after: 'Nachher', dearer: 'Teurer wurde es durch:', cheaper: 'Günstiger blieb es durch:', like: 'So etwas in der Art', typical: 'Das sind typische Beispiele.', over: '{n} mehr, als Sie im Sinn haben', under: '{n} weniger, als Sie im Sinn haben', nearest: 'Am nächsten: {x}', ask: 'So etwas in der Art: {job} ({price}, {time}).', about: 'Ich habe etwa {n} im Sinn.', days_one: '{n} Tag', days_other: '{n} Tage', weeks_one: '{n} Woche', weeks_other: '{n} Wochen' },
    fr: { kind: 'Type de travaux', any: 'Tous', mind: 'Ce que j’ai en tête', less: 'Moins', more: 'Plus', before: 'Avant', after: 'Après', dearer: 'Plus cher à cause de :', cheaper: 'Moins cher grâce à :', like: 'Quelque chose comme ça', typical: 'Ce sont des exemples typiques.', over: '{n} de plus que ce que vous avez en tête', under: '{n} de moins que ce que vous avez en tête', nearest: 'Le plus proche : {x}', ask: 'Quelque chose comme ça : {job} ({price}, {time}).', about: 'J’ai environ {n} en tête.', days_one: '{n} jour', days_other: '{n} jours', weeks_one: '{n} semaine', weeks_other: '{n} semaines' },
    es: { kind: 'Tipo de trabajo', any: 'Todos', mind: 'Lo que tengo pensado', less: 'Menos', more: 'Más', before: 'Antes', after: 'Después', dearer: 'Lo encareció:', cheaper: 'Lo abarató:', like: 'Pedir algo así', typical: 'Son ejemplos típicos.', over: '{n} más de lo pensado', under: '{n} menos de lo pensado', nearest: 'El más cercano: {x}', ask: 'Algo así: {job} ({price}, {time}).', about: 'Tengo pensado unos {n}.', days_one: '{n} día', days_other: '{n} días', weeks_one: '{n} semana', weeks_other: '{n} semanas' },
  },
  data: `"cases": { "example": true, "start": 1480, "jobs": [
   { "name": "Living room with a bay, Belle Vue", "kind": "Rooms", "price": 1480, "days": 6, "did": ["three short lines", "what was done", "in plain words"],
     "dearer": "one sentence, or", "cheaper": "one sentence", "before": "before.jpg", "after": "after.jpg" } ] }
  Four to nine jobs, all in "days" or all in "weeks".
  before and after: files, or groups of the main SVG with colors of their own: { "show": ["#room", "#cracks"], "p1": "#b9b19d" }. Groups no job names stay in all of them. Every first screen shows the job nearest to "start", finished. One picture only: "after" alone. None: the words stand alone.
  start: the amount the ruler shows first. Two to five kinds; leave "kind" out and the choice disappears.`,
  sums: x => list(x.jobs).map(j => j?.price), reads: { '': 'start jobs', jobs: 'name kind price days weeks did dearer cheaper before after', 'jobs.before': 'show p1 p2 p3 p4', 'jobs.after': 'show p1 p2 p3 p4' }, same: x => x.jobs.map(j => [j.price, [j.name, ...j.did].join(' ')]), keep: () => undefined,
  main(x, svg, now) { const far = j => Math.abs(j.price - begin(x)), p = x.jobs.filter(j => j.after?.show).sort((a, b) => far(a) - far(b))[0]?.after || {}, ids = named(x); return settled(svg, ids, { off: ids.filter(id => !shown(p).includes(id)), vars: colors(p) }, now); },
  check(x, { pic }) {
    const bad = [], s = list(x.jobs).map(Object), t = j => j.days || j.weeks; if (s.length < 4) bad.push('"cases" needs "jobs": about six, at least four');
    if (s.length > 9) bad.push('"cases": more than nine jobs hide each other; keep those that differ most');
    s.forEach((j, i) => { const n = j.name || `job ${i + 1}`; if (!j.name) bad.push(`"cases": job ${i + 1} has no name`); if (typeof j.price !== 'number' || j.price <= 0) bad.push(`"cases": ${n} needs "price" as a number, without quotes or currency: 47.5`); if (!(t(j) > 0)) bad.push(`"cases": ${n} needs "days" or "weeks" as a number`); if (!list(j.did).length) bad.push(`"cases": ${n} does not say what was done ("did", a list of short lines)`); if (!j.dearer && !j.cheaper) bad.push(`"cases": ${n} does not say what made it dearer or cheaper`);
      for (const k of ['before', 'after']) if (j[k] && typeof j[k] !== 'string' && (Array.isArray(j[k]) || typeof j[k] !== 'object' || j[k].show && !Array.isArray(j[k].show))) bad.push(`"cases": "${k}" of ${n} is one file name, or groups of the main SVG: { "show": ["#room"] }`); });
    if (x.start != null && typeof x.start !== 'number') bad.push('"cases": "start" needs a number, without quotes or currency: 47.5'); else if (!bad.length) { const { end } = scale(Math.max(...s.map(j => j.price))); if (x.start < 0 || x.start > end) bad.push(`"cases": "start" is ${x.start}, but the ruler goes from 0 to ${end}`); }
    if (s.some(j => j.days) && s.some(j => j.weeks)) bad.push('"cases": count all jobs in days or all in weeks, or the bars lie'); if (Math.max(...s.map(j => t(j) || 0)) > 40) bad.push('"cases": bars with more than 40 parts cannot be counted; use "weeks"');
    const ids = named(x); if (!pic?.svg && s.some(j => [j.before, j.after].some(p => p && typeof p === 'object'))) bad.push('"cases": "show" needs a "picture" as SVG with named groups, beside "cases" and not in it'); else for (const id of absent(pic?.svg || '', ids)) bad.push(`"cases": there is no ${id} in ${pic?.file ? path.basename(pic.file) : 'the picture'}`);
    return bad;
  },
  html({ d, data, esc, t, words, btn, pic, load, lang, number: num, money: cash, info, tag }) {
    const unit = data.jobs.some(j => j.weeks) ? 'weeks' : 'days', form = n => [`${unit}_${new Intl.PluralRules(lang).select(n)}`, `${unit}_other`].find(k => k in words);      // languages with more forms than the client has words for
    const jobs = [...data.jobs].sort((a, b) => a.price - b.price), time = j => j[unit], span = j => t(form(time(j)), { n: num(time(j)) }), r = scale(jobs.at(-1).price), kinds = [...new Set(jobs.map(j => j.kind).filter(Boolean))], long = Math.max(...jobs.map(time));
    // the visitor's own amount and the ruler are whole, also beside prices with decimals; only among very small prices they are not
    const cents = r.fine % 1 ? Math.max(2, info.cents) : 0, step = Math.max(r.end / 3000, jobs.reduce((g, j) => common(g, cents ? j.price : Math.round(j.price)), r.fine));
    const mark = i => i % 5 || i && dense && (r.marks - i / 5) % 2 ? '' : `<b>${esc(cash(i / 5 * r.step, cents))}</b>`, dense = cash(r.end, cents).length > 10;      // 20,000,000: a number at every second long mark
    const view = (p, name) => p ? `<figure${typeof p === 'string' ? '' : ' aria-hidden="true"'}>${typeof p === 'string' ? load(p) : part(data, pic.svg, p)}${name ? `<figcaption>${esc(t(name))}</figcaption>` : ''}</figure>` : '', sign = p => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
    return `<section class="way cases" id="way" data-way="cases" style="--jobs:${jobs.length}">
<div class="head"><h1>${esc(d.title)}</h1><p class="text">${esc(d.text)}${data.example ? ` ${esc(t('typical'))}` : ''}</p></div>
<div class="ask">${kinds.length > 1 ? `<fieldset><legend>${esc(t('kind'))}</legend>${['', ...kinds].map(k => `<label><input type="radio" name="kind" value="${esc(k)}"${k ? '' : ' checked'}><span>${esc(k || t('any'))}</span></label>`).join('')}</fieldset>` : ''}
<div class="sum"><label for="mind">${esc(t('mind'))}</label><div class="by"><button type="button" data-by="-${r.fine}" aria-label="${esc(`${t('mind')}: ${t('less')}`)}">${sign('M5 12h14')}</button><output class="d" for="mind" aria-live="off"></output><button type="button" data-by="${r.fine}" aria-label="${esc(`${t('mind')}: ${t('more')}`)}">${sign('M5 12h14M12 5v14')}</button></div></div></div>
<div class="ruler"><div class="marks" aria-hidden="true">${Array.from({ length: r.marks * 5 + 1 }, (_, i) => `<i${i % 5 ? '' : ` class="${i ? i === r.marks * 5 ? 'last ' : '' : 'first '}long"`} style="--x:${+(i / r.marks / 5).toFixed(4)}">${mark(i)}</i>`).join('')}${jobs.map(j => `<i class="pin" style="--x:${+(j.price / r.end).toFixed(4)}"></i>`).join('')}</div><input id="mind" type="range" data-cents="${cents}" min="0" max="${r.end}" step="${step}" value="${begin(data)}"></div>
<ol>${jobs.map((j, i) => `
<li data-kind="${esc(j.kind || '')}" data-price="${j.price}" style="--i:${i + 4};--x:${+(j.price / r.end).toFixed(4)};--n:${time(j)};--part:${+(time(j) / long).toFixed(3)}"><div class="row${j.price > r.end * .52 ? ' back' : ''}"><i class="bar"></i><div class="name"><h2>${esc(j.name)}</h2><b>${esc(cash(j.price))}</b><span>${esc(span(j))}</span></div></div>
<div class="job">${j.before || j.after ? `<div class="pair">${view(j.before, 'before')}${view(j.after, j.before ? 'after' : '')}</div>` : ''}
<p class="what" aria-hidden="true">${esc(j.name)}</p><div class="told"><ul>${j.did.map(s => `<li>${esc(s)}</li>`).join('')}</ul>${[['dearer', j.dearer], ['cheaper', j.cheaper]].filter(p => p[1]).map(([k, s]) => `<p><b>${esc(t(k))}</b> ${esc(s)}</p>`).join('')}</div>
<div class="cost"><p class="price"><b class="d">${esc(cash(j.price))}</b> <span>${esc(span(j))}</span>${tag(j)}</p><p class="gap"></p>${btn(t('like'), ` data-order aria-label="${esc(`${t('like')}: ${j.name}`)}"`)}</div></div></li>`).join('')}
</ol><i class="line" aria-hidden="true"></i>
</section>`;
  },
};
