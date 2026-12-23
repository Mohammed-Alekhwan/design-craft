// today: reads the list the owner wrote (plain text at the top of the page), asks the town's own clock, and draws the day as one
// line: filled as far as it has gone, open where there is still time. All times are minutes, counted in the town's time.
Way.define('today', (root, data) => {
  const { $, $$, t, info, clamp } = Way, DAY = 1440, keys = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], [field, words, then, line, head, note, list] = ['.field', '.words', '.then', '.parts', 'h2', '.for', '.board ul'].map(q => $(q, root));
  const el = (tag, text) => Object.assign(document.createElement(tag), { textContent: text }), min = s => { const [h, m] = s.split(':'); return h * 60 + +m; }, cap = s => s.replace(/^\p{Ll}/u, c => c.toUpperCase());
  const plain = s => s.replace(/[٠-٩]/g, c => c.charCodeAt(0) & 15).replace(/[أإآ]/g, 'ا').trim().toLowerCase(), fmt = (n, o) => new Intl.DateTimeFormat(info.locale, { timeZone: 'UTC', ...o }).format(n * 6e4), iso = d => new Date(d * 864e5).toISOString().slice(0, 10), week = d => fmt(d * DAY, { weekday: 'long' });
  const clock = n => { const f = o => fmt(n, { hour: 'numeric', ...(/^(en|ar)/.test(info.locale) && { hour12: true }), ...o }), two = { minute: '2-digit' }, s = f(n % 60 && two); return (/^\d+$/.test(s) ? f(two) : s).replace(/^0(?=\d)/, '').replace(/[AP]M$/, x => x.toLowerCase()).replace(/\s/g, '\u00a0'); };

  // the owner's text: "Day: ..." begins a list, the name of a part begins its lines, a line is name - price - how it stands
  let cards, dated;
  const read = text => { let card, rows; cards = []; for (const raw of text.split('\n')) {
    const s = raw.trim(), day = plain(s).startsWith(plain(t('day')) + ':'), part = data.parts.find(p => plain(s + ':').startsWith(plain(p.name) + ':')); if (!s) continue;
    if (day || !card) { cards.push(card = { for: day ? plain(s) : '', note: '', list: {}, what: {} }); rows = null; if (day) continue; }
    if (part) { rows = card.list[part.name] = []; card.what[part.name] = s.slice(part.name.length + 1).trim(); } else if (rows) { const r = s.split(/\s+[-–—|]\s+|\t+/); if (r.length === 2 && (/^\d\d?:\d\d/.test(plain(r[1])) || plain(r[1]) === plain(t('out')))) r.splice(1, 0, ''); rows.push(r); } else card.note += ' ' + s;
  } dated = cards.map(c => /\d{4}-\d\d-\d\d/.exec(c.for)?.[0]).filter(Boolean).sort(); };
  // the list for a day: its own, its weekday's, the one for every day; otherwise the last old one, and the page says so
  const pick = d => { const has = s => cards.find(c => c.for.includes(plain(s))), own = has(iso(d)) || has(week(d)) || has(keys[(d + 4) % 7]), any = !own && has(t('every')), old = !own && !any && dated.filter(x => x < iso(d)).pop(); return { list: {}, ...(own || any || (old && { ...has(old), what: {} })), old, usual: any && dated.length }; };

  // a day: one or two spans of opening hours, cut into its parts, with the break between them
  const pieces = d => { const out = [], add = p => p.to > p.from && out.push(p), h = info.hours[keys[(d + 4) % 7]] || [], o = d * DAY; let end = 0;
    for (let i = 0; i < h.length; i += 2) { let a = o + min(h[i]), b = o + min(h[i + 1]); if (a < end) a += DAY; if (b <= a) b += DAY; if (end) add({ from: end, to: a, shut: true }); end = b;
      for (const p of data.parts) { let f = o + min(p.from), g = o + min(p.to); if (g <= f) g += DAY; if (g <= a) f += DAY, g += DAY; f = Math.max(a, f); g = Math.min(b, g); if (g > f) { add({ from: a, to: f }); add({ ...p, from: f, to: g }); a = g; } } add({ from: a, to: b }); } return out; };
  const real = () => Math.floor(Date.parse(new Date().toLocaleString('sv', { timeZone: info.zone }).replace(' ', 'T') + 'Z') / 6e4);
  // the day to show: last night's while it still runs, today's until it closes, otherwise the next one that opens
  const find = (n, i = -1) => { for (const d = Math.floor(n / DAY); i < 8; i++) { const s = pieces(d + i), w = i > 1 ? week(d + i) : ''; if (s.length && n < s.at(-1).to) return { i, d: d + i, s, day: w || t(i > 0 ? 'tomorrow' : 'today'), of: w || t(i > 0 ? 'next' : 'today') }; } };

  let now = real(), chosen = null, drawn = '', set = false;
  const over = el('div'), flag = el('div'), mark = el('span'), back = el('button'); over.className = 'over'; over.ariaHidden = true; flag.className = 'flag'; back.type = 'button'; flag.append(mark, back); field.append(over, flag);

  function draw(spoken) {
    const c = find(now); if (!c) return; const { s } = c, card = pick(c.d), j = s.findIndex(p => now >= p.from && now < p.to), open = j >= 0 && !s[j].shut, next = s.find(p => !p.shut && p.from > now), v = s[chosen] || (open ? s[j] : next), i = s.indexOf(v), ahead = v.from > now, gone = !ahead && i !== j;
    const say = (k, p, at) => t(k, { w: card.what?.[p.name] || p.what || t('isopen'), t: clock(at) }), shut = next && t('opens', { d: c.day, t: clock(next.from) });
    // how wide a part is drawn: by its hours, but never too narrow for a finger and its name
    const all = s.at(-1).to - s[0].from, wide = s.map(p => p.shut ? Math.min(p.to - p.from, all * .12) : Math.max(p.to - p.from, all * Math.min(.9 / s.length, 120 / field.clientWidth))), sum = wide.reduce((a, b) => a + b);
    const place = x => { let y = 0; for (const [k, p] of s.entries()) { if (x < p.to) return (y + wide[k] * clamp((x - p.from) / (p.to - p.from))) / sum; y += wide[k]; } return 1; };
    if (drawn !== c.d) {      // another day: its parts become the buttons of the line, with a tick for every hour
      drawn = c.d; line.replaceChildren(...s.map((p, k) => { const li = el('li'), b = el(p.shut ? 'span' : 'button'); b.append(el('b', p.shut ? '' : p.name || cap(t('isopen'))), ' ', el('span', clock(p.from))); li.append(b); li.className = p.shut ? 'shut' : ''; if (!p.shut) { b.type = 'button'; b.onclick = () => choose(k); }
        for (let h = Math.ceil(p.from / 60) * 60; h < p.to; h += 60) { const u = el('u'); u.style.insetInlineStart = (h - p.from) / (p.to - p.from) * 100 + '%'; li.append(u); } return li; }));
    }
    line.style.gridTemplateColumns = wide.map(w => `minmax(0,${w}fr)`).join(' ');
    [...line.children].forEach((li, k) => { const b = li.firstChild; if (s[k].shut) return; b.setAttribute('aria-pressed', k === i); k === j ? b.setAttribute('aria-current', 'time') : b.removeAttribute('aria-current'); });
    // the words
    words.textContent = cap(chosen == null && !open ? shut : gone ? say('past', v, v.to) : ahead ? say('later', v, v.from) : say('now', v, v.to));
    const q = open && s.slice(j + 1).find(p => !p.shut), n = find(now, c.i + 1);
    then.textContent = chosen != null ? `${gone ? t('gone') : c.i > 0 ? cap(c.day) + '.' : t('ahead')} ${open ? t('isnow', { s: say('now', s[j], s[j].to) }) : shut || ''}` : !open ? say('first', v, v.to) : q ? say('then', q, q.from) : n ? t('again', { d: n.day, t: clock(n.s[0].from) }) : '';
    // the light: open from now to closing, or on the part one looks at, or nowhere while it is closed
    const at = place(now), a = chosen != null ? place(v.from) : open ? at : 1, b = chosen != null ? place(v.to - .01) : 1, px = q => ((Way.rtl ? 1 - q : q) * 100).toFixed(2) + '%';
    over.style.clipPath = `polygon(${[[0, 0], [a, 0], [a, 1], [b, 1], [b, 0], [1, 0], [1, 1], [0, 1]].map(([p, q]) => `${px(p)} ${q * 100}%`)})`;
    mark.textContent = t('mark', { t: clock(now) }); back.textContent = t('back', { t: clock(now) }); mark.hidden = chosen != null; back.hidden = !mark.hidden;
    // the list
    const rows = card.list[v.name] || []; head.replaceChildren(el('b', (c.i > 0 ? cap(c.day) + ': ' : '') + (v.name || cap(t('isopen')))), ' ', el('span', t('to', { a: clock(v.from), b: clock(v.to) }))); root.classList.toggle('old', Boolean(card.old));
    note.textContent = (data.example ? t('example') + '. ' : '') + (card.old ? t('old', { d: c.d - Date.parse(card.old) / 864e5 < 7 ? week(Date.parse(card.old) / 864e5) : fmt(Date.parse(card.old) / 6e4, { day: 'numeric', month: 'long' }), e: c.of }) : card.usual ? t('usual', { e: c.of }) : cap(fmt(c.d * DAY, { weekday: 'long', day: 'numeric', month: 'long' })) + '.' + (card.note || ''));
    list.replaceChildren(...rows.map(([name, price = '', state = '']) => { const li = el('li'), m = /(\d\d?:\d\d)(?:\D+(\d\d?:\d\d))?/.exec(plain(state)); let told = card.old || gone ? '' : /^\d+$/.test(plain(state)) ? t('left', { n: state }) : plain(state) === 'out' ? t('out') : state;
      if (m && told) { let f = c.d * DAY + min(m[1]), g = m[2] ? c.d * DAY + min(m[2]) : v.to; if (f < s[0].from) f += DAY; if (g < f) g += DAY; const left = f - now; told = left > 60 ? clock(f) : left > 0 ? t('starts', { in: new Intl.RelativeTimeFormat(info.locale).format(left, 'minute') }) : t(now < g ? 'on' : 'over'); li.classList.toggle('on', left <= 60 && now < g); }
      li.classList.toggle('out', told && plain(told) === plain(t('out'))); li.append(el('span', name), el('b', price), el('i', told)); return li; }), ...(rows.length ? [] : [el('li', t('none'))]));
    if (info.whatsapp) Way.order(`${v.name || cap(t('isopen'))}, ${fmt(c.d * DAY, { weekday: 'long', day: 'numeric', month: 'long' })}: `);
    // the words as large as their place allows; names that do not fit leave the hours alone
    root.classList.remove('fold', 'tight'); for (const k of ['fold', 'tight']) if ($$('button', line).some(b => b.scrollWidth > b.clientWidth + 1)) root.classList.add(k); words.style.fontSize = '';
    const room = Math.max(field.clientHeight - parseFloat(getComputedStyle(field).gridTemplateRows) - then.offsetHeight - line.offsetHeight, words.offsetHeight), base = parseFloat(getComputedStyle(words).fontSize) / 16; for (let k = 5; k > .7; k -= .05) { words.style.fontSize = base * k + 'rem'; if (words.offsetHeight <= room && words.scrollWidth <= words.clientWidth) break; }
    over.innerHTML = [words, then, line].map(e => e.outerHTML.replace(/<(\/?)button/g, '<$1span')).join('');
    const g = parseFloat(getComputedStyle(field).paddingInlineStart), W = field.clientWidth, w = flag.offsetWidth; flag.style.transform = `translateX(${clamp(at * W - w / 2, g, W - g - w) * (Way.rtl ? -1 : 1)}px)`;
    if (spoken) Way.say(`${words.textContent}. ${then.textContent}`);
    return j;
  }
  const choose = k => { chosen = k; root.classList.remove('still'); if (draw() === k && $('[aria-current]', line)) chosen = null; draw(true); };
  back.onclick = () => { const b = $('[aria-current]', line) || $('button', line); b.focus({ preventScroll: true }); chosen = null; draw(true); };
  // a fixed hour for the previews: 0 midday, 1 morning, 2 evening, 3 closed (the break, if the day has one)
  const pose = k => { let d = dated.length ? Date.parse(dated.at(-1)) / 864e5 : Math.floor(real() / DAY); for (let i = 0; i < 14 && !(pieces(d).length && (dated.length || pick(d).for === cards[0]?.for)); i++) d++; const s = pieces(d), o = s.filter(p => !p.shut), p = k > 2 ? s.find(q => q.shut) || { from: s.at(-1).to, to: s.at(-1).to + 160 } : o[[(o.length - 1) >> 1, 0, o.length - 1][k]]; now = Math.round(p.from + (p.to - p.from) * [.55, .22, .6, .42][k]); set = true; chosen = null; };
  const tick = () => { const n = set ? now : real(), was = words.textContent; if (n === now) return; now = n; draw(); if (was !== words.textContent) Way.say(words.textContent); };
  read($('pre', root).textContent); if (Way.rest) pose(0); draw(); document.fonts?.ready.then(() => draw()); addEventListener('resize', () => draw()); new ResizeObserver(() => draw()).observe($('.text', root));
  if (!Way.rest) { setInterval(tick, 15e3); document.addEventListener('visibilitychange', tick); }
  // the owner's own file, if there is one, again every five minutes; without an answer the list in the page stays
  if (data.file && !Way.rest) { const load = () => fetch(data.file, { cache: 'no-store' }).then(r => r.ok ? r.text() : '').then(x => { if (x.includes(':')) { read(x); draw(); } }).catch(() => {}); load(); setInterval(load, 3e5); }
  return { show(k, smooth) { root.classList.toggle('still', !smooth); pose(k); draw(); } };
});
