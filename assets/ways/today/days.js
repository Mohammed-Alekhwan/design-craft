// What an owner writes behind "Day:" becomes days: 2026-12-24, 24.12., 24/12/2026, 24 December, "24 to 26 December", Friday, "Mon-Thu", every day,
// each with "closed" or "07:00-12:00, 14:00-18:00" behind it. ok: a day was found. sure: nothing was left that looks like a date or an hour.
// stray: there are words behind it that say nothing here. shut: the word for closed, or a list of its forms (fermé, fermée, fermés)
Way.days = (town, locale, shut) => {
  const { t } = Way, { DAY, min, fmt, iso } = town, tongues = [locale, ...(/^ar/.test(locale) ? ['ar-SY', 'ar-MA', 'ar-DZ', 'ar-EG'] : []), 'en'].map(l => l.replace(/-u-.*/, '') + '-u-ca-gregory-nu-latn');
  // the same letter however it is typed: capitals, accents, أ or ا, ٣ or 3. strict keeps the accents of Latin letters: fermé is closed, a ferme is a farm
  const plain = (s, marks = /\p{M}/gu) => s.replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').normalize('NFD').replace(marks, '').normalize('NFC').toLowerCase().replace(/[٠-٩۰-۹]/g, c => c.charCodeAt(0) & 15).replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim(), strict = s => plain(s, /(?<!\p{Script=Latin}\p{M}*)\p{M}/gu);
  const same = (a, b) => plain(a) === plain(b), safe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), re = (s, f = 'gu') => new RegExp(s, f), any = list => [...new Set(list)].filter(Boolean).sort((a, b) => b.length - a.length).join('|'), writer = (l, o) => { const f = new Intl.DateTimeFormat(l, { timeZone: 'UTC', ...o }); return n => f.formatToParts(n); }, last = (k, v) => plain(t(k, { ...v, t: '|' })).split('|')[0].trim().split(' ').pop();
  // a name with what is attached to it in a date (12月, maiatzaren), as a word of its own: a letter beside a letter or a digit beside a digit makes another one, only و and ו (and) may stick to its front
  const names = (n, at, type, forms) => { const map = new Map(); for (const l of tongues) for (const o of forms) for (let i = 0, f = writer(l, o); i < n; i++) { const p = f(at(i)), k = p.findIndex(x => x.type === type), own = p[k].value; for (const x of [own + /^\p{L}*/u.exec(p[k + 1]?.value || '')[0], /\d/.test(own) ? '' : p.map(x => x.value).join('').replace(/\d/g, '')]) { const w = plain(x).replace(/[.,]/g, '').trim(); if (x.trim().length > 1 && /\p{L}/u.test(w) && !map.has(w)) map.set(w, i); } }
    return [map, `(?<!\\p{L}(?=\\p{L})|\\d(?=\\d))[וو]?(${any([...map.keys()].map(safe))})(?!(?<=\\p{L})\\p{L}|(?<=\\d)\\d)`]; };
  const [months, M] = names(12, i => Date.UTC(2024, i, 1), 'month', [{ month: 'long' }, { month: 'long', day: 'numeric' }, { month: 'short' }]), [week, W] = names(7, i => Date.UTC(2024, 0, 7 + i), 'weekday', [{ weekday: 'long' }, { weekday: 'short' }]);
  // "and" and "or" in this language. "to" is every word for it but these: in Czech "a" is "and". Between two days more words say it than between two hours
  const both = ['conjunction', 'disjunction'].map(type => plain(new Intl.ListFormat(tongues[0], { type }).formatToParts(['1', '2'])[1].value).replace(/\(.*?\)/, '')), and = `(?:and|und|or|oder|et|ou|y|${any(both.map(safe))})(?!\\p{L})|و`, [, mid, tail] = plain(t('to', { a: '|', b: '|' })).split('|');
  const until = [...['to', 'bis', 'au', 'al', 'a', 'الي', 'حتي'].filter(w => !both.includes(w)), safe(mid.trim())].filter(Boolean), later = [...until, 'until', 'till', 'through', 'thru', 'bis (?:zum|einschlie(?:ß|ss)lich)', 'tot en met', 'hasta(?: el)?', "jusqu['’]au", 't/m', 'ate', 'fino al', 'по'], to = words => `\\s*(?:[-–—～〜]|\\.\\.|(?:${words.join('|')})(?!\\p{L}))\\s*`, J = to(until), TO = to(later);
  const first = writer(tongues[0], { month: 'numeric', day: 'numeric' })(0).find(p => /day|month/.test(p.type)).type === 'month';
  // what this language puts behind the year and the day: 2026. gada 23. decembris, 2026年12月23日
  const whole = writer(tongues[0], { day: 'numeric', month: 'long', year: 'numeric' })(0), behind = type => `(?:${safe(plain(whole[whole.findIndex(p => p.type === type) + 1]?.value || ''))})?`, Y = `(?:(?<!\\d)(\\d{4})\\s?${behind('year')}\\.?\\s?)?`;
  // what may stand beside a date in a period: a weekday, a bracket, the word behind a year, "the"
  const year = behind('year').slice(3, -2), gap = `(?:[\\s.,،\\ue100-\\ue106]|م(?!\\p{L})|\\([^()\\ue000-\\ue0ff\\ue200\\ue201]*\\)${/[\p{L}\p{N}]/u.test(year) ? '|' + year : ''})*`, the = '(?:(?:on|the|le|les|el|los|il|am|der|den|dia|op|يوم)(?!\\p{L})\\s*)?';
  const T = '(\\d\\d?:\\d\\d|\\d\\d?\\.(?:00|15|30|45))', hours = re(`${T}${J}${T}(?!\\.?\\d)`), hh = s => s.replace('.', ':').padStart(5, '0'), dow = n => (n + 4) % 7;
  // What was understood is replaced by a sign: days from A on, weekdays from B on, a span of hours, "closed", "every day". Words with spaces around them count only as whole words
  const A = 0xe000, B = 0xe100, on = '[\\ue000-\\ue0ff]', H = '\ue200', X = '\ue201', E = '\ue202', at = c => c.charCodeAt(0), word = w => /[\u0e00-\u0eff\u1780-\u17ff\u3040-\u9fff]/.test(w) ? safe(w) : `(?<!\\p{L})${safe(w)}(?![\\p{L}\\p{M}])`, forms = [shut, 'closed'].flat();
  // "24 December, closed until 2 January" is a period too, "24.12. closed - 31.12. closed" is none
  const lead = whole.findIndex(p => p.type === 'year') < whole.findIndex(p => p.type === 'day'), long = later.filter(w => !/^(a|al|au)$/.test(w)).join('|'), span = `${gap}(?:${TO}|${X}${gap}(?:${long})(?!\\p{L})\\s*)${gap}${the}${gap}`, worded = re(`(?<!\\p{L})(?:${long})(?!\\p{L})`, 'u');
  // one "closed" with days on both sides, or "open" beside it: which of them it means is not said
  const opens = `(?<!\\p{L})(?:open|${safe(plain(t('isopen')))})`, vague = s => { const day = /[\ue000-\ue1ff]/g, l = s.replace(re(`${X}${gap}(?:${long})(?!\\p{L})`), ' ').split(X); return l.length > 1 && (l[0].search(day) >= 0 && l.at(-1).search(day) >= 0 || s.match(day)?.length > 1 && re(opens, 'u').test(s)); };
  const closed = re(any(forms.map(w => word(strict(w))))), every = re(any([t('every'), 'every day', 'every'].map(w => word(plain(w))))), tomorrow = re(word(plain(t('tomorrow'))));
  // Arabic says "every Friday" as "every day Friday", without the article: كل يوم جمعة وسبت
  const plainly = any([...week.keys()].filter(w => w.startsWith('ال')).map(w => safe(w.slice(2)))), each = plainly && re(`(?<!\\p{L})كل (?:يوم )?(?=(?:ال)?(?:${plainly})(?!\\p{L}))((?:[\\s,،]*(?:او |و)?\\s?(?:كل )?(?:يوم )?(?:ال)?(?:${plainly})(?!\\p{L}))+)`);
  // an hour is a number with the words this page has around one: 14 Uhr, 2 pm, à 14, الساعة 2
  const unit = any([3, 15].flatMap(h => writer(tongues[0], { hour: 'numeric' })(h * 36e5).filter(p => p.type !== 'hour').map(p => safe(plain(p.value)))).concat('h', '[ap]\\.?m')), hour = re(`${H}|\\d[:.h]\\d\\d|(?<!\\p{L})(?:${any([last('open'), last('opens', { d: '' }), last('later', { w: '' })].map(safe))})\\s?\\d\\d?(?!\\d)|\\d\\s?(?:${unit})(?!\\p{L})`, 'u'), idle = re(`(?<!\\p{L})(?:${any([unit, safe((tail || '').trim())])})(?!\\p{L})|[^\\p{L}]+`);
  const read = (raw, now = town.real()) => {
    const days = [], times = [], weekday = new Set(), led = new Set(), said = plain(strict(raw).replace(closed, X)).replace(each || /(?!)/, (x, l) => l.replace(re(`(?:ال)?(${plainly})(?!\\p{L})`), 'ال$1')); let odd = false; for (const [w, i] of week) if (w.length > 3 && re(`(?<!\\p{L})${safe(w)}(?!\\p{L})`, 'u').test(said)) weekday.add(i);
    const day = (y, m, d) => { const n = Date.UTC(y, m, d) / 864e5; return m < 12 && d > 0 && new Date(n * 864e5).getUTCDate() === d ? n : null; };
    // without a year it is the nearest one, and a weekday beside it has to agree
    const put = (y, m, d) => { if (y != null && y !== '') y = +y + (y < 100 ? 2000 : 0); else { const y0 = new Date(now * 6e4).getUTCFullYear(), n = [y0, y0 - 1, y0 + 1].map(y => day(y, m, d)).filter(n => n != null).sort((a, b) => Math.abs(a - now / DAY) - Math.abs(b - now / DAY)); if (!n.length) return null; if (weekday.size && !weekday.has(dow(n[0]))) odd = true; y = new Date(n[0] * 864e5).getUTCFullYear(); } const n = day(y, m, d); return n == null ? null : (days.push(n), String.fromCharCode(A + days.length - 1)); };
    let s = said.replace(hours, (x, a, b) => { times.push(hh(a), hh(b)); return H; })
      .replace(/(?<!\d)(\d{4})([-/.]|\. )(\d\d?)\2(\d\d?)(?!\d)/g, (x, y, _, m, d) => put(y, m - 1, +d) || x)
      .replace(/(?<!\d)(\d\d?)(?:\s?([/.])\s?(\d\d?)(?:\s?\2\s?(\d{4}|\d\d)(?!\d)|(?!\d))|-(\d\d?)-(\d{4}|\d\d)(?!\d))\.?/g, (x, a, sep, b, y, c, z) => { b ??= c; const us = first && sep === '/', dm = () => put(y ?? z, b - 1, +a), md = () => put(y ?? z, a - 1, +b); return (us ? md() || dm() : dm() || ((sep === '/' || y || z) && md())) || x; })
      .replace(re(`${Y}(?<!\\d)(\\d\\d?)(?:\\.|st|nd|rd|th|er|º|°)?\\s?(?:de |of |ב)?${behind('day')}\\s?${M}\\.?(?:[,،]?\\s?(?:de |del )?(\\d{4})${lead && year ? `(?!\\s?${year})` : ''})?`), (x, z, d, m, y) => put(z ?? y, months.get(m), +d) || x)
      .replace(re(`${Y}${M}\\.?\\s?(\\d\\d?)(?:st|nd|rd|th)?(?![\\d:])${/\p{L}/u.test(behind('day')) ? `(?:\\s?${behind('day').slice(3, -2)})?` : ''}(?:,?\\s?(\\d{4})${lead ? `(?!\\s?(?:${any([year])}${year ? '|' : ''}${M}))` : ''})?`), (x, z, m, d, y) => { const c = put(z ?? y, months.get(m), +d); if (c && !y) led.add(c); return c || x; })
      .replace(re(`${W}\\.?`), (x, w) => String.fromCharCode(B + week.get(w))).replace(every, E);
    // "24 to 26 December", "24, 25 and 26 December": the first numbers belong to the same month
    // and so do the last ones where the month stands first: "December 25 and 26", "December 24, 25 and 26"
    for (let was; was !== s;) s = (was = s).replace(re(`(${on})(${to(later)}|\\s*(?:,\\s*)?(?:(?:${and})|&)\\s*|\\s*,\\s*(?=\\d\\d?(?:st|nd|rd|th)?\\s*(?:,|&|${and})\\s*(?:and\\s*)?\\d))(\\d\\d?)(?:st|nd|rd|th)?(?![\\d:]|[.,]\\d|\\s?(?:${unit})(?!\\p{L}))`), (x, c, j, d) => { const e = new Date(days[at(c) - A] * 864e5), n = led.has(c) && +d > e.getUTCDate() && !(/[-–—]\s$/.test(j)) ? day(e.getUTCFullYear(), e.getUTCMonth(), +d) : null; if (n == null) return x; days.push(n); const o = String.fromCharCode(A + days.length - 1); led.add(o); return c + j + o; });
    // a weekday may stand between: "Friday 25 and Saturday 26 December"
    for (let was; was !== s;) s = (was = s).replace(re(`(?<!\\d)(\\d\\d?)(?:\\.|st|nd|rd|th)?((?:${TO}|\\s*(?:[,،&+]|${and})\\s*)${the}(?:[\\ue100-\\ue106]\\.?,?\\s*${the})?)(${on})`), (x, d, j, c) => { const e = new Date(days[at(c) - A] * 864e5), n = day(e.getUTCFullYear(), e.getUTCMonth(), +d); return n == null ? x : (days.push(n), String.fromCharCode(A + days.length - 1) + j + c); });
    s.replace(re(`(${on})${span}(${on})`), (x, a, b) => { let [p, q] = [days[at(a) - A], days[at(b) - A]]; if (q < p) q += 365; for (let n = p + 1; n < q && n < p + 400; n++) days.push(n); });
    const wk = [...s].filter(c => at(c) >= B && at(c) < B + 7).map(c => at(c) - B); s.replace(re(`([\\ue100-\\ue106])${TO}${the}([\\ue100-\\ue106])`), (x, a, b) => { for (let i = (at(a) - B + 1) % 7; i !== at(b) - B; i = (i + 1) % 7) wk.push(i); });
    // alone behind the date a word is taken more loosely than in a sentence: ferme, shut, zu
    const all = s.includes(E), rest = s.split(/[\ue000-\ue2ff]/).pop().replace(idle, ' ').trim(), off = s.includes(X) || ['shut', 'zu', ...forms.map(w => plain(w))].includes(rest), ok = Boolean(days.length || wk.length || all);
    return { days, week: days.length ? [] : wk, every: !days.length && !wk.length && all, hours: times.length ? times : off ? [] : null, ok, sure: !odd && !/\d/.test(s) && !(off && times.length), text: s,
      // or a "to" stands between two dates among words that are not understood
      // or one "closed" stands among several days, and it is not said which of them it means
      stray: ok && (vague(s) || [...s.matchAll(re(`${on}([^\\ue000-\\ue0ff]*)(?=${on})`))].some(([, x]) => worded.test(x) && !re(`^${span}$`, 'u').test(x)) || !off && /\p{L}{2}/u.test(rest) || all && wk.length > 0 && said.includes(plain(t('every'))) || [...week.keys()].some(w => w.length > 3 && s.includes(w)) || Boolean(plainly) && re(`(?<!\\p{L})و?(?:${plainly})(?!\\p{L})`, 'u').test(s)) };
  };
  // Does this note close its own day? "Closed until Tuesday" does, "closed tomorrow" does not. null: it names an hour, "closed from 2 pm", and hours belong behind the date
  // "closed from 24 December": also the days after it, until the note names another one
  const since = (r, days) => { const m = days.length && re(`${X}\\s*(?:from|since|as of|starting|ab(?: dem)?|seit(?: dem)?|desde|dal|des|a partir d\\S*|من|ابتداء من|vanaf|od|fran|fra)\\s*${the}(?:[\\ue100-\\ue106]\\.?,?\\s*)?${the}(${on})`, 'u').exec(r.text), p = m && r.days[at(m[1]) - A]; return Boolean(m) && days.every(d => d > p && !r.days.some(q => q > p && q <= d)); };
  const shuts = (note, { days, week }) => {
    const r = read(note), own = days.map(dow).concat(week), art = '(?:(?:on|the|le|les|el|los|am|den|يوم) )', end = '[.!?؟;,،:]', O = '\ue203', n = c => at(c) < B ? r.days[at(c) - A] : at(c) - B;
    const mine = (a, b = a) => { let [p, q] = [n(a), n(b)]; if (at(a) >= B) return own.some(i => (i - p + 7) % 7 <= (q - p + 7) % 7); if (q < p) q += 365; return days.some(d => d >= p && d <= q); };
    // O is this day, alone or in a period, | is another one. A weekday beside a date says nothing new
    const s = r.text.replace(days.length ? re(`[\\ue100-\\ue106]\\)?[,،.]?\\s?${the}(?=${on})|(?<=${on}[\\s,،(]*)[\\ue100-\\ue106]\\.?`, 'gu') : re(`(?<=[\\ue100-\\ue106]\\)?[,،.]?\\s?${the})${on}|${on}[\\s,،(]*(?=[\\ue100-\\ue106])`, 'gu'), '').replace(tomorrow, '~').replace(re(`([\\ue000-\\ue0ff])${gap}${TO}${gap}${the}${gap}([\\ue000-\\ue0ff])|([\\ue100-\\ue106])${TO}${the}([\\ue100-\\ue106])`), (x, a, b, c, d) => mine(a || c, b || d) ? O : '|').replace(/[\ue000-\ue106]/g, c => mine(c) ? O : '|'), parts = s.split(X);
    // which day each "closed" speaks of: "closed on | and |", "on | we are closed"
    const row = `(?:(?:${art}|(?:from|also|again|vom|du|del|من) )*[|~${O}]\\s*(?:\\([^()]*\\)\\s*)?(?:(?:[,،;&+/]|(?:${and})|as well as|sowie|ainsi que|también|وكذلك)\\s*)*)+`, list = re(`^\\s*(?:(?:${art}|(?:from|again|also|vom|von|ab|du|del|desde|da|dal|de|op|il|no dia|od|fran|fra|vanaf|со?|من) )*[|~${O}])(?![-'’]?\\p{L})`, 'u'), before = re(`(?:^|${end})\\s*(?:(?:${and})\\s*)?(?=${art}+[|${O}]|~)(${row}(?:(?!${end}).)*)$`, 'u');
    const opened = re(`[.!?؟](?!\\S)|${opens}`, 'u'), k = parts.slice(1).findIndex((b, i) => { const l = list.exec(b), m = before.exec(parts[i]), c = b.split(opened)[0]; return l || !m && i && c.includes('|') ? c.includes(O) : !m || m[1].includes(O); });
    // only what the sentences with "closed" name counts: "The surgery is closed. Dr Hart covers for us on 28 December"
    const told = r.text.split(/[.!?؟](?!\S)/).filter(x => x.includes(X)).join('. '), signs = x => [...x].filter(c => at(c) >= A && at(c) < B + 7), whole = signs(told).length === signs(r.text).length, spoken = signs(told).filter(c => at(c) < B).map(n), names = signs(told).filter(c => at(c) >= B).map(n);
    if (!whole) told.replace(re(`(${on})${span}(${on})`), (x, a, b) => { for (let d = n(a) + 1; d < n(b) && d < n(a) + 400; d++) spoken.push(d); });
    // a number or a name beside the date that is not understood, "25 December and Boxing Day": then nothing is limited to the days that are
    const day = '[\\ue000-\\ue1ff~]', short = told.replace(tomorrow, '~'), named = !re(opens, 'u').test(short) && re(`${on}\\s*(?:${and})\\s+(?=\\p{L})(?:(?!${day})[^.;${X}])*(?:[.;${X}]|$)|(?:^|[.;${X}])(?:(?!${day})[^.;])*\\p{L}{3,}\\s+(?:${and}|as well as|sowie|ainsi que|asi como|nonche)\\s+${the}${on}`, 'u').test(short), partly = named || /(?<![\d:.])\d\d?(?![\d:.h])/.test(short.replace(re(`\\d*(?:${hour.source})`), ''));
    if (k < 0) return since(r, days) || (!(named && days.length || !days.length && r.days.some(d => own.includes(dow(d)))) ? false : null); const [a, b] = parts.slice(k);
    // "closed on Wednesday" on the card for Monday to Friday
    // but "closed until 6 January" and "from 28 December" name only an end of the card's own days and mean all of them. "Closed on 1 January" does not
    const single = re(`(?:${X}|^|${end})\\s*${art}+${O}`, 'u').test(s), some = (all, named, run) => all.length > 1 && named.some(d => all.includes(d)) && !all.every(d => named.includes(d)) && !(run(all.at(-1) - all[0]) === all.length - 1 && !single && [all[0], all.at(-1)].filter(d => named.includes(d)).length === Math.min(2, new Set(named.filter(d => all.includes(d))).size));
    if (!partly && (r.days.length ? some([...days].sort((a, b) => a - b), whole ? r.days : spoken, n => n) : some(week, whole ? r.week : names, n => (n + 7) % 7))) return null;
    return !hour.test(k ? a.split(/[|~\ue203]|[.!?؟,،;](?!\S)/).pop() : a) && !hour.test(b.split(/[|~]|[.!?؟](?!\S)/)[0]) || null;
  };
  // a day as the owner reads it. What this file could not read back is written 2026-12-24
  const write = n => { const s = fmt(n * DAY, { day: 'numeric', month: 'long', year: 'numeric' }), r = read(s); return r.sure && !r.stray && r.days.join() === String(n) ? s : iso(n); };
  // the line that begins a part: "Midday", "Midday: crab soup", "Midday 10:00-15:00: crab soup". alone: nothing stands above it, so a new name with hours may be a part too
  const title = re(`^([^:]*?)[\\s,(]*(?:(\\d\\d?:\\d\\d)${J}(\\d\\d?:\\d\\d)\\)?)?\\s*(?::.*)?$`, 'u');
  const part = (s, parts, alone) => { const [, name, from, to] = title.exec(plain(s)) || [], old = name && parts.find(p => name === plain(p.name))?.name, p = old || (name && from && alone && strict(s).search(closed) < 0 && !/\s[-–—|]/.test(name) && s.replace(/[\s,(]*[\d٠-٩۰-۹]{1,2}:.*/, '')); return p ? { name: p, extra: !old, at: from && [hh(from), hh(to)], what: /:(?![\d٠-٩۰-۹]{2})\s*(.*)$/.exec(s)?.[1] } : null; };
  // the owner's text: "Day: ..." begins a list, the name of a part begins its lines, a line is name - price - how it stands.
  // "Midday 10:00-15:00" gives the part other hours, and what cannot be read is kept in odd
  const event = re(`^(\\d\\d?:\\d\\d)(?:${J}(\\d\\d?:\\d\\d))?\\s*(?:uhr|h)?$`, 'u'), full = c => c && Object.keys(c.list).length > 0;
  const cardsOf = (text, parts) => { const cards = [], odd = []; let card, rows, fresh = true;
    for (const raw of text.split('\n')) { const s = raw.trim().replace(/^[-–—•*]\s+/, '').replace(/：/g, ':'); if (!s) { fresh = true; continue; }
      const [, key, tail] = /^([^:]*):(.*)$/.exec(s) || [], day = key != null && same(key, t('day')) && read(tail);
      // in Arabic the word before the colon is also "today": right under a day such a line is a note
      if (!card || day && (day.ok || fresh || rows || !same(t('day'), t('today')))) { cards.push(card = { note: '', list: {}, what: {}, at: {}, extra: [], ...(day && day.ok && day.sure ? day : { days: [], week: [], ok: false }) }); if (!card.ok || card.stray) odd.push(s); rows = null; fresh = false; if (day) continue; }
      const p = part(s, parts, fresh); fresh = false;
      if (p?.extra) card.extra.push({ ...p, rows: rows = [] }); else if (p) { rows = card.list[p.name] ??= []; if (p.what) card.what[p.name] = p.what; if (p.at) card.at[p.name] = p.at; }
      else if (rows) { const r = s.replace(/([\d٠-٩۰-۹]:[\d٠-٩۰-۹]{2})\s+[-–—]\s+(?=[\d٠-٩۰-۹]{1,2}:)/, '$1-').split(/\s+[-–—|]\s+|\t+/); if (r.length === 2 && (event.test(plain(r[1])) || same(r[1], t('out')))) r.splice(1, 0, ''); rows.push([r[0], r[1], r.slice(2).join(' - ')]); } else card.note += ' ' + s; }
    for (const c of cards) { settle(c, parts); if (c.hours || full(c) || !c.days.length && !c.week.length) continue; const off = shuts(c.note, c); if (off) c.hours = []; else if (off == null) odd.push(c.note.trim()); }      // a day without a list whose note says "closed" is a closed day
    return { cards, odd }; };
  // New names with hours are the parts of a day that is written in nothing else, as "Women 09:00-12:00" and "Men 14:30-23:30". Beside the usual parts, or as its only
  // line, "Carol singing 12:00-12:30" takes place in one of them: it goes into that part's list, or into the note
  const settle = (c, parts) => { const usual = Object.keys(c.list), names = [...usual, ...c.extra.map(p => p.name)], own = usual.every(n => c.at[n]) && new Set(names).size === names.length && (names.length > 1 || c.extra[0]?.rows.length);
    for (const { name, at, what, rows } of c.extra) { if (own) { c.list[name] = rows; c.at[name] = at; if (what) c.what[name] = what; continue; }
      const x = min(at[0]), p = usual.length && parts.find(p => { const [f, g] = (c.at[p.name] || [p.from, p.to]).map(min), end = g > f ? g : g + DAY; return x >= f && x < end || x + DAY < end; }), all = [[what ? `${name}: ${what}` : name, '', at.join('-')], ...rows];
      if (p) (c.list[p.name] ??= []).push(...all); else c.note += all.map(r => ` ${r.filter(Boolean).join(' ')}.`).join(''); } };
  return { plain, same, full, read, shuts, write, part, event, cardsOf };
};
// Which card holds on a day, and which parts that day has: the page draws it, and way.mjs asks it before there is a page. cards() gives them as cardsOf() read them
Way.book = ({ DAY, keys, min, rule, spans, cut }, parts, cards) => {
  // whose list is it? The date's own, the shortest period first; its weekday's; the one for every day; otherwise the last old one, and the page says so
  const on = d => cards().filter(c => c.days.includes(d)).sort((a, b) => a.days.length - b.days.length)[0], weekly = d => cards().find(c => c.week.includes((d + 4) % 7)), every = () => cards().find(c => c.every);
  // two cards for one day, of which only the first is shown: [one, other, the day], as a date, a weekday from 0 to 6, or -1 for every day. A shorter period inside a longer one is its exception
  const its = c => c.every ? [-1] : c.week.length ? c.week : c.days, twice = () => cards().flatMap((b, i, all) => all.slice(0, i).map(a => [a, b, a.days.length === b.days.length ? its(b).find(d => its(a).includes(d)) : null]).filter(x => x[2] != null));
  // the parts of a day: the usual ones, or, when its list gives them hours, only those in the list, in the order of the clock (what begins before six below a later one is after midnight). Such hours win over the usual ones beside them
  const shape = c => { const p = Object.keys(c.list).map(name => { const u = parts.find(q => q.name === name), at = c.at[name]; return { name, what: u?.what, from: at?.[0] || u.from, to: at?.[1] || u.to, own: Boolean(at) }; }).map((q, i, all) => [min(q.from) + (min(q.from) < 360 && all.slice(0, i).some(r => min(r.from) > min(q.from)) ? DAY : 0), q]).sort((a, b) => a[0] - b[0]).map(x => x[1]), end = q => min(q.to) + (min(q.to) <= min(q.from) ? DAY : 0);
    for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i]; if (min(b.from) >= min(a.from) && min(b.from) < end(a)) { if (a.own && !b.own) b.from = a.to; else a.to = b.from; } } return p.filter(q => q.from !== q.to); };
  // the hours he wrote win: those of a date over everything, those of a weekday over the usual week, but not over a holiday in the data
  const timed = c => c && Object.keys(c.at).length > 0, said = c => c && (c.hours || timed(c)), plan = d => { const o = on(d); return said(o) ? o : keys.includes(rule(d).key) && [weekly(d), every()].find(said) || null; };
  const own = d => { const c = plan(d); return c && (c.hours || shape(c).flatMap(p => [p.from, p.to])); };
  const pieces = d => { const c = plan(d); return cut(d, spans(d), timed(c) ? shape(c) : parts); };
  return { on, weekly, every, plan, own, pieces, twice };
};
