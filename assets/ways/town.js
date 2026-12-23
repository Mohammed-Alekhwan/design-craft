// The town's own clock and how its opening hours are said, for the ways that live by them (today, screen).
// All times are minutes, counted in the town's time.
Way.town = (() => {
  const { info } = Way, DAY = 1440, keys = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], min = s => { const [h, m] = s.split(':'); return h * 60 + +m; }, cap = s => s.replace(/^\p{Ll}/u, c => c.toUpperCase());
  const fmt = (n, o) => new Intl.DateTimeFormat(info.locale, { timeZone: 'UTC', ...o }).format(n * 6e4), real = () => Math.floor(Date.parse(new Date().toLocaleString('sv', { timeZone: info.zone }).replace(' ', 'T') + 'Z') / 6e4);
  const clock = n => { const f = o => fmt(n, { hour: 'numeric', ...(/^(en|ar)/.test(info.locale) && { hour12: true }), ...o }), two = { minute: '2-digit' }, s = f(n % 60 && two); return (/^\d+$/.test(s) ? f(two) : s).replace(/^0(?=\d)/, '').replace(/[AP]M$/, x => x.toLowerCase()).replace(/\s/g, '\u00a0'); };
  // a day has one span of opening hours or two, and the last may run past midnight
  const spans = d => { const h = info.hours?.[keys[(d + 4) % 7]] || [], out = []; let end = 0; for (let i = 0; i < h.length; i += 2) { let a = d * DAY + min(h[i]), b = d * DAY + min(h[i + 1]); if (a < end) a += DAY; if (b <= a) b += DAY; out.push([a, end = b]); } return out; };
  return { DAY, keys, min, cap, fmt, real, clock, spans };
})();
