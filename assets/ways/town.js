// The town's clock and its opening hours, the one place that knows what is open. Times are minutes, counted in the town's time.
// hours.mjs runs the same file in Node for the words that stand in the HTML, so nothing here may need a page.
Way.town = (info = Way.info) => {
  const DAY = 1440, keys = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], hours = info.hours || {}, min = s => { const [h, m = 0] = s.split(':'); return h * 60 + +m; }, cap = s => s.replace(/^\p{Ll}/u, c => c.toUpperCase());
  // the words around a time. One o'clock is a single hour in Spanish: hasta la 1:00, but hasta las 2:00
  const t = (k, v) => /^1(?!\d)/.test(v?.t) ? Way.t(k, { ...v, t: '\ue000' + v.t }).replace(/(las )?\ue000/, (x, las) => las ? 'la ' : '') : Way.t(k, v);
  const fmt = (n, o) => new Intl.DateTimeFormat(info.locale, { timeZone: 'UTC', ...o }).format(n * 6e4), iso = d => new Date(d * 864e5).toISOString().slice(0, 10), real = (at = Date.now()) => Math.floor(Date.parse(new Date(at).toLocaleString('sv', { timeZone: info.zone }).replace(' ', 'T') + 'Z') / 6e4);
  // the moment, for everyone, when it is n in the town; and the true minutes between two such times, also in the night the clocks change
  const utc = n => { let x = n * 6e4; for (let i = 0; i < 2; i++) x += (n - real(x)) * 6e4; return x; }, left = (n, now) => Math.round((utc(n) - utc(now)) / 6e4);
  // how far the visitor's own clock is from the town's, and what the town's is called
  const apart = (at = Date.now()) => real(at) - Math.floor(at / 6e4) + new Date(at).getTimezoneOffset(), zone = () => new Intl.DateTimeFormat(info.locale, { timeZone: info.zone, timeZoneName: 'shortGeneric' }).formatToParts().find(p => p.type === 'timeZoneName').value;
  // as people say it: 7 am, 11:30, 16 Uhr
  const clock = n => { const f = o => fmt(n, { hour: 'numeric', ...(/^(en|ar)/.test(info.locale) && { hour12: true }), ...o }), two = { minute: '2-digit' }, s = f(n % 60 && two); return (/^\d+$/.test(s) ? f(two) : s).replace(/^0(?=\d)/, '').replace(/[AP]M$/, x => x.toLowerCase()).replace(/\s/g, '\u00a0'); };
  // a key of hours is a weekday, a date (2026-12-25, or 12-25 for every year) or a period ("2027-02-08 to 2027-03-09"); the narrowest one wins
  const dates = k => k.match(/(?:\d{4}-)?\d\d-\d\d/g) || [], holds = (k, date) => { const [a, b = a] = dates(k); if (!a) return false; const x = a[4] === '-' ? date : date.slice(5); return a <= b ? x >= a && x <= b : a[4] !== '-' && (x >= a || x <= b); }, rank = k => { const [a, b = a] = dates(k), [x, y] = [a, b].map(d => Date.parse(d.length > 5 ? d : `2028-${d}`) / 864e5); return y - x + (y < x ? 366 : 0) + (a.length > 5 ? 0 : .5); };
  const rule = d => { const date = iso(d), w = keys[(d + 4) % 7]; for (const k of Object.keys(hours).filter(k => holds(k, date)).sort((a, b) => rank(a) - rank(b))) { const h = hours[k], week = h && !Array.isArray(h); if (!week || w in h) return { key: k, h: week ? h[w] : h }; } return { key: w, h: hours[w] }; };
  // a day has one span or two, and the last may run past midnight
  const lay = (d, h) => { const s = Array.isArray(h) ? h.flat() : [], out = []; let end = 0; for (let i = 0; i + 1 < s.length; i += 2) { let a = d * DAY + min(s[i]), b = d * DAY + min(s[i + 1]); if (a < end) a += DAY; if (b <= a) b += DAY; out.push([a, end = b]); } return out; }, spans = d => lay(d, info.own?.(d) ?? rule(d).h);      // own: a way in which the owner writes the hours of a day himself
  // spans cut into the parts of the day, in order, with the breaks between them (shut). What no part covers has no name
  const cut = (d, spans, parts) => { const out = [], add = p => p.to > p.from && out.push(p), o = d * DAY; let end = 0;
    for (let [a, b] of spans) { if (end) add({ from: end, to: a, shut: true }); end = b;
      for (const p of parts) { let f = o + min(p.from), g = o + min(p.to); if (g <= f) g += DAY; if (g <= a) f += DAY, g += DAY; f = Math.max(a, f); g = Math.min(b, g); if (g > f) { add({ from: a, to: f }); add({ ...p, from: f, to: g }); a = g; } } add({ from: a, to: b }); } return out; };
  const said = h => lay(0, h).map(([a, b]) => b - a === DAY ? t('always') : t('to', { a: clock(a), b: clock(b) })).join(t('and')) || t('closed');
  // the span that runs now, or the next one within a year. What goes on without a break is one span
  const next = now => { const d = Math.floor(now / DAY); let run = null; for (let i = -1; i < 370; i++) for (const [a, b] of spans(d + i)) if (run) { if (a > run.b) return run; run.b = Math.max(run.b, b); } else if (now < b) { run = { a, b, open: now >= a }; if (!run.open) return run; } return run; };
  // the name of a day as seen from now. Where the visitor has another date than the town, "today" would mean the wrong day
  const when = (d, now) => { const i = d - Math.floor(now / DAY), at = Date.now(), away = real(at) === now && Math.floor((now - apart(at)) / DAY) !== Math.floor(now / DAY); return i >= 0 && i < 2 && !away ? t(i ? 'tomorrow' : 'today') : (/^es/.test(info.locale) ? 'el ' : '') + fmt(d * DAY, { weekday: 'long', ...((i < 0 || i > 6) && { day: 'numeric', month: 'long' }) }); };
  const state = now => { const s = next(now); if (!s) return { open: false, text: '' }; const at = (n, day) => (day ? when(Math.floor(n / DAY), now) + ' ' : '') + clock(n); return s.open ? { ...s, text: s.b - now > 7 * DAY ? t('always') : t('open', { t: at(s.b, s.b - now >= DAY) }).replace(/las (?=el |mañana)/, '') } : { ...s, text: t('opens', { d: when(Math.floor(s.a / DAY), now), t: clock(s.a) }) }; };
  return { t, DAY, keys, min, cap, fmt, iso, real, utc, left, apart, zone, clock, holds, rule, lay, spans, cut, said, next, when, state };
};
// Is it open? { open, text: "Open until 6 pm" }, or null without hours. Other hours and another zone: for a second house
Way.clock = (hours = Way.info.hours, zone = Way.info.zone, now = new Date()) => { if (!hours) return null; const town = Way.town({ ...Way.info, hours, zone, own: hours === Way.info.hours ? Way.info.own : null }), { open, text } = town.state(town.real(+now)); return { open, text }; };
