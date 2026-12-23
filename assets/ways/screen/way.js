// screen: asks the town's clock whether it is open, unfolds the week, and sets the lines like a printed bill: each as large as its
// place allows. Everything else is plain links.
Way.define('screen', (root, data) => {
  const { $, $$, t, info, clamp } = Way, town = Way.town(), { DAY, keys, cap, fmt, real, clock, spans, left, next, rule } = town, wide = matchMedia('(min-width: 900px)'), week = $('.week', root), name = $('.name', root);
  let big = $('.big', root);
  const rel = (n, unit) => new Intl.RelativeTimeFormat(info.locale, { numeric: unit === 'day' ? 'auto' : 'always' }).format(n, unit);
  let now = 0, set = null, said = '', link; const was = new Map(), put = (el, text) => { if (!was.has(el)) was.set(el, el.innerHTML); if (text) el.textContent = text; else el.innerHTML = was.get(el); };

  // the line with the hours becomes a button that unfolds the week
  let hours = $('[data-do=hours]', root); if (hours && week) { const b = document.createElement('button'); b.type = 'button'; b.className = hours.className; b.dataset.do = 'hours'; b.innerHTML = hours.innerHTML; b.setAttribute('aria-controls', 'week'); hours.replaceWith(b); hours = b; big = $('.big', root); b.onclick = () => { root.classList.remove('still'); unfold(!week.classList.contains('out')); }; }
  const unfold = on => { if (!week) return; week.classList.toggle('out', on); hours.setAttribute('aria-expanded', on); $('u', hours).textContent = t(on ? 'hide' : 'hours'); fit(); };
  // most computers cannot call: there the number is copied as well
  for (const a of $$('[data-do=call]', root)) a.addEventListener('click', () => { if (matchMedia('(pointer: fine)').matches) navigator.clipboard?.writeText($('b', a).textContent).then(() => { $('u', a).textContent = t('number'); Way.say(t('number')); setTimeout(() => { $('u', a).textContent = t('call'); }, 2500); }, () => {}); });

  function state() {
    if (data.date) { const [a, b] = data.date.map(s => Date.parse(s + 'Z') / 6e4), days = Math.floor(a / DAY) - Math.floor(now / DAY), over = now >= b; return { shut: over, over, text: over ? t('over') : now >= a ? t('onnow', { t: clock(b) }) : cap(rel(days, 'day')) }; }
    const s = next(now), near = s && left(s.open ? s.b : s.a, now); return s && { shut: !s.open, text: near <= 45 ? t(s.open ? 'soon' : 'opening', { in: rel(near, 'minute') }) : town.state(now).text };
  }
  function draw() {
    const s = state(); if (!s) return; root.classList.toggle('shut', Boolean(s.shut));
    // once it is over that is the first thing one reads, and nothing offers a seat or a date any more
    if (data.date) { const a = $('[data-do=date]', root); root.classList.toggle('over', s.over); put($('b', big), s.over && s.text); if (a) { const p = $('span', a); link ??= a.getAttribute('href'); put(p, s.over && fmt(Date.parse(data.date[0] + 'Z') / 6e4, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })); if (s.over) a.removeAttribute('href'); else { a.setAttribute('href', link); p.prepend(Object.assign(document.createElement('strong'), { textContent: s.text.replace(/\.?$/, '.') }), ' '); } } } else if (hours) $('b', hours).textContent = s.text;
    // the week, from the same hours as the big words: every weekday as it comes next, with its date where that day is an exception
    const d = Math.floor(now / DAY); for (const r of $$('[data-day]', root)) { const x = d + (r.dataset.day - (d + 4) % 7 + 7) % 7, { key, h } = rule(x), [name, times] = r.children; r.classList.toggle('today', x === d); name.textContent = fmt(x * DAY, { weekday: 'long', ...(!keys.includes(key) && !key.includes(' ') && { day: 'numeric', month: 'long' }) }); times.textContent = town.said(h); }
    if (said && said !== s.text) Way.say(s.text); said = s.text; fit();
  }
  // ---- the setting, again whenever the window or the visitor's letters change: rows run from edge to edge, the first line fills its place, nothing gets smaller than can be read
  const size = (el, px) => { el.style.fontSize = Way.rem(px); }, wideAs = el => { el.style.whiteSpace = 'nowrap'; el.style.width = 'max-content'; const w = el.offsetWidth; el.style.width = el.style.whiteSpace = ''; return w; }, W = el => { el.style.fontSize = '100px'; return wideAs(el) / 100; };
  function fit() {
    const g = parseFloat(getComputedStyle(name).paddingInlineStart), all = root.clientWidth - 2 * g, tall = innerHeight, line = (el, room, max, least = 26) => { const px = clamp(room * .995 / W(el), least, max); size(el, px); return px; };
    const row = (els, gaps, px, least, k = [1]) => { const w = els.map((el, i) => W(el) * (k[i] || 1)), low = els.map(el => el.matches('.line b') && el.nextElementSibling ? wideAs(el.nextElementSibling) : 0); while (px > least && w.reduce((s, x, i) => s + Math.max(x * px, low[i]), 0) > (all - gaps) * .995) px *= .985; els.forEach((el, i) => size(el, px * (k[i] || 1))); };
    const [brand, title] = name.children, b = $(':scope>.line:not(.big) b', root), r = $$('.rest .line b', root);
    if (wide.matches) { row([brand, title], 48, Math.min(tall * .064, 60), 22, [1.6]); if (b) line(b, all * .74, Math.min(tall * .1, 110)); if (r.length) row(r, (r.length - 1) * (2 * g + 2) + 2, Math.min(tall * .085, 84), 22); }
    else { line(brand, all, 68, 30); line(title, all, 40, 21); const px = b ? line(b, all, 52, 30) : 40; r.forEach(el => line(el, all, Math.min(px, 40), 22)); }
    const f = $('b', big), note = $('span', big), fits = (from, high, least = 34) => { for (let px = from; px >= least; px *= .97) { size(f, px); if (f.scrollWidth <= f.clientWidth && f.offsetHeight <= high) return true; } };
    // a long note or large letters: the line keeps its size and its place grows
    big.style.contain = ''; size(f, 10); const h = big.clientHeight - (note?.offsetHeight || 0); if (!fits(h, h)) { big.style.contain = 'none'; fits(wide.matches ? 96 : 56, 1e4, 20); }
  }
  const tick = () => { if (set == null) { const n = info.zone ? real() : 0; if (n !== now) { now = n; draw(); } } };
  // fixed hours for the previews: 0 open, 1 closes soon, 2 closed, 3 the week unfolded. With a date: 24 days before, the day before, during, after
  const pose = k => { set = k; if (data.date) { const [a, b] = data.date.map(s => Date.parse(s + 'Z') / 6e4); now = [a - 24 * DAY, a - DAY, a + 40, b + 60][k]; return; } const o = next(20815 * DAY); if (!o) return; const s = spans(Math.floor(o.a / DAY)); const [a, b] = s[0], z = s.at(-1); now = Math.round([a + (b - a) * .4, z[1] - 25, s[1] ? (b + s[1][0]) / 2 : b + 90, a + (b - a) * .4][k]); };
  root.classList.add('still'); if (Way.rest) pose(0); else if (info.zone) now = real(); if (hours) unfold(false); draw(); fit(); Way.letters(fit); addEventListener('resize', fit); new ResizeObserver(fit).observe($('.text', root));
  if (!Way.rest) { setInterval(tick, 15e3); document.addEventListener('visibilitychange', tick); } setTimeout(() => root.classList.remove('still'), 60);
  return { show(k, smooth) { root.classList.toggle('still', !smooth); pose(k); draw(); unfold(k === 3 && !data.date); } };
});
