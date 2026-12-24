// The answer first: one sentence with blanks, and the price, the time or the yes under it.
import fs from 'node:fs';
// The rule lives in way.js, where the visitor's browser needs it. Here it runs with a small Way of its own.
const file = fs.readFileSync(new URL('./way.js', import.meta.url), 'utf8');
const rules = c => { const Way = { ...c, define() {} }; new Function('Way', file)(Way); return Way.rule; };
const each = (rule, x, fn, most = 20000) => { let list = [{}]; for (const k of Object.keys(x.blanks)) list = list.flatMap(o => rule.values(x, k).map(q => ({ ...o, [k]: q }))).slice(0, most); list.forEach(fn); };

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
  cost: 'Script 13 KB, nothing else is loaded. No upkeep until the prices change: then numbers and date in choice.json, and the page taken again.',
  looks: ['poster', 'grid', 'workshop', 'quiet', 'field', 'friendly', 'night', 'letters'],
  phone: 'The sentence, the answer and the button fit on the first screen. Each blank opens the phone’s own list.',
  without: 'No script: the worked example as a plain sentence with its answer, and below it the price of every part, what the other choices would cost, and all answers in words. Reduced motion: the new number stands there at once. Keyboard: Tab goes from blank to blank, the arrows change it. Listeners hear the new answer and what made the difference.',
  words: {
    en: { hint: 'Change any underlined word', more: '{w}: {m} more', less: '{w}: {m} less', same: '{w}: no difference', range: '{a} to {b}', about: 'A range, because we have not seen it yet.', asof: 'Prices of {d}.', says: 'Your page says: {a}.', made: 'What it is made of', total: 'That makes {s}. We have not seen it yet, so it can end {p}% higher or lower.', even: 'That makes {s}.', near: 'That makes {s}, rounded to {r}.', limit: '{w}: {a} to {b}', all: 'All the answers', rest: 'Everything else', route: '{a} to {b}', comma: ', ', each: '{m} each', others: 'Other choices:', ask: 'Your details' },
    ar: { hint: 'غيّر أي كلمة تحتها خط', more: '{w}: يزيد {m}', less: '{w}: ينقص {m}', same: '{w}: لا فرق', range: 'من {a} إلى {b}', about: 'سعر تقريبي إلى أن نرى المكان.', asof: 'أسعار {d}.', says: 'الجواب في موقعكم: {a}.', made: 'كيف حسبناه', total: 'المجموع {s}. لم نرَ المكان بعد، فقد يزيد أو ينقص {p}٪.', even: 'المجموع {s}.', near: 'المجموع {s}، وبعد التقريب {r}.', limit: '{w}: من {a} إلى {b}', all: 'كل الأجوبة', rest: 'كل ما عدا ذلك', route: 'من {a} إلى {b}', comma: '، ', each: '{m} للواحد', others: 'خيارات أخرى:', ask: 'تفاصيلك' },
    de: { hint: 'Jedes unterstrichene Wort lässt sich ändern', more: '{w}: {m} mehr', less: '{w}: {m} weniger', same: '{w}: kein Unterschied', range: '{a} bis {b}', about: 'Eine Spanne, weil wir es noch nicht gesehen haben.', asof: 'Preise vom {d}.', says: 'Auf Ihrer Seite steht: {a}.', made: 'Woraus es sich ergibt', total: 'Das macht {s}. Wir haben es noch nicht gesehen, es kann also {p} % mehr oder weniger werden.', even: 'Das macht {s}.', near: 'Das macht {s}, gerundet {r}.', limit: '{w}: {a} bis {b}', all: 'Alle Antworten', rest: 'Alles andere', route: '{a} bis {b}', comma: ', ', each: 'je {m}', others: 'Andere Möglichkeiten:', ask: 'Ihre Angaben' },
    fr: { hint: 'Changez les mots soulignés', more: '{w} : {m} de plus', less: '{w} : {m} de moins', same: '{w} : aucune différence', range: '{a} à {b}', about: 'Une fourchette, car nous ne l’avons pas encore vu.', asof: 'Prix du {d}.', says: 'Votre site indique : {a}.', made: 'Le détail', total: 'Cela fait {s}. Nous ne l’avons pas encore vu : comptez {p} % de plus ou de moins.', even: 'Cela fait {s}.', near: 'Cela fait {s}, arrondi à {r}.', limit: '{w} : {a} à {b}', all: 'Toutes les réponses', rest: 'Tout le reste', route: '{a} à {b}', comma: ', ', each: '{m} l’unité', others: 'Autres choix :', ask: 'Vos détails' },
    es: { hint: 'Las palabras subrayadas se pueden cambiar', more: '{w}: {m} más', less: '{w}: {m} menos', same: '{w}: sin diferencia', range: '{a} a {b}', about: 'Un margen, porque aún no lo hemos visto.', asof: 'Precios del {d}.', says: 'La página dice: {a}.', made: 'De qué se compone', total: 'Son {s}. Aún no lo hemos visto: puede quedar un {p} % por encima o por debajo.', even: 'Son {s}.', near: 'Son {s}, redondeado a {r}.', limit: '{w}: {a} a {b}', all: 'Todas las respuestas', rest: 'Todo lo demás', route: '{a} a {b}', comma: ', ', each: '{m} cada uno', others: 'Otras opciones:', ask: 'Sus datos' },
  },
  data: `"title" is the question in the visitor's own words ("What will my move cost?"). It is the h1 and the first line of the big text; the sentence follows in the same letters, so title and sentence are read as one.
  "text" says in one line what is in the answer and what would change it.
  "answer": { "say": "I’m moving {home} from {from} to {to}, with about {boxes}.",
    "blanks": {
      "home": { "label": "What you are moving", "start": "a two-bedroom flat", "pick": [["a two-bedroom flat", 140], ["a three-bedroom house", 290], ["five bedrooms or more", 0]] },
      "from": { "label": "From", "pick": ["Shrewsbury", "Chester"] }, "to": { "label": "To", "start": "Chester", "pick": ["Shrewsbury", "Chester"] },
      "boxes": { "label": "Boxes", "count": [1, 200], "start": 30, "each": 2, "forms": { "one": "{n} box", "other": "{n} boxes" }, "more": "more than 200 boxes" } },
    "base": ["two people, the van, fuel and insurance", 240],
    "table": { "of": ["from", "to"], "same": 20, "amounts": { "Shrewsbury": { "Chester": 110 } } },
    "round": 10, "spread": 7, "asof": "2026-11-01",
    "instead": [{ "if": { "home": "five bedrooms or more" }, "say": "We come and look first", "why": "one or two sentences", "action": "Ask for a visit", "link": "tel:+441632960118" }],
    "ask": "Which days would suit you?" }
  The answer is base + each choice + each count × "each" + the table, minus and plus "spread" percent, both rounded to "round". Here: 240 + 140 + 60 + 110 = 550, so £510 to £590.
  "times": "boxes" on a blank with "pick": its amount counts once for each of them. A "count" of up to 20 is a list, a larger one a number to type; one outside it is answered with its limits, unless "more" and a line of "instead" say what happens then. "forms" are those of Intl.PluralRules (Arabic: one, two, few, many, other).
  "table" works in both directions. "instead" is an answer in words; the first line whose "if" is true counts, { "boxes": { "over": 200 } } works too (here "more" needs it), and one without "if" holds for all the rest: with it no amounts are needed (yes or no, a day). Its "link" is only for a button that leads elsewhere than the usual one.
  For a time instead of a price: "unit": { "one": "one day", "other": "{n} days" }. Each choice carries its whole phrase ("with stairs at one end"), so the sentence stays right whatever is chosen. "ask" ends the message to the owner; a line of "instead" may bring its own, or "" for none.`,
  sums: x => x.unit ? [] : [x.base?.[1], x.round, x.table?.same, ...Object.values(x.table?.amounts || {}).flatMap(r => Object.values(r || {})), ...Object.values(x.blanks || {}).flatMap(b => b.count ? b.each : [].concat(b.pick || []).map(o => [].concat(o)[1]))],
  reads: { '': 'say blanks base table round spread asof instead ask unit', 'blanks.*': 'label start pick count each forms more times', 'blanks.*.forms': 'zero one two few many other', unit: 'zero one two few many other', table: 'of same amounts', instead: 'if say why action link ask', 'instead.if.*': 'over under' },
  check(x, c) {
    const bad = [], no = s => bad.push('"answer": ' + s), sum = (v, who, what = 'its amount') => { if (v != null && typeof v !== 'number') no(`${who} needs ${what} as a number, without quotes or currency: 47.5`); }, B = x.blanks || {}, rule = rules(c), plural = new Intl.PluralRules(c.lang), keys = Object.keys(B), lines = Array.isArray(x.instead) ? x.instead : [], said = [...String(x.say || '').matchAll(/\{([^\s{}&<>"]+)\}/g)].map(m => m[1]);
    if (!x.say || !keys.length) return ['"answer" needs "say", a sentence with {blanks}, and "blanks" that say what can stand in each'];
    for (const k of said) if (!B[k]) no(`{${k}} stands in the sentence but not in "blanks"`);
    for (const k of keys) if (!said.includes(k)) no(`the blank "${k}" does not stand in the sentence`); if (new Set(said).size < said.length) no('a blank stands twice in the sentence');
    if (x.base && !Array.isArray(x.base)) no('"base" needs its words and its amount: ["two people, the van", 240]'); if (x.instead && !Array.isArray(x.instead)) no('"instead" is a list of lines: [{ "if": { "home": "five bedrooms or more" }, "say": "We come and look first" }]'); if (x.unit && !x.unit.other) no('"unit" needs the forms of its word: { "one": "one day", "other": "{n} days" }');
    sum(x.base?.[1], '"base"'); sum(x.round, 'the rule', '"round"'); sum(x.table?.same, '"table"', '"same"'); for (const [a, row] of Object.entries(x.table?.amounts || {})) for (const [b, v] of Object.entries(row || {})) sum(v, `"table" from "${a}" to "${b}"`);
    if (keys.length > 5) no('more than five blanks: people read a form, not a sentence');
    for (const [k, b] of Object.entries(B)) {
      if (b.count) { sum(b.each, `"${k}"`, '"each"'); sum(b.start, `"${k}"`, '"start"'); } else for (const o of [].concat(b.pick || [])) sum([].concat(o)[1], `"${[].concat(o)[0]}" of "${k}"`);
      if (!b.label) no(`"${k}" needs a "label" for people who listen`);
      if (b.count) { if (!(Array.isArray(b.count) && b.count.length === 2 && b.count.every(Number.isFinite) && b.count[0] >= 0 && b.count[1] > b.count[0])) no(`"count" of "${k}" needs the least and the most, such as [1, 12]`); else if (b.start != null && !(b.start >= b.count[0] && b.start <= b.count[1])) no(`"start" of "${k}" is outside its "count"`); if (!b.forms?.other) no(`"${k}" needs "forms" with at least "other": "{n} rooms"`); else for (const form of new Set(Array.from({ length: Math.min(200, b.count[1] - b.count[0] + (b.more ? 100 : 1)) }, (q, i) => plural.select(+b.count[0] + i)))) if (typeof b.forms[form] !== 'string') no(`"forms" of "${k}" lacks "${form}"`); }
      else if (!Array.isArray(b.pick) || b.pick.length < 2) no(`"${k}" needs "pick" with two or more choices, or a "count"`);
      else { const names = b.pick.map(o => [].concat(o)[0]), odd = names.find(n => n && typeof n === 'object'); if (odd) no(`a choice of "${k}" is a text, or a text and its amount: ["a two-bedroom flat", 140], not ${JSON.stringify(odd)}`); if (b.start && !names.includes(b.start)) no(`"start" of "${k}" is not one of its choices: ${b.start}`); if (new Set(names).size < names.length) no(`"${k}" has the same choice twice`); if (names.some(n => String(n).length > 34)) no(`a choice of "${k}" is longer than 34 letters and will not read as a word in the sentence`); }
      if (b.times && !B[b.times]?.count) no(`"times" of "${k}" must name a blank with a "count"`);
    }
    for (const r of lines) { if (!r.say) no('a line of "instead" has no "say"'); for (const [k, q] of Object.entries(r.if || {})) if (!B[k]) no(`"instead" asks for "${k}", which is not a blank`); else if (B[k].count) { if (![q.over, q.under].some(Number.isFinite) || [q.over, q.under].some(n => typeof n === 'string')) no(`"instead" asks for "${k}" with { "over": 60 } or { "under": 5 }, not with ${JSON.stringify(q)}`); else if (Array.isArray(B[k].count) && !rule.values(x, k).some(v => rule.fits(B[k], v, q))) no(`"instead" asks for "${k}" ${JSON.stringify(q)}, which nobody can choose`); } else for (const n of [].concat(q)) if (![].concat(B[k].pick || []).some(o => [].concat(o)[0] === n)) no(`"instead" names a choice of "${k}" that does not exist: ${n}`); }
    for (const [k, b] of Object.entries(B)) if (b.more && b.count && !lines.some(r => !r.if || r.if[k])) no(`"${b.more}" needs a line in "instead": no price can be worked out for it`);
    if (x.table && !(Array.isArray(x.table.of) && x.table.of.length === 2 && x.table.of.every(k => B[k]?.pick) && x.table.amounts)) no('"table" needs "of": two blanks with choices, and "amounts"');
    if (x.spread != null && !(x.spread >= 0 && x.spread <= 40)) no('"spread" is a percentage from 0 to 40: beyond that it is no answer');
    if (x.asof && !new Date(x.asof).toJSON()?.startsWith(String(x.asof).slice(0, 10))) no('"asof" must be a date such as 2026-11-01'); if (bad.length) return bad;
    // every sentence that can be made has to have an answer
    const holes = new Set(), told = new Set(); let numbers = 0, all = 0;
    each(rule, x, v => { all++; const r = rule.work(x, v); told.add(r.say || r.low + ' ' + r.high); if (r.say) return; numbers++; if (x.unit && Object.keys(x.unit).length > 1 && !x.unit[plural.select(r.high)]) holes.add(`"unit" lacks "${plural.select(r.high)}"`); for (const [k, b] of Object.entries(B)) if (b.count && v[k] > b.count[1]) holes.add(`"${b.more}" would get a price: "instead" needs a line with "if": { "${k}": { "over": ${b.count[1]} } }`); if (!r.parts.length) holes.add('nothing gives it an amount'); else for (const p of r.parts) if (typeof p.sum !== 'number' || isNaN(p.sum)) holes.add(p.of.length > 1 ? `"table" lacks ${p.of.map(k => rule.words(B[k], v[k])).join(' to ')}` : `${p.of[0] ? `"${rule.words(B[p.of[0]], v[p.of[0]])}" of "${p.of[0]}"` : '"base"'} has no amount in numbers`); if (r.low <= 0) holes.add(`the answer is nothing or less for: ${Object.entries(v).map(([k, q]) => B[k].count ? q : rule.words(B[k], q)).join(', ')}`); });
    for (const h of [...holes].slice(0, 6)) no(h); if (numbers && numbers < all / 3) no('two answers in three are words: say them on a plain page'); if (all && told.size < 2) no('whatever people choose, the answer is the same');
    return bad;
  },
  html(c) {
    const { d, data: x, esc, t, btn, art, tag, say, note, go } = c, rule = rules(c), B = x.blanks, v = rule.first(x), r = rule.work(x, v), words = k => rule.words(B[k], v[k]), lines = x.instead || [], join = a => a.join(t('comma'));
    const field = k => {
      const b = B[k], name = `aria-label="${esc(b.label)}"`; if (b.count && b.count[1] - b.count[0] >= 20) { const [a, z] = rule.beside(b.forms, v[k]); return `<span class="blank type" data-b="${k}"><span class="is">${esc(words(k))}</span><span>${esc(a)}</span><input ${name} inputmode="numeric" maxlength="9" autocomplete="off" value="${c.number(v[k])}"><span>${esc(z)}</span></span>`; }
      const list = b.count ? Array.from({ length: b.count[1] - b.count[0] + (b.more ? 2 : 1) }, (q, i) => [b.count[0] + i, rule.words(b, b.count[0] + i)]) : b.pick.map((o, i) => [i, rule.name(o)]);
      return `<span class="blank" data-b="${k}"><span class="is">${esc(words(k))}</span><select ${name}>${list.map(([n, w]) => `<option value="${n}"${n === v[k] ? ' selected' : ''}>${esc(w)}</option>`).join('')}</select></span>`;
    };
    // what touches a blank stays with it: the full stop, or an Arabic letter in front
    const ask = esc(x.say).replace(/([^\s{}]*)\{([^\s{}&<>"]+)\}([^\s{}]*)/g, (m, a, k, z) => a || z ? `<span class="keep">${a}${field(k)}${z}</span>` : field(k));
    const line = r.say || rule.range(x, r.low, r.high), why = rule.why(x, r, d.text) || '', marked = rule.marked(x, r, line + why), ex = tag(lines.some(q => q.example) ? { example: true } : undefined).replace('<small', marked ? '<small' : '<small hidden');
    // the price list, for those who want to know why, and for a page without a script. A page that opens in words shows that of a case with a price
    let p = r.say ? rule.around(x).find(q => !q.r.say) : { v, r }; if (!p) each(rule, x, v => { if (p) return; const r = rule.work(x, v); if (!r.say) p = { v, r }; });
    // the large amount stands before its name for the eye only: who listens hears it behind the name, and that the small ones are the other choices
    const rows = p?.r.parts.some(q => q.of.length) ? p.r.parts.map(q => { const [m, w, ...more] = rule.row(x, p.v, q).map(esc); return `<li><b class="d" aria-hidden="true">${m}</b><div><b class="is">${w}</b> <i class="hear">${m}</i>${more.length ? `<p>${B[q.of.at(-1)].count ? '' : `<i class="hear">${esc(t('others'))}</i> `}<span>${more.join('</span> <span>')}</span></p>` : ''}</div></li>`; }).join('') : '';
    // and the answers in words, each with what it holds for: "Boxes: 61 to 200, more than 200 boxes"
    const of = ([k, q]) => { const b = B[k], [least, top] = b.count || [], from = Math.max(least, (q.over ?? -1) + 1), to = Math.min(top, (q.under ?? top + 1) - 1); return !b.count ? join([].concat(q)) : join([from < to ? t('limit', { w: b.label, a: c.number(from), b: c.number(to) }) : from === to ? rule.words(b, to) : '', q.under == null ? b.more : ''].filter(Boolean)); };
    const others = lines.map(q => { const s = /[.!?؟…]$/.test(q.say) ? q.say : q.say + '.'; return `<li><div><b class="is">${esc(q.if ? Object.entries(q.if).map(of).join(' + ') : t('rest'))}</b><p><b>${esc(s)}</b> ${say(q.why || '')}${tag(q, q.say + q.why)}${q.link ? ` <a href="${esc(q.link)}">${esc(q.action || d.action)}</a>` : ''}</p></div></li>`; }).join('');
    if (r.say && p) note(`"answer" opens with "${r.say}". Give the blanks a "start" that has a price: most people come for one`);
    if (d.text && lines.some(q => !q.if) && lines.every(q => q.why != null)) note('"answer" does not show "text": every answer brings its own "why"');
    for (const q of lines) { const n = String(q.action || '').replace(/\D/g, ''); if (n && !q.link && go.startsWith('tel:') && !go.replace(/\D/g, '').endsWith(n)) note(`the button "${q.action}" would call ${go.slice(4)}: give its line of "instead" its own "link"`); }
    return `<section class="way answer" id="way" data-way="answer" data-say="${esc(x.say)}"${r.say ? ` data-text="${esc(d.text)}" data-act="${esc(d.action)}"` : ''}>
<div class="first">
<form class="ask" aria-label="${esc(t('ask'))}"><div class="d big"><h1>${esc(d.title)}</h1> <p>${ask}</p></div><p class="hint">${esc(t('hint'))}</p>${art ? `<div class="stands${c.pic.svg && c.look.more.behind !== 'transparent' ? ' plate' : ''}" aria-hidden="true">${art}</div>` : ''}</form>
<div class="told"><p class="sum d">${esc(line)}</p><div class="low"><div><p class="text">${esc(why)}</p><p class="fine"${r.say && !marked ? ' hidden' : ''}>${ex} <span>${r.say ? '' : esc([x.spread ? t('about') : '', rule.date(x)].filter(Boolean).join(' '))}</span></p></div>${btn(r.action || d.action, ' data-order', r.link)}</div></div>
</div>${rows || others ? `
<div class="made" id="made"><h2>${esc(t(rows ? 'made' : 'all'))}</h2>${rows ? `<ul class="parts">${rows}</ul><p class="total">${esc(rule.total(x, p.r))}</p>` : ''}${others ? `<ul class="words">${others}</ul>` : ''}</div>` : ''}
</section>`;
  },
};
