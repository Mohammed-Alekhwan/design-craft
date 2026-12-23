// screen: asks the town's clock whether it is open, unfolds the week, and sets the lines like a printed bill: each as large as its
// place allows. Everything else is plain links.
Way.define('screen', (root, data) => {
  const { $, $$, t, info, clamp } = Way, DAY = 1440, keys = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], wide = matchMedia('(min-width: 900px)'), week = $('.week', root), name = $('.name', root), big = $('.big', root);
  const min = s => { const [h, m] = s.split(':'); return h * 60 + +m; }, fmt = (n, o) => new Intl.DateTimeFormat(info.locale, { timeZone: 'UTC', ...o }).format(n * 6e4), rel = (n, unit) => new Intl.RelativeTimeFormat(info.locale, { numeric: unit === 'day' ? 'auto' : 'always' }).format(n, unit), cap = s => s.replace(/^\p{Ll}/u, c => c.toUpperCase());
  const clock = n => { const f = o => fmt(n, { hour: 'numeric', ...(/^(en|ar)/.test(info.locale) && { hour12: true }), ...o }), two = { minute: '2-digit' }, s = f(n % 60 && two); return (/^\d+$/.test(s) ? f(two) : s).replace(/^0(?=\d)/, '').replace(/[AP]M$/, x => x.toLowerCase()).replace(/\s/g, '\u00a0'); };
  // all times are minutes, counted in the town's time; a day has one span of opening hours or two
  const town = (d = new Date()) => Math.floor(Date.parse(d.toLocaleString('sv', { timeZone: info.zone }).replace(' ', 'T') + 'Z') / 6e4);
  const spans = d => { const h = info.hours?.[keys[(d + 4) % 7]] || [], out = []; let end = 0; for (let i = 0; i < h.length; i += 2) { let a = d * DAY + min(h[i]), b = d * DAY + min(h[i + 1]); if (a < end) a += DAY; if (b <= a) b += DAY; out.push([a, end = b]); } return out; };
  let now = 0, set = null, said = '';

  // the line with the hours becomes a button that unfolds the week
  let hours = $('[data-do=hours]', root); if (hours && week) { const b = document.createElement('button'); b.type = 'button'; b.className = hours.className; b.dataset.do = 'hours'; b.innerHTML = hours.innerHTML; b.setAttribute('aria-controls', 'week'); hours.replaceWith(b); hours = b; b.onclick = () => { root.classList.remove('still'); unfold(!week.classList.contains('out')); }; }
  const unfold = on => { if (!week) return; week.classList.toggle('out', on); hours.setAttribute('aria-expanded', on); $('u', hours).textContent = t(on ? 'hide' : 'hours'); fit(); };
  // most computers cannot call: there the number is copied as well
  for (const a of $$('[data-do=call]', root)) a.addEventListener('click', () => { if (matchMedia('(pointer: fine)').matches) navigator.clipboard?.writeText($('b', a).textContent).then(() => { $('u', a).textContent = t('number'); Way.say(t('number')); setTimeout(() => { $('u', a).textContent = t('call'); }, 2500); }, () => {}); });

  function state() {
    if (data.date) { const [a, b] = data.date.map(s => Date.parse(s + 'Z') / 6e4), days = Math.floor(a / DAY) - Math.floor(now / DAY), over = now >= b; return { shut: over, text: over ? t('over') : now >= a ? t('onnow', { t: clock(b) }) : cap(rel(days, 'day')) }; }
    const d = Math.floor(now / DAY); for (let i = -1; i < 8; i++) for (const [a, b] of spans(d + i)) {
      if (now >= a && now < b) return { text: b - now <= 45 ? t('soon', { in: rel(b - now, 'minute') }) : t('open', { t: clock(b) }) };
      if (now < a) return { shut: true, text: a - now <= 45 ? t('opening', { in: rel(a - now, 'minute') }) : t('opens', { d: i > 1 ? fmt(a, { weekday: 'long' }) : t(i > 0 ? 'tomorrow' : 'today'), t: clock(a) }) }; }
    return null;
  }
  function draw() {
    const s = state(); if (!s) return; root.classList.toggle('shut', Boolean(s.shut));
    if (data.date) { const a = $('[data-do=date] span', root); if (a) { let b = $('strong', a); if (!b) a.prepend(b = document.createElement('strong'), ' '); b.textContent = s.text.replace(/\.?$/, '.'); $('u', a).hidden = s.shut; } } else if (hours) $('b', hours).textContent = s.text;
    for (const r of $$('[data-day]', root)) r.classList.toggle('today', +r.dataset.day === (Math.floor(now / DAY) + 4) % 7);
    if (said && said !== s.text) Way.say(s.text); said = s.text; fit();
  }
  // ---- the setting, again whenever the window or the visitor's letters change: rows run from edge to edge, the first line fills its place, nothing gets smaller than can be read
  const size = (el, px) => { el.style.fontSize = px / 16 + 'rem'; }, wideAs = el => { el.style.whiteSpace = 'nowrap'; el.style.width = 'max-content'; const w = el.offsetWidth; el.style.width = el.style.whiteSpace = ''; return w; }, W = el => { el.style.fontSize = '100px'; return wideAs(el) / 100; };
  function fit() {
    const g = parseFloat(getComputedStyle(name).paddingInlineStart), all = root.clientWidth - 2 * g, tall = innerHeight, line = (el, room, max, least = 26) => { const px = clamp(room * .995 / W(el), least, max); size(el, px); return px; };
    const row = (els, gaps, px, least, k = [1]) => { const w = els.map((el, i) => W(el) * (k[i] || 1)), low = els.map(el => el.matches('.line b') && el.nextElementSibling ? wideAs(el.nextElementSibling) : 0); while (px > least && w.reduce((s, x, i) => s + Math.max(x * px, low[i]), 0) > (all - gaps) * .995) px *= .985; els.forEach((el, i) => size(el, px * (k[i] || 1))); };
    const [brand, title] = name.children, b = $(':scope>.line:not(.big) b', root), r = $$('.rest .line b', root);
    if (wide.matches) { row([brand, title], 48, Math.min(tall * .064, 60), 22, [1.6]); if (b) line(b, all * .74, Math.min(tall * .1, 110)); if (r.length) row(r, (r.length - 1) * (2 * g + 2) + 2, Math.min(tall * .085, 84), 22); }
    else { line(brand, all, 68, 30); line(title, all, 40, 21); const px = b ? line(b, all, 52, 30) : 40; r.forEach(el => line(el, all, Math.min(px, 40), 22)); }
    const f = $('b', big), note = $('span', big); size(f, 10); const h = big.clientHeight - (note?.offsetHeight || 0); for (let px = h; px > 34; px *= .97) { size(f, px); if (f.scrollWidth <= f.clientWidth && f.offsetHeight <= h) break; }
  }
  const tick = () => { if (set == null) { const n = info.zone ? town() : 0; if (n !== now) { now = n; draw(); } } };
  // fixed hours for the previews: 0 open, 1 closes soon, 2 closed, 3 the week unfolded. With a date: 24 days before, the day before, during, after
  const pose = k => { set = k; if (data.date) { const [a, b] = data.date.map(s => Date.parse(s + 'Z') / 6e4); now = [a - 24 * DAY, a - DAY, a + 40, b + 60][k]; return; } let d = 20815; while (info.hours && spans(d).length === 0 && d < 20822) d++; const s = spans(d); if (!s.length) return; const [a, b] = s[0], z = s.at(-1); now = Math.round([a + (b - a) * .4, z[1] - 25, s[1] ? (b + s[1][0]) / 2 : b + 90, a + (b - a) * .4][k]); };
  root.classList.add('still'); if (Way.rest) pose(0); else if (info.zone) now = town(); if (hours) unfold(false); draw(); fit(); document.fonts?.ready.then(fit); addEventListener('resize', fit); new ResizeObserver(fit).observe($('.text', root));
  if (!Way.rest) { setInterval(tick, 15e3); document.addEventListener('visibilitychange', tick); } setTimeout(() => root.classList.remove('still'), 60);
  return { show(k, smooth) { root.classList.toggle('still', !smooth); pose(k); draw(); unfold(k === 3 && !data.date); } };
});
