// The answer first: one sentence with blanks, and the price, the time or the yes under it.
import fs from 'node:fs';
// The rule lives in way.js, where the visitor's browser needs it. Here it runs with a small Way of its own.
const file = fs.readFileSync(new URL('./way.js', import.meta.url), 'utf8');
const rules = (locale = 'en', money = '{n}', t = k => k) => { const n = v => new Intl.NumberFormat(locale).format(v), Way = { info: { locale, money }, number: n, money: v => money.replace('{n}', n(Math.round(v))), t, define() {} }; new Function('Way', file)(Way); return Way.rule; };
const each = (x, fn, most = 20000) => { let list = [{}]; for (const [k, b] of Object.entries(x.blanks)) { const v = b.count ? [...new Set([b.count[0], 3, b.count[1], b.count[1] + (b.more ? 1 : 0)])] : b.pick.map((o, i) => i); list = list.flatMap(o => v.map(q => ({ ...o, [k]: q }))).slice(0, most); } list.forEach(fn); };

export default {
  id: 'answer', name: { en: 'The answer first', ar: 'الجواب أولًا', de: 'Die Antwort zuerst', fr: 'La réponse d’abord', es: 'La respuesta primero' }, first: false, scripts: [],
  line: {
    en: 'The headline is a sentence with blanks. People change a word and see their price, their time or a clear yes at once, in the largest letters on the page.',
    ar: 'العنوان جملة فيها فراغات. يغيّر الزائر كلمة فيرى سعره أو موعده أو جواب «نعم» فورًا وبأكبر حروف في الصفحة.',
    de: 'Die Überschrift ist ein Satz mit Lücken. Man ändert ein Wort und sieht sofort den eigenen Preis, die eigene Zeit oder ein klares Ja, in den größten Buchstaben der Seite.',
    fr: 'Le titre est une phrase à trous. On change un mot et l’on voit aussitôt son prix, son délai ou un oui clair, dans les plus grandes lettres de la page.',
    es: 'El titular es una frase con huecos. Se cambia una palabra y aparece al momento el precio, el plazo o un sí claro, en las letras más grandes de la página.',
  },
  answers: 'What will it cost me? How long does it take? Do you come to me?', fits: ['site', 'place', 'work', 'software'],
  needs: 'a rule or a range that the owner will stand behind',
  not: ['the owner will not name a price or a range', 'every job is different and two answers in three would be "we have to look"', 'legal, medical or insurance answers', 'fixed prices for a few things: a plain list is quicker', 'more than five blanks'],
  asks: {
    en: 'How you work out a price on the phone: what you ask first, what each answer adds, how far you may be off, and when you have to look first.',
    ar: 'كيف تحسبون السعر على الهاتف: عمّ تسألون أولًا، وكم يزيد كل جواب، وكم قد يختلف السعر في النهاية، ومتى تحتاجون إلى المعاينة.',
    de: 'Wie Sie am Telefon einen Preis ausrechnen: was Sie zuerst fragen, was jede Antwort ausmacht, wie weit Sie danebenliegen dürfen und wann Sie es sich erst ansehen müssen.',
    fr: 'Comment vous calculez un prix au téléphone : ce que vous demandez d’abord, ce que chaque réponse ajoute, de combien vous pouvez vous tromper et quand il faut d’abord venir voir.',
    es: 'Cómo se calcula un precio por teléfono: qué se pregunta primero, cuánto suma cada respuesta, cuánto puede variar y cuándo hay que verlo antes.',
  },
  cost: 'Script 9 KB, nothing over the network. No upkeep until the prices change: then a few numbers in the page and their date.',
  looks: ['poster', 'grid', 'workshop', 'quiet', 'field', 'friendly', 'night', 'letters'],
  phone: 'The sentence, the answer and the button fit on the first screen. Each blank opens the phone’s own list.',
  without: 'No script: the worked example as a plain sentence with its answer, and below it every price of the rule. Reduced motion: the new number stands there at once. Keyboard: Tab goes from blank to blank, the arrows change it. Listeners hear the new answer and what made the difference.',
  parts: [],
  words: {
    en: { hint: 'Change any underlined word', more: '{w}: {m} more', less: '{w}: {m} less', same: '{w}: no difference', range: '{a} to {b}', about: 'A range, because we have not seen it yet.', asof: 'Prices of {d}.', says: 'Your page says: {a}.', made: 'What it is made of', total: 'That makes {s}. We have not seen it yet, so it can end {p}% higher or lower.', even: 'That makes {s}.', route: '{a} to {b}', comma: ', ', each: '{m} each', ask: 'Your details' },
    ar: { hint: 'غيّر أي كلمة تحتها خط', more: '{w}: يزيد {m}', less: '{w}: ينقص {m}', same: '{w}: لا فرق', range: 'من {a} إلى {b}', about: 'سعر تقريبي إلى أن نرى المكان.', asof: 'أسعار {d}.', says: 'الجواب في موقعكم: {a}.', made: 'كيف حسبناه', total: 'المجموع {s}. لم نرَ المكان بعد، فقد يزيد أو ينقص {p}٪.', even: 'المجموع {s}.', route: 'من {a} إلى {b}', comma: '، ', each: '{m} للواحد', ask: 'تفاصيلك' },
    de: { hint: 'Jedes unterstrichene Wort lässt sich ändern', more: '{w}: {m} mehr', less: '{w}: {m} weniger', same: '{w}: kein Unterschied', range: '{a} bis {b}', about: 'Eine Spanne, weil wir es noch nicht gesehen haben.', asof: 'Preise vom {d}.', says: 'Auf Ihrer Seite steht: {a}.', made: 'Woraus es sich ergibt', total: 'Das macht {s}. Wir haben es noch nicht gesehen, es kann also {p} % mehr oder weniger werden.', even: 'Das macht {s}.', route: '{a} bis {b}', comma: ', ', each: 'je {m}', ask: 'Ihre Angaben' },
    fr: { hint: 'Changez les mots soulignés', more: '{w} : {m} de plus', less: '{w} : {m} de moins', same: '{w} : aucune différence', range: '{a} à {b}', about: 'Une fourchette, car nous ne l’avons pas encore vu.', asof: 'Prix du {d}.', says: 'Votre site indique : {a}.', made: 'Le détail', total: 'Cela fait {s}. Nous ne l’avons pas encore vu : comptez {p} % de plus ou de moins.', even: 'Cela fait {s}.', route: '{a} à {b}', comma: ', ', each: '{m} l’unité', ask: 'Vos détails' },
    es: { hint: 'Las palabras subrayadas se pueden cambiar', more: '{w}: {m} más', less: '{w}: {m} menos', same: '{w}: sin diferencia', range: '{a} a {b}', about: 'Un margen, porque aún no lo hemos visto.', asof: 'Precios del {d}.', says: 'La página dice: {a}.', made: 'De qué se compone', total: 'Son {s}. Aún no lo hemos visto: puede quedar un {p} % por encima o por debajo.', even: 'Son {s}.', route: '{a} a {b}', comma: ', ', each: '{m} cada uno', ask: 'Sus datos' },
  },
  data: `"title" is the question in the visitor's own words ("What will my move cost?"). It is the h1 and the first line of the big text; the sentence follows in the same letters, so title and sentence are read as one.
  "text" says in one line what is in the answer and what would change it. "money": "£{n}" says how a price is written.
  "answer": { "say": "I’m moving {home} from {from} to {to}, with about {boxes}.",
    "blanks": {
      "home": { "label": "What you are moving", "start": "a two-bedroom flat", "pick": [["a two-bedroom flat", 140], ["a three-bedroom house", 290], ["five bedrooms or more", 0]] },
      "from": { "label": "From", "pick": ["Shrewsbury", "Chester"] }, "to": { "label": "To", "start": "Chester", "pick": ["Shrewsbury", "Chester"] },
      "boxes": { "label": "Boxes", "count": [1, 200], "start": 30, "each": 2, "forms": { "one": "one box", "other": "{n} boxes" }, "more": "more than 200 boxes" } },
    "base": ["two people, the van, fuel and insurance", 240],
    "table": { "of": ["from", "to"], "same": 20, "amounts": { "Shrewsbury": { "Chester": 110 } } },
    "round": 10, "spread": 7, "asof": "2026-11-01", "example": false,
    "instead": [{ "if": { "home": "five bedrooms or more" }, "say": "We come and look first", "why": "one or two sentences", "action": "Ask for a visit" }],
    "ask": "Which days would suit you?" }
  The answer is base + each choice + each count × "each" + the table, minus and plus "spread" percent, both rounded to "round". Here: 240 + 140 + 60 + 110 = 550, so £510 to £590.
  "times": "boxes" on a blank with "pick": its amount counts once for each of them. A "count" of up to 20 is a list, a larger one a number to type. "forms" are those of Intl.PluralRules (Arabic: one, two, few, many, other).
  "table" works in both directions. "instead" is an answer in words; the first line whose "if" is true counts, { "boxes": { "over": 60 } } works too, and one without "if" holds for all the rest: with it no amounts are needed (yes or no, a day).
  For a time instead of a price: "unit": { "one": "one day", "other": "{n} days" }. Each choice carries its whole phrase ("with stairs at one end"), so the sentence stays right whatever is chosen. "ask" ends the message to the owner.`,
  check(x, { d }) {
    const bad = [], no = s => bad.push('"answer": ' + s), B = x.blanks || {}, keys = Object.keys(B), said = [...String(x.say || '').matchAll(/\{(\w+)\}/g)].map(m => m[1]);
    if (!x.say || !keys.length) return ['"answer" needs "say", a sentence with {blanks}, and "blanks" that say what can stand in each'];
    for (const k of said) if (!B[k]) no(`{${k}} stands in the sentence but not in "blanks"`);
    for (const k of keys) if (!said.includes(k)) no(`the blank "${k}" does not stand in the sentence`); if (new Set(said).size < said.length) no('a blank stands twice in the sentence');
    if (keys.length > 5) no('more than five blanks: people read a form, not a sentence');
    for (const [k, b] of Object.entries(B)) {
      if (!b.label) no(`"${k}" needs a "label" for people who listen`);
      if (b.count) { if (!(b.count[0] >= 0 && b.count[1] > b.count[0])) no(`"count" of "${k}" needs the least and the most, such as [1, 12]`); if (!b.forms?.other) no(`"${k}" needs "forms" with at least "other": "{n} rooms"`); else for (const c of new Intl.PluralRules(d.lang || (/[\u0600-\u06ff]/.test(d.title) ? 'ar' : 'en')).resolvedOptions().pluralCategories) if (!b.forms[c] && !(c === 'zero' && b.count[0] > 0)) no(`"forms" of "${k}" lacks "${c}"`); }
      else if (!Array.isArray(b.pick) || b.pick.length < 2) no(`"${k}" needs "pick" with two or more choices, or a "count"`);
      else { const names = b.pick.map(o => [].concat(o)[0]); if (b.start && !names.includes(b.start)) no(`"start" of "${k}" is not one of its choices: ${b.start}`); if (new Set(names).size < names.length) no(`"${k}" has the same choice twice`); if (names.some(n => String(n).length > 34)) no(`a choice of "${k}" is longer than 34 letters and will not read as a word in the sentence`); }
      if (b.times && !B[b.times]?.count) no(`"times" of "${k}" must name a blank with a "count"`);
    }
    for (const r of x.instead || []) { if (!r.say) no('a line of "instead" has no "say"'); for (const [k, c] of Object.entries(r.if || {})) if (!B[k]) no(`"instead" asks for "${k}", which is not a blank`); else if (!B[k].count) for (const n of [].concat(c)) if (!(B[k].pick || []).some(o => [].concat(o)[0] === n)) no(`"instead" names a choice of "${k}" that does not exist: ${n}`); }
    for (const [k, b] of Object.entries(B)) if (b.more && b.count && !(x.instead || []).some(r => !r.if || r.if[k])) no(`"${b.more}" needs a line in "instead": no price can be worked out for it`);
    if (x.table && !(x.table.of?.length === 2 && x.table.of.every(k => B[k]?.pick) && x.table.amounts)) no('"table" needs "of": two blanks with choices, and "amounts"');
    if (x.spread != null && !(x.spread >= 0 && x.spread <= 40)) no('"spread" is a percentage from 0 to 40: beyond that it is no answer');
    if (x.asof && isNaN(Date.parse(x.asof))) no('"asof" must be a date such as 2026-11-01'); if (bad.length) return bad;
    // every sentence that can be made has to have an answer
    const rule = rules(), holes = new Set(); let numbers = 0, all = 0;
    each(x, v => { all++; const r = rule.work(x, v); if (r.say) return; numbers++; if (!r.parts.length) holes.add('nothing gives it an amount'); else for (const p of r.parts) if (typeof p.sum !== 'number' || isNaN(p.sum)) holes.add(p.of.length > 1 ? `"table" lacks ${p.of.map(k => rule.words(B[k], v[k])).join(' to ')}` : `${p.of[0] || 'base'} has no amount`); if (r.sum < 0 || r.low <= 0 && r.high <= 0) holes.add(`the answer is nothing or less for: ${Object.entries(v).map(([k, q]) => B[k].count ? q : rule.words(B[k], q)).join(', ')}`); });
    for (const h of [...holes].slice(0, 6)) no(h); if (numbers && numbers < all / 3) no('two answers in three are words: say them on a plain page');
    if (numbers && !x.unit && !d.money && !(d.items || []).some(i => /\d/.test(i[1]))) no('say how a price is written: "money": "£{n}"');
    return bad;
  },
  html(c) {
    const { d, data: x, esc, t, btn, pic } = c, rule = rules(c.locale, c.money, t), B = x.blanks, v = rule.first(x), r = rule.work(x, v), words = k => rule.words(B[k], v[k]), num = n => new Intl.NumberFormat(c.locale).format(n);
    const field = k => {
      const b = B[k], name = `aria-label="${esc(b.label)}"`; if (b.count && b.count[1] - b.count[0] >= 20) { const [a, z = ''] = rule.form(b.forms, v[k], '\n').split('\n'); return `<span class="blank type" data-b="${k}"><span class="is">${esc(words(k))}</span><span>${esc(a)}</span><input ${name} inputmode="numeric" autocomplete="off" value="${num(v[k])}"><span>${esc(z)}</span></span>`; }
      const list = b.count ? Array.from({ length: b.count[1] - b.count[0] + (b.more ? 2 : 1) }, (q, i) => [b.count[0] + i, rule.words(b, b.count[0] + i)]) : b.pick.map((o, i) => [i, rule.name(o)]);
      return `<span class="blank" data-b="${k}"><span class="is">${esc(words(k))}</span><select ${name}>${list.map(([n, w]) => `<option value="${n}"${n === v[k] ? ' selected' : ''}>${esc(w)}</option>`).join('')}</select></span>`;
    };
    // what touches a blank stays with it: the full stop, or an Arabic letter in front
    const say = esc(x.say).replace(/([^\s{}]*)\{(\w+)\}([^\s{}]*)/g, (m, a, k, z) => a || z ? `<span class="keep">${a}${field(k)}${z}</span>` : field(k));
    const date = x.asof ? t('asof', { d: new Intl.DateTimeFormat(c.locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(x.asof)) }) : '', line = r.say || rule.range(x, r.low, r.high);
    // the whole price list, for those who want to know why, and for a page without a script
    const rows = r.say || r.parts.length < 2 ? '' : r.parts.map(p => { const [m, w, more] = rule.row(x, v, p).map(esc); return `<li><b class="d">${m}</b><div><b class="is">${w}</b>${more ? `<p>${more}</p>` : ''}</div></li>`; }).join('');
    return `<section class="way answer" id="way" data-way="answer" data-say="${esc(x.say)}">
<div class="first">
<form class="ask" aria-label="${esc(t('ask'))}"><div class="d big"><h1>${esc(d.title)}</h1> <p>${say}</p></div><p class="hint">${esc(t('hint'))}</p>${pic ? `<div class="stands" aria-hidden="true">${pic.svg || pic.img}</div>` : ''}</form>
<div class="told"><p class="sum d">${esc(line)}</p><div class="low"><div><p class="text">${esc(r.say ? r.why || d.text : d.text)}</p><p class="fine" data-date="${esc(date)}"${r.say ? ' hidden' : ''}>${esc([x.example ? t('example') + '.' : '', x.spread ? t('about') : '', date].filter(Boolean).join(' '))}</p></div>${btn(r.action || d.action, ' data-order')}</div></div>
</div>${rows ? `
<div class="made"><h2>${esc(t('made'))}</h2><ul>${rows}</ul><p class="total">${esc(t(r.low === r.high ? 'even' : 'total', { s: rule.worth(x, r.sum), p: num(x.spread || 0) }))}</p></div>` : ''}
</section>`;
  },
};
