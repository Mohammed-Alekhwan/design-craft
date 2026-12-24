// today: reads the list the owner wrote (plain text at the top of the page), asks the town's own clock, and draws the day as one
// line: filled as far as it has gone, open where there is still time.
Way.define('today', (root, data) => {
  const { $, $$, t, info, clamp } = Way, town = Way.town(), { DAY, keys, min, cap, fmt, real, left, clock, rule, spans, cut, when } = town, { plain, read: dayOf, shuts, write, part, J } = Way.days(town, info.locale, info.words.closed), [field, words, then, line, head, note, list] = ['.field', '.words', '.then', '.parts', 'h2', '.for', '.board ul'].map(q => $(q, root));
  const el = (tag, text) => Object.assign(document.createElement(tag), { textContent: text }), same = (a, b) => plain(a) === plain(b), sum = a => a.reduce((x, y) => x + y, 0), long = { weekday: 'long', day: 'numeric', month: 'long' };

  // the owner's text: "Day: ..." begins a list, the name of a part begins its lines, a line is name - price - how it stands.
  // "Midday 10:00-15:00" gives the part other hours, and what cannot be read is kept in odd
  const T = '(\\d\\d?:\\d\\d)', event = new RegExp(`^${T}(?:${J}${T})?\\s*(?:uhr|h)?$`, 'u');
  let cards, odd; const full = c => c && Object.keys(c.list).length > 0;
  const read = text => { let card, rows, fresh = true; cards = []; odd = [];
    for (const raw of text.split('\n')) { const s = raw.trim().replace(/^[-–—•*]\s+/, '').replace(/：/g, ':'); if (!s) { fresh = true; continue; }
      const [, key, tail] = /^([^:]*):(.*)$/.exec(s) || [], day = key != null && same(key, t('day')) && dayOf(tail);
      // in Arabic the word before the colon is also "today": right under a day such a line is a note
      if (!card || day && (day.ok || fresh || rows || !same(t('day'), t('today')))) { cards.push(card = { note: '', list: {}, what: {}, at: {}, extra: [], ...(day && day.ok && day.sure ? day : { days: [], week: [], ok: false }) }); if (!card.ok || card.stray) odd.push(s); rows = null; fresh = false; if (day) continue; }
      const p = part(s, data.parts, fresh); fresh = false;
      if (p?.extra) card.extra.push({ ...p, rows: rows = [] }); else if (p) { rows = card.list[p.name] ??= []; if (p.what) card.what[p.name] = p.what; if (p.at) card.at[p.name] = p.at; }
      else if (rows) { const r = s.replace(/([\d٠-٩۰-۹]:[\d٠-٩۰-۹]{2})\s+[-–—]\s+(?=[\d٠-٩۰-۹]{1,2}:)/, '$1-').split(/\s+[-–—|]\s+|\t+/); if (r.length === 2 && (event.test(plain(r[1])) || same(r[1], t('out')))) r.splice(1, 0, ''); rows.push([r[0], r[1], r.slice(2).join(' - ')]); } else card.note += ' ' + s; }
    for (const c of cards) { settle(c); if (c.hours || full(c) || !c.days.length && !c.week.length) continue; const off = shuts(c.note, c); if (off) c.hours = []; else if (off == null) odd.push(c.note.trim()); }      // a day without a list whose note says "closed" is a closed day
    warn(); };
  // New names with hours are the parts of a day that is written in nothing else, as "Women 09:00-12:00" and "Men 14:30-23:30". Beside the usual parts, or as its only
  // line, "Carol singing 12:00-12:30" takes place in one of them: it goes into that part's list, or into the note
  const settle = c => { const usual = Object.keys(c.list), names = [...usual, ...c.extra.map(p => p.name)], own = usual.every(n => c.at[n]) && new Set(names).size === names.length && (names.length > 1 || c.extra[0]?.rows.length);
    for (const { name, at, what, rows } of c.extra) { if (own) { c.list[name] = rows; c.at[name] = at; if (what) c.what[name] = what; continue; }
      const x = min(at[0]), p = usual.length && data.parts.find(p => { const [f, g] = (c.at[p.name] || [p.from, p.to]).map(min), end = g > f ? g : g + DAY; return x >= f && x < end || x + DAY < end; }), all = [[what ? `${name}: ${what}` : name, '', at.join('-')], ...rows];
      if (p) (c.list[p.name] ??= []).push(...all); else c.note += all.map(r => ` ${r.filter(Boolean).join(' ')}.`).join(''); } };
  // only the owner sees what could not be read: in the file on his computer, or with ?check behind the address
  const warn = () => { $('.unread')?.remove(); if (!odd.length || Way.rest || info.preview || location.protocol !== 'file:' && !/[?&]check\b/.test(location.search)) return; const p = el('p', t('unread', { l: odd.join(' | '), d: `${t('day')}: ${write(Math.floor(real() / DAY))}, 07:00-12:00` })); p.className = 'unread'; document.body.prepend(p); };

  // whose list is it? The date's own, the shortest period first; its weekday's; the one for every day; otherwise the last old one, and the page says so
  const on = d => cards.filter(c => c.days.includes(d)).sort((a, b) => a.days.length - b.days.length)[0], weekly = d => cards.find(c => c.week.includes((d + 4) % 7)), every = () => cards.find(c => c.every);
  const pick = d => { const o = on(d), w = weekly(d) || every(), past = cards.filter(c => full(c) && c.days.length).map(c => [Math.max(...c.days), c]).filter(([x]) => x < d).sort((a, b) => a[0] - b[0]).pop(), old = !w && !o && past?.[0], c = full(o) || !w && o ? o : w || (old && { ...past[1], what: {}, at: {}, note: '' }) || { list: {}, what: {}, at: {}, note: '' };
    return { ...c, card: c, note: (o || c).note, old, usual: !o && !weekly(d) && w && (past?.[0] >= d - 7 || cards.some(c => !c.ok)) }; };
  // the parts of a day: the usual ones, or, when its list gives them hours, only those in the list, in the order of the clock (what begins before six below a later one is after midnight). Such hours win over the usual ones beside them
  const shape = c => { const p = Object.keys(c.list).map(name => { const u = data.parts.find(q => q.name === name), at = c.at[name]; return { name, what: u?.what, from: at?.[0] || u.from, to: at?.[1] || u.to, own: Boolean(at) }; }).map((q, i, all) => [min(q.from) + (min(q.from) < 360 && all.slice(0, i).some(r => min(r.from) > min(q.from)) ? DAY : 0), q]).sort((a, b) => a[0] - b[0]).map(x => x[1]), end = q => min(q.to) + (min(q.to) <= min(q.from) ? DAY : 0);
    for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i]; if (min(b.from) >= min(a.from) && min(b.from) < end(a)) { if (a.own && !b.own) b.from = a.to; else a.to = b.from; } } return p.filter(q => q.from !== q.to); };
  // the hours he wrote win: those of a date over everything, those of a weekday over the usual week, but not over a holiday in the data
  const timed = c => c && Object.keys(c.at).length > 0, said = c => c && (c.hours || timed(c)), plan = d => { const o = on(d); return said(o) ? o : keys.includes(rule(d).key) && [weekly(d), every()].find(said) || null; };
  info.own = d => { const c = plan(d); return c && (c.hours || shape(c).flatMap(p => [p.from, p.to])); };
  const pieces = d => { const c = plan(d); return cut(d, spans(d), timed(c) ? shape(c) : data.parts); };
  // the day to show: last night's while it still runs, today's until it closes, otherwise the next one that opens
  const find = (n, i = -1) => { for (const d = Math.floor(n / DAY); i < 370; i++) { const s = pieces(d + i); if (s.length && n < s.at(-1).to) { const day = when(d + Math.max(i, 0), n); return { i, d: d + i, s, day, of: day === t('tomorrow') ? t('next') : day }; } } };

  let now = real(), chosen = null, drawn = '', set = false;
  const over = el('div'), flag = el('div'), mark = el('span'), back = el('button'); over.className = 'over'; over.ariaHidden = true; flag.className = 'flag'; back.type = 'button'; flag.append(mark, back); field.append(over, flag);

  // the words as large as their place allows, and no word torn as long as a smaller size keeps it whole
  const fit = () => { words.style.fontSize = ''; words.style.overflowWrap = 'normal';
    const room = Math.max(field.clientHeight - parseFloat(getComputedStyle(field).gridTemplateRows) - then.offsetHeight - line.offsetHeight, words.offsetHeight), base = parseFloat(getComputedStyle(words).fontSize); let k = 5; for (; k > .6; k -= .05) { words.style.fontSize = Way.rem(base * k); if (words.offsetHeight <= room && words.scrollWidth <= words.clientWidth) break; } if (k <= .6) words.style.overflowWrap = ''; };
  function draw(spoken) {
    // on a day that is closed, what the owner wrote about it stands beside "Closed"
    const c = find(now), here = Math.floor(now / DAY), why = pieces(here).length ? '' : ((on(here) || plan(here))?.note || '').trim().replace(/[^.!?؟]$/, '$&.');
    root.classList.toggle('never', !c); if (!c) { words.textContent = cap(t('closed')); then.textContent = why; return fit(); }
    const { s } = c, card = pick(c.d), j = s.findIndex(p => now >= p.from && now < p.to), is = c.d + JSON.stringify(s.map(p => [p.name, p.from, p.to]));
    // when the part one looks at begins, or the day turns, the page is back at now
    if (chosen === j || is !== drawn) chosen = null;
    const open = j >= 0 && !s[j].shut, next = s.find(p => !p.shut && p.from > now), v = s[chosen] || (open ? s[j] : next), i = s.indexOf(v), ahead = v.from > now, gone = !ahead && i !== j, far = c.i > 0 ? cap(c.day) + ': ' : '', name = v.name || cap(t('isopen')), dated = d => fmt(d * DAY, long);
    const say = (k, p, at) => t(k, { w: card.what[p.name] || p.what || p.name || t('isopen'), t: clock(at) }), shut = next && t('opens', { d: c.day, t: clock(next.from) });
    if (drawn !== is) {      // another day: its parts become the buttons of the line, with a tick for every hour
      drawn = is; line.replaceChildren(...s.map((p, k) => { const li = el('li'), b = el(p.shut ? 'span' : 'button'); b.append(el('b', p.shut ? '' : p.name || cap(t('isopen'))), ' ', el('span', clock(p.from))); li.append(b); li.className = p.shut ? 'shut' : ''; if (!p.shut) { b.type = 'button'; b.onclick = () => choose(k); }
        for (let h = Math.ceil(p.from / 60) * 60; h < p.to; h += 60) { const u = el('u'); u.style.insetInlineStart = (h - p.from) / (p.to - p.from) * 100 + '%'; li.append(u); } return li; }));
    }
    const parts = [...line.children]; parts.forEach((li, k) => { const b = li.firstChild; if (s[k].shut) return; b.setAttribute('aria-pressed', k === i); k === j ? b.setAttribute('aria-current', 'time') : b.removeAttribute('aria-current'); });
    // how wide a part is drawn: by its hours, but never too narrow for a finger and its name. Too many names for one line: first smaller, each in two lines, then the parts stand in rows below the line
    const W = field.clientWidth, need = () => parts.map(li => { const b = li.firstChild; if (li.className === 'shut') return 20; b.style.width = 'min-content'; const w = b.offsetWidth; b.style.width = ''; return Math.max(w, 44); }); root.classList.remove('fold', 'rows');
    let low = need(); if (sum(low) > W) { root.classList.add('fold'); low = need(); } if (sum(low) > W) { root.classList.add('rows'); low = s.map(() => 0); }
    const all = s.at(-1).to - s[0].from, last = s.map(p => p.shut ? Math.min(p.to - p.from, all * .12) : p.to - p.from), wide = [...low], free = new Set(s.keys()); for (let room = W, k; free.size; room -= low[k], free.delete(k)) { const one = room / sum([...free].map(k => last[k])); k = [...free].find(k => last[k] * one < low[k]); if (k == null) { for (const k of free) wide[k] = last[k] * one; break; } }
    line.style.gridTemplateColumns = wide.map(w => `minmax(0,${w}fr)`).join(' ');
    const place = x => { let y = 0; for (const [k, p] of s.entries()) { if (x < p.to) return (y + wide[k] * clamp((x - p.from) / (p.to - p.from))) / sum(wide); y += wide[k]; } return 1; };
    // the words
    words.textContent = chosen == null && !open ? cap(shut) : far ? far + say('later', v, v.from) : cap(gone ? say('past', v, v.to) : ahead ? say('later', v, v.from) : say('now', v, v.to));
    const q = open && s.slice(j + 1).find(p => !p.shut), n = find(now, c.i + 1);
    then.textContent = [why, chosen != null ? `${gone ? t('gone') : far ? '' : t('ahead')} ${open ? t('isnow', { s: say('now', s[j], s[j].to) }) : shut ? shut + '.' : ''}` : !open ? say('first', v, v.to) : q ? say('then', q, q.from) : n ? t('again', { d: n.day, t: clock(n.s[0].from) }) : '', !set && town.apart() ? `(${town.zone()})` : ''].map(x => x.trim()).filter(Boolean).join(' ');
    // the light: open from now to closing, or on the part one looks at, or nowhere while it is closed
    const at = place(now), a = chosen != null ? place(v.from) : open ? at : 1, b = chosen != null ? place(v.to - .01) : 1, px = q => ((Way.rtl ? 1 - q : q) * 100).toFixed(2) + '%';
    over.style.clipPath = `polygon(${[[0, 0], [a, 0], [a, 1], [b, 1], [b, 0], [1, 0], [1, 1], [0, 1]].map(([p, q]) => `${px(p)} ${q * 100}%`)})`;
    mark.textContent = t('mark', { t: clock(now) }); back.textContent = t('back', { t: clock(now) }); mark.hidden = chosen != null; back.hidden = !mark.hidden;
    // the list
    const rows = card.list[v.name] || []; head.replaceChildren(el('b', far + name), ' ', el('span', t('to', { a: clock(v.from), b: clock(v.to) }))); root.classList.toggle('old', Boolean(card.old));
    note.textContent = [data.example && t('example') + '.', cap(dated(c.d)) + '.', card.old ? t('old', { d: c.d - card.old < 7 ? fmt(card.old * DAY, { weekday: 'long' }) : fmt(card.old * DAY, { day: 'numeric', month: 'long' }), e: c.of }) : card.usual ? t('usual', { e: c.of }) : '', card.note.trim()].filter(Boolean).join(' ');
    list.replaceChildren(...rows.map(([name, price = '', state = '']) => { const li = el('li'), m = event.exec(plain(state)); let told = card.old || gone ? '' : /^\d+$/.test(plain(state)) ? t('left', { n: state }) : plain(state) === 'out' ? t('out') : state;
      // only a bare time is a beginning; "last entry 15:00" stays as it is written
      if (m && told) { let f = c.d * DAY + min(m[1]), g = m[2] ? c.d * DAY + min(m[2]) : v.to; if (f < s[0].from) f += DAY; if (g < f) g += DAY; const wait = left(f, now); told = wait > 60 ? m[2] ? t('to', { a: clock(f), b: clock(g) }) : clock(f) : wait > 0 ? t('starts', { in: new Intl.RelativeTimeFormat(info.locale).format(wait, 'minute') }) : t(now < g ? 'on' : 'over'); li.classList.toggle('on', wait <= 60 && now < g); }
      li.classList.toggle('out', Boolean(told) && same(told, t('out'))); li.append(el('span', name), el('b', price), el('i', told)); return li; }), ...(rows.length ? [] : [el('li', t('none'))]));
    // what is over for today is asked for on the next day that has it
    { let d = c.d; if (gone) for (let k = 1; k < 15; k++) if (pieces(c.d + k).some(p => p.name === v.name)) { d = c.d + k; break; } const ask = `${name}${/^(ar|fa|ur)/.test(info.locale) ? '،' : ','} ${dated(d)}: `; for (const a of $$('[data-order]', document)) Way.send(a, ask); }
    fit();
    over.innerHTML = [words, then, line].map(e => e.outerHTML.replace(/<(\/?)button/g, '<$1span')).join('');
    const g = parseFloat(getComputedStyle(field).paddingInlineStart), w = flag.offsetWidth; flag.style.transform = `translateX(${clamp(at * W - w / 2, g, W - g - w) * (Way.rtl ? -1 : 1)}px)`;
    if (spoken) Way.say(`${words.textContent}. ${then.textContent}`);
  }
  const choose = k => { chosen = k; root.classList.remove('still'); draw(true); };
  back.onclick = () => { const b = $('[aria-current]', line) || $('button', line); b.focus({ preventScroll: true }); chosen = null; draw(true); };
  // a fixed hour for the previews: 0 midday, 1 morning, 2 evening, 3 closed (the break, if the day has one). The day is that of the dated card with the fullest list
  const pose = k => { const fill = c => c.days.length ? Object.values(c.list).filter(r => r.length).length : 0, own = [...cards].sort((a, b) => fill(b) - fill(a))[0], dated = fill(own) > 0; let d = dated ? Math.min(...own.days) : Math.floor(real() / DAY); for (let i = 0; i < 14 && !(pieces(d).length && (dated || pick(d).card === cards[0])); i++) d++; const s = pieces(d), o = s.filter(p => !p.shut); if (!o.length) return; const p = k > 2 ? s.find(q => q.shut) || { from: s.at(-1).to, to: s.at(-1).to + 160 } : o[[(o.length - 1) >> 1, 0, o.length - 1][k]]; now = Math.round(p.from + (p.to - p.from) * [.55, .22, .6, .42][k]); set = true; chosen = null; };
  const tick = () => { const n = set ? now : real(), was = words.textContent; if (n === now) return; now = n; draw(); if (was !== words.textContent) Way.say(words.textContent); };
  read($('pre', root).textContent); if (Way.rest) pose(0); draw(); Way.letters(() => draw()); addEventListener('resize', () => draw()); new ResizeObserver(() => draw()).observe($('.text', root));
  if (!Way.rest) { setInterval(tick, 15e3); document.addEventListener('visibilitychange', tick); }
  // the owner's own file, if there is one, again every five minutes; without an answer the list in the page stays
  if (data.file && !Way.rest && !info.preview) { const load = () => fetch(data.file, { cache: 'no-store' }).then(r => r.ok ? r.text() : '').then(x => { if (x.includes(':') && x.trim()[0] !== '<') { read(x); draw(); } }).catch(() => {}); load(); setInterval(load, 3e5); }
  return { show(k, smooth) { root.classList.toggle('still', !smooth); pose(k); draw(); } };
});
