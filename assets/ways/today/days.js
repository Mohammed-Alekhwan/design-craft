// What an owner writes behind "Day:" becomes days: 2026-12-24, 24.12., 24/12/2026, 24 December, "24 to 26 December", Friday, "Mon-Thu", every day,
// each with "closed" or "07:00-12:00, 14:00-18:00" behind it. ok: a day was found. sure: nothing was left that looks like a date or an hour.
Way.days = (town, locale) => {
  const { t } = Way, { DAY, keys, fmt } = town, tongues = [locale, ...(/^ar/.test(locale) ? ['ar-SY', 'ar-MA', 'ar-DZ', 'ar-EG'] : []), 'en'].map(l => l.replace(/-u-.*/, '') + '-u-ca-gregory-nu-latn');
  // the same letter however it is typed: capitals, accents, أ or ا, ٣ or 3
  const plain = s => s.replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[٠-٩۰-۹]/g, c => c.charCodeAt(0) & 15).replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim(), safe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const names = (n, at, forms) => { const map = new Map(); for (const l of tongues) for (const o of forms) for (let i = 0; i < n; i++) { const w = plain(new Intl.DateTimeFormat(l, { timeZone: 'UTC', ...o }).format(new Date(at(i)))).replace(/[\d.,]/g, '').trim(); if (w.length > 1 && !map.has(w)) map.set(w, i); } return [map, `(?<!\\p{L})(${[...map.keys()].sort((a, b) => b.length - a.length).map(safe).join('|')})(?!\\p{L})`]; };
  const [months, M] = names(12, i => Date.UTC(2024, i, 1), [{ month: 'long' }, { month: 'long', day: 'numeric' }, { month: 'short' }]), [week, W] = names(7, i => Date.UTC(2024, 0, 7 + i), [{ weekday: 'long' }, { weekday: 'short' }]);
  const J = `\\s*(?:[-–—]|\\.\\.|(?:to|bis|au|al?|الي|حتي|${safe(plain(t('to', { a: '|', b: '|' })).split('|')[1].trim())})(?!\\p{L}))\\s*`, re = (s, f = 'gu') => new RegExp(s, f), first = new Intl.DateTimeFormat(tongues[0], { month: 'numeric', day: 'numeric' }).formatToParts().find(p => /day|month/.test(p.type)).type === 'month';
  const T = '(\\d\\d?:\\d\\d|\\d\\d?\\.(?:00|15|30|45))', hours = re(`${T}${J}${T}(?!\\.?\\d)`), hh = s => s.replace('.', ':').padStart(5, '0'), A = 0xe000, B = 0xe100, on = `[\\ue000-\\ue0ff]`, at = c => c.charCodeAt(0);
  // the word itself, so that only "the bath is closed" counts and not a word that contains it
  const closed = s => [t('closed'), 'closed'].some(w => re(`(?<!\\p{L})${safe(plain(w))}(?!\\p{L})`, 'u').test(plain(s)));
  const read = (raw, now = town.real()) => {
    const days = [], times = [], weekday = new Set(), said = plain(raw); let odd = false; for (const [w, i] of week) if (w.length > 3 && re(`(?<!\\p{L})${safe(w)}(?!\\p{L})`, 'u').test(said)) weekday.add(i);
    const day = (y, m, d) => { const n = Date.UTC(y, m, d) / 864e5; return m < 12 && d > 0 && new Date(n * 864e5).getUTCDate() === d ? n : null; }, dow = n => (n + 4) % 7;
    // without a year it is the nearest one, and a weekday beside it has to agree
    const put = (y, m, d) => { if (y != null && y !== '') y = +y + (y < 100 ? 2000 : 0); else { const y0 = new Date(now * 6e4).getUTCFullYear(), n = [y0, y0 - 1, y0 + 1].map(y => day(y, m, d)).filter(n => n != null).sort((a, b) => Math.abs(a - now / DAY) - Math.abs(b - now / DAY)); if (!n.length) return null; if (weekday.size && !weekday.has(dow(n[0]))) odd = true; y = new Date(n[0] * 864e5).getUTCFullYear(); } const n = day(y, m, d); return n == null ? null : (days.push(n), String.fromCharCode(A + days.length - 1)); };
    let s = said.replace(hours, (x, a, b) => { times.push(hh(a), hh(b)); return ' '; })
      .replace(/(?<!\d)(\d{4})([-/.])(\d\d?)\2(\d\d?)(?!\d)/g, (x, y, _, m, d) => put(y, m - 1, +d) || x)
      .replace(/(?<!\d)(\d\d?)(?:\s?([/.])\s?(\d\d?)(?:\s?\2\s?(\d{4}|\d\d)(?!\d)|(?!\d))|-(\d\d?)-(\d{4}|\d\d)(?!\d))\.?/g, (x, a, sep, b, y, c, z) => { b ??= c; const us = first && sep === '/', dm = () => put(y ?? z, b - 1, +a), md = () => put(y ?? z, a - 1, +b); return (us ? md() || dm() : dm() || ((sep === '/' || y || z) && md())) || x; })
      .replace(re(`(?<!\\d)(\\d\\d?)(?:\\.|st|nd|rd|th|er|º|°)?\\s?(?:de |of |ב)?${M}\\.?,?\\s?(?:de |del )?(\\d{4})?`), (x, d, m, y) => put(y, months.get(m), +d) || x)
      .replace(re(`${M}\\.?\\s?(\\d\\d?)(?:st|nd|rd|th)?(?![\\d:])(?:,?\\s?(\\d{4}))?`), (x, m, d, y) => put(y, months.get(m), +d) || x)
      .replace(re(`${W}\\.?`), (x, w) => String.fromCharCode(B + week.get(w)))
      // "24 to 26 December": the first number belongs to the same month
      .replace(re(`(?<!\\d)(\\d\\d?)\\.?(${J})(${on})`), (x, d, j, c) => { const e = new Date(days[at(c) - A] * 864e5), n = day(e.getUTCFullYear(), e.getUTCMonth(), +d); return n == null ? x : (days.push(n), String.fromCharCode(A + days.length - 1) + j + c); });
    s.replace(re(`(${on})${J}(${on})`), (x, a, b) => { let [p, q] = [days[at(a) - A], days[at(b) - A]]; if (q < p) q += 365; for (let n = p + 1; n < q && n < p + 400; n++) days.push(n); });
    const wk = [...s].filter(c => at(c) >= B && at(c) < B + 7).map(c => at(c) - B); s.replace(re(`([\\ue100-\\ue106])${J}([\\ue100-\\ue106])`), (x, a, b) => { for (let i = (at(a) - B + 1) % 7; i !== at(b) - B; i = (i + 1) % 7) wk.push(i); });
    const every = [t('every'), 'every'].some(w => said.includes(plain(w))), shut = closed(said);
    return { days, week: days.length ? [] : wk, every: !days.length && !wk.length && every, hours: times.length ? times : shut ? [] : null, ok: Boolean(days.length || wk.length || every), sure: !odd && !/\d/.test(s) && !(shut && times.length) };
  };
  // the line that begins a part: "Midday", "Midday: crab soup", "Midday 10:00-15:00: crab soup". alone: nothing stands above it, so a new name with hours is a part too
  const title = re(`^([^:]*?)[\\s,(]*(?:(\\d\\d?:\\d\\d)${J}(\\d\\d?:\\d\\d)\\)?)?\\s*(?::.*)?$`, 'u');
  const part = (s, parts, alone) => { const [, name, from, to] = title.exec(plain(s)) || [], p = name && (parts.find(p => name === plain(p.name))?.name || (from && alone && !/\s[-–—|]/.test(name) && s.replace(/[\s,(]*[\d٠-٩]{1,2}:.*/, ''))); return p ? { name: p, at: from && [hh(from), hh(to)], what: /:(?![\d٠-٩]{2})\s*(.*)$/.exec(s)?.[1] } : null; };
  return { plain, read, closed, part, J };
};
