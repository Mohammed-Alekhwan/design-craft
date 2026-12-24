// screen: asks the town's clock whether it is open, unfolds the week, and sets the lines like a printed bill: each as large as its
// place allows. Everything else is plain links.
Way.define('screen', (root, data) => {
  const { $, $$, info, clamp } = Way, town = Way.town(), { t, DAY, keys, cap, fmt, real, clock, spans, left, next, rule } = town, week = $('.week', root), name = $('.name', root);
  let big = $('.big', root);
  const rel = (n, unit) => new Intl.RelativeTimeFormat(info.locale, { numeric: unit === 'day' ? 'auto' : 'always' }).format(n, unit);
  let now = 0, set = null, said = '', link; const was = new Map(), put = (el, text) => { if (!was.has(el)) was.set(el, el.innerHTML); if (text) el.textContent = text; else el.innerHTML = was.get(el); };

  // the line with the hours becomes a button that unfolds the week
  let hours = $('[data-do=hours]', root); if (hours && week) { const b = document.createElement('button'); b.type = 'button'; b.className = hours.className; b.dataset.do = 'hours'; b.innerHTML = hours.innerHTML; b.setAttribute('aria-controls', 'week'); hours.replaceWith(b); hours = b; big = $('.big', root); b.onclick = () => { root.classList.remove('still'); const on = !week.classList.contains('out'); unfold(on); if (on) week.scrollIntoView({ block: 'nearest', behavior: Way.calm ? 'auto' : 'smooth' }); }; }
  const unfold = on => { if (!week) return; week.classList.toggle('out', on); hours.setAttribute('aria-expanded', on); $('u', hours).textContent = t(on ? 'hide' : 'hours'); };
  // most computers cannot call: where nobody taps with a finger, the number is copied as well, and the small line says so for a moment without moving anything
  for (const a of $$('.btn[href^="tel:"]', root)) a.addEventListener('click', () => { if (!matchMedia('(pointer: coarse)').matches) { const to = a.getAttribute('href'), same = $$('[data-do=call]', root).map(l => l.getAttribute('href') === to && $('b', l).textContent).find(s => /\d{3}/.test(s)); Way.say(same || to.slice(4)); } });
  for (const a of $$('[data-do=call]', root)) a.addEventListener('click', () => { const s = $('span', a); if (!s || s.style.height || matchMedia('(pointer: coarse)').matches) return; navigator.clipboard?.writeText($('b', a).textContent.replace(/[\u202c\u202d]/g, '').replace(/\u00a0/g, ' ')).then(() => { const old = s.innerHTML; a.style.cssText = `flex:none;width:${a.getBoundingClientRect().width}px`; s.style.cssText = `height:${s.getBoundingClientRect().height}px;white-space:nowrap`; s.innerHTML = '<strong></strong>'; s.firstChild.textContent = t('number'); Way.say(t('number')); setTimeout(() => { s.innerHTML = old; s.style.cssText = a.style.cssText = ''; }, 2500); }, () => {}); });

  function state() {
    if (data.date) { const [a, b] = data.date.map(s => Date.parse(s + 'Z') / 6e4), days = Math.floor(a / DAY) - Math.floor(now / DAY), over = now >= b; return { shut: over, over, text: over ? t('over') : now >= a ? t('onnow', { t: clock(b) }) : cap(rel(days, 'day')) }; }
    const s = next(now), near = s && left(s.open ? s.b : s.a, now); return s && { shut: !s.open, text: near <= 45 ? t(s.open ? 'soon' : 'opening', { in: rel(near, 'minute') }) : town.state(now).text };
  }
  function draw() {
    const s = state(); if (!s) return; root.classList.toggle('shut', Boolean(s.shut));
    // once it is over that is the first thing one reads, and nothing offers a seat or a date any more
    if (data.date) { const a = $('[data-do=date]', root); root.classList.toggle('over', s.over); put($('b', big), s.over && s.text); if (a) { const p = $('span', a); link ??= a.getAttribute('href'); put(p, s.over && fmt(Date.parse(data.date[0] + 'Z') / 6e4, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })); if (s.over) a.removeAttribute('href'); else { a.setAttribute('href', link); p.prepend(Object.assign(document.createElement('strong'), { textContent: s.text.replace(/\.?$/, '.') }), ' '); } } } else if (hours) put($('b', hours), s.text);
    // the week, from the same hours as the big words: every weekday as it comes next, with its date where that day is an exception
    const d = Math.floor(now / DAY); for (const r of $$('[data-day]', root)) { const x = d + (r.dataset.day - (d + 4) % 7 + 7) % 7, { key, h } = rule(x), [name, times] = r.children; r.classList.toggle('today', x === d); put(name, fmt(x * DAY, { weekday: 'long', ...(!keys.includes(key) && !key.includes(' ') && { day: 'numeric', month: 'long' }) })); put(times, town.said(h)); }
    if (said && said !== s.text) Way.say(s.text); said = s.text; fit();
  }
  // ---- the setting, again whenever the window or the visitor's letters change. The other lines run from edge to edge, but stay clearly smaller than
  // the first one, which takes the largest size that leaves them their place. Where nothing fits it keeps a size of its own and the page gets longer.
  const size = (el, px) => { el.style.fontSize = Way.rem(px); }, wideAs = (el, word) => { el.style.width = word ? 'min-content' : 'max-content'; el.style.whiteSpace = word ? '' : 'nowrap'; const n = el.offsetWidth; el.style.width = el.style.whiteSpace = ''; return n; }, W = (el, word) => { size(el, 100); return wideAs(el, word) / 100 || 1; }, css = (el, k) => parseFloat(getComputedStyle(el).getPropertyValue(k)) || 0;
  // the longest word decides how large it can be. The marks of some letters stand above their line (مجانًا, GEÖFFNET) and need a place too
  function read() {
    const f = $('b', big); f.style.padding = ''; const word = W(f, true), c = getComputedStyle(f), pen = document.createElement('canvas').getContext('2d'); pen.font = `${c.fontWeight} 100px ${c.fontFamily}`; const m = pen.measureText(c.textTransform === 'uppercase' ? f.textContent.toUpperCase() : f.textContent), lead = (css(f, 'line-height') - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
    f.style.paddingBlock = [m.actualBoundingBoxAscent - m.fontBoundingBoxAscent, m.actualBoundingBoxDescent - m.fontBoundingBoxDescent].map(x => Math.max(0, (x - lead) / 100 + .03).toFixed(3) + 'em').join(' '); root.style.setProperty('--n', word); root.style.setProperty('--p', Math.sqrt(W(f))); return word;
  }
  function fit() {
    if (!root.clientWidth) return; root.classList.remove('beside'); const open = week?.classList.contains('out'), y = scrollY; week?.classList.remove('out');
    // measured beside a scrollbar: what fits then, also fits without one, and the page cannot swing between the two
    const html = document.documentElement; html.style.overflowY = 'scroll'; const wide = css(root, '--wide'), text = css(root, 'font-size'), u = text / 18, g = css(name, 'padding-inline-start'), all = (root.clientWidth - 2 * g) * .995, tall = css(page, 'min-height') || innerHeight, [brand, title] = name.children, b = $(':scope>.line:not(.big) b', root), r = $$('.rest .line b', root), f = $('b', big);
    // each of these takes the most its lines may have beside this first one, and sets them
    const line = (el, room, max, least) => { const w = W(el), word = W(el, true); return cap => { let px = clamp(room / w, Math.min(least, cap), Math.min(max, cap)); px = clamp(room / word, Math.min(px, text), px); size(el, px); return px; }; };
    const small = el => el.matches('.line b') && el.nextElementSibling ? wideAs(el.nextElementSibling) : 0, row = (els, gaps, max, least, k = 1) => { const w = els.map((el, i) => W(el) * (i ? 1 : k)), low = els.map(small); return cap => { const most = Math.min(max, cap / k); let px = most; const over = () => w.reduce((s, x, i) => s + Math.max(x * px, low[i]), 0) > all - gaps; while (px > least && over()) px *= .985; if (over()) px = Math.min(most, 32); els.forEach((el, i) => size(el, Math.min(px, all / w[i]) * (i ? 1 : k))); }; };
    const rest = []; if (wide) { rest.push(row([brand, title], 48, Math.min(tall * .064, 60), 22, 1.6)); if (b) rest.push(line(b, Math.min(all * .74, all - 32 - Math.min(small(b), all * .4)), Math.min(tall * .1, 110), 26)); if (r.length) rest.push(row(r, (r.length - 1) * (2 * g + 2) + 2, Math.min(tall * .085, 84), 22)); }
    else { const second = b && line(b, all, 52 * u, 30 * u), others = r.map(el => line(el, all, 40 * u, 17 * u)); rest.push(line(brand, all, 68 * u, 30 * u), line(title, all, 40 * u, 21 * u), cap => { const px = second ? second(cap) : cap; others.forEach(s => s(px)); }); }
    const word = read(); f.style.hyphens = f.style.overflowWrap = '';
    let most = f.clientWidth / word * .995; if (most < text * 1.2) { most = text * 1.2; f.style.hyphens = 'auto'; f.style.overflowWrap = 'anywhere'; }
    const button = $('.btn', root), k = Math.min(u, all / 350), set = px => { rest.forEach(s => s(px * .78)); size(f, px); return px; }, fits = (px, els) => { set(px); const top = page.getBoundingClientRect().top; return f.scrollWidth <= f.clientWidth && els.every(el => el.getBoundingClientRect().bottom - top < tall + .05); };
    // the largest size between the two at which these end on the screen, found by halves, or 0
    const seek = (from, least, els) => { if (from < least || !fits(least, els)) return 0; let low = least, high = from; if (fits(high, els)) return high; while (high / low > 1.01) { const px = Math.sqrt(low * high); if (fits(px, els)) low = px; else high = px; } return set(low * .99); };
    // twice: across its place, and beside the picture, which leaves no empty corner, or the text, which has to make it clearly larger
    const both = (from, least, ...els) => { const max = Math.min(from, most), a = seek(max, Math.min(least, max), els); root.classList.add('beside'); if (seek(Math.min(from * 1.25, all / word), wide ? Math.max(least, a * 1.1) : Math.max(92 * k, a), els)) return true; root.classList.remove('beside'); return a && set(a); };
    // everything on one screen, or at least the second line, or the button. If not even that, a good size, and the page gets longer
    if (wide) both(tall, 54, root) || both(tall * .25, Math.min(56, tall * .12), big, button) || set(Math.min(clamp(tall * .2, 64, 96), most)); else both(tall, 88 * k, root) || b && both(120 * k, 72 * k, b.parentElement) || both(120 * k, 50 * k, button) || set(Math.min(68 * k, most));
    html.style.overflowY = ''; if (open) week.classList.add('out'); if (scrollY !== y) scrollTo({ top: y, behavior: 'instant' });
  }
  // the bar of a phone's browser that comes and goes while one scrolls changes nothing here
  const page = root.parentElement, room = () => [root.clientWidth, css(page, 'min-height'), css(root, 'font-size')].join(); let had = ''; const again = () => { if (had !== (had = room())) fit(); };
  const tick = () => { if (set == null) { const n = info.zone ? real() : 0; if (n !== now) { now = n; draw(); } } };
  // fixed hours for the previews: 0 open, 1 closes soon, 2 closed, 3 the week unfolded. With a date: 24 days before, the day before, during, after
  const pose = k => { set = k; if (data.date) { const [a, b] = data.date.map(s => Date.parse(s + 'Z') / 6e4); now = [a - 24 * DAY, a - DAY, a + 40, b + 60][k]; return; } const o = next(20815 * DAY); if (!o) return; const s = spans(Math.floor(o.a / DAY)); const [a, b] = s[0], z = s.at(-1); now = Math.round([a + (b - a) * .4, z[1] - 25, s[1] ? (b + s[1][0]) / 2 : b + 90, a + (b - a) * .4][k]); };
  root.classList.add('still'); if (Way.rest) pose(0); else if (info.zone) now = real(); if (hours) unfold(false); draw(); fit(); Way.letters(fit); addEventListener('resize', again); new ResizeObserver(fit).observe($('.text', root) || name);
  // a sheet to hang up says what holds every day, in the owner's words, and not what holds at the moment of printing
  addEventListener('beforeprint', () => { if (!root.classList.contains('over')) for (const [el, html] of was) el.innerHTML = html; $('.today', root)?.classList.remove('today'); read(); }); addEventListener('afterprint', () => setTimeout(draw));
  if (!Way.rest) { setInterval(tick, 15e3); document.addEventListener('visibilitychange', tick); } setTimeout(() => root.classList.remove('still'), 60);
  return { paper: true, show(k, smooth) { root.classList.toggle('still', !smooth); pose(k); draw(); unfold(k === 3 && !data.date); } };
});
