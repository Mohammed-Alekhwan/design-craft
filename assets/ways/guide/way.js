// Who suits whom. A name stays while it suits every answer; the one made for exactly this stands before one that also does it.
// To miss the first question weighs more than all others together: who asks for a child gets nothing for adults, whenever they say so.
// Where only the price does not fit, the nearest price comes first. way.mjs tries every path of answers with this same piece before the page is written.
Way.sift = (x, a) => {
  const set = Way.suits, fits = (n, q, w) => w.any || !set(n, q).length || set(n, q).includes(w.id), given = x.ask.filter(q => a[q.id] != null), sum = (l, fn) => l.reduce((s, q) => s + fn(q), 0);
  const all = x.names.map((n, i) => {
    const miss = given.filter(q => !fits(n, q, q.answers[a[q.id]]));
    return { n, i, miss, near: miss.length === 1 && miss[0] !== x.ask[0], off: sum(miss, q => q === x.ask[0] ? 99 : 1 + 1 / (x.ask.indexOf(q) + 1)), far: sum(miss.filter(q => q.price), q => Math.min(...q.answers.map((w, j) => set(n, q).includes(w.id) ? Math.abs(j - a[q.id]) : 9))), close: sum(given.filter(q => !miss.includes(q)), q => 1 / (set(n, q).length || q.answers.length)) };
  }).sort((p, q) => p.off - q.off || p.far - q.far || q.close - p.close || p.i - q.i);
  const left = all.filter(o => !o.miss.length);
  // beside the best one stand all others that suit every answer, or else two that miss a single one.
  // The next question is the first that still tells them apart; one that would change nothing is not asked
  return { all, left, beside: left.length > 1 ? left.slice(1) : all.slice(1).filter(o => o.near).slice(0, 2), next: left.length < 2 ? null : x.ask.find(q => a[q.id] == null && q.answers.some(w => left.some(o => !fits(o.n, q, w)))) };
};
// the answers a name suits, with any space between them: beside figures, 200 300, it is a no-break one.
Way.suits = (n, q) => [].concat(n.for?.[q.id] ?? []).join(' ').split(/\s+/).filter(Boolean);

Way.define('guide', (root, x) => {
  const { $, $$, t, sift } = Way, [wall, names, near, out, shot, top, ask, quest, count, why, answers, again] = 'wall names near out shot top ask quest count why answers again'.split(' ').map(c => $('.' + c, root)), go = $('.btn', ask), usual = go.textContent, num = Way.number;
  const box = e => e.getBoundingClientRect(), make = (tag, text = '', click) => Object.assign(document.createElement(tag), { textContent: text }, click && { type: 'button', onclick: click });
  // The list further down is where a name lives: its words, its price, its picture, and in data-for whom it suits. The wall and the count follow it.
  // On the wall every name has an address of its own, so the list gives its anchors away
  x.names = $$('.all li', root).flatMap(li => {
    const a = $('h3 a', li), id = li.id, table = Object.fromEntries((li.dataset.for || '').split(';').map(p => p.split(':').map(v => v.trim())).filter(p => p[1])), odd = Object.entries(table).flatMap(([k, v]) => v.split(/\s+/).filter(w => !x.ask.find(q => q.id === k)?.answers.some(o => o.id === w)).map(w => `${k}: ${w}`));
    if (!a || !id) { console.warn('guide: an entry of the list needs an id, and its name as a link in h3'); return []; } if (odd.length || li.dataset.for == null) console.warn(`guide: ${id} ${odd.length ? `suits "${odd.join('; ')}", which is no answer` : 'has no data-for, so it suits everybody'}`);
    li.removeAttribute('id'); return { li, id, name: a.textContent, price: $('h3 span', li)?.firstChild?.textContent.trim() || '', note: $('p', li)?.textContent || '', for: table };
  });
  const links = $$('a', names), el = Object.fromEntries(x.names.map(n => [n.id, Object.assign(links.find(a => a.hash === '#' + n.id) || make('a'), { href: '#' + n.id, textContent: n.name })])), all = num(x.names.length); $$('.all .n', root).forEach(e => { e.textContent = all; }); for (const a of links) if (!el[a.hash.slice(1)]) console.warn(`guide: ${a.hash} stands on the wall but not in the list`);
  let s = { a: {} }, last = -999;   // what they answered, the question they went back to (at), the name they want to read about (pick); when they last tapped

  // The wall is laid in courses: every row is set so large that it fills the width, as bricks do. So it is always full, and the
  // fewer names are left, the larger they stand. Where the height does not allow that, all give way a little, then the largest.
  function fit(how) {
    const first = typeof how !== 'string'; wall.className = 'wall ' + (first ? '' : how); const li = $$('li', names).filter(e => e.firstChild || e.remove()), n = li.length, css = getComputedStyle(names), pad = (...p) => p.reduce((s, k) => s + parseFloat(css['padding' + k]), 0), high = e => e.offsetHeight, head = high($('.desk header')), small = innerWidth < 700; root.style.setProperty('--head', head + 'px');
    const set = (l, v) => l.forEach(e => { e.style.fontSize = Way.rem(v); }), sum = l => l.reduce((s, v) => s + v, 0), size = e => parseFloat(getComputedStyle(e).fontSize); set(li, 100); li.forEach(e => { e.style.paddingTop = ''; }); names.style.overflowWrap = ''; names.classList.add('laying');
    const w = li.map(e => e.firstChild.offsetWidth / 100), gap = n > 1 ? parseFloat(getComputedStyle(li[1]).marginInlineStart) / 100 : 0, line = Math.max(...li.map(high)) / 100, wide = names.clientWidth - pad('Left', 'Right') - 2;
    // Below the wall there is room for the question and all that belongs to it; on a phone for its answers, on a small one for the first row of them
    const free = innerHeight - head - high(top) - high(near) - pad('Top', 'Bottom'), upto = (e, share) => small && !root.matches('.done') ? Math.min(free - 12 + box(ask).top - box(e).bottom, innerHeight * share) : 0;
    const most = Math.min(innerHeight * .62, Math.max(innerHeight * .2, free - high(ask) - (small ? 0 : high(out)), upto(answers.lastChild, .34), upto(answers.firstChild, .25)));
    // where to end the rows so that they come out as even as they can
    const row = (i, j) => sum(w.slice(i, j)) + gap * (j - i - 1), known = {}, cut = (i, r) => known[[i, r]] ??= r === 1 ? [row(i, n) ** 2, [n]] : Array.from({ length: n - r - i + 1 }, (_, k) => { const j = i + k + 1, [c, ends] = cut(j, r - 1); return [c + row(i, j) ** 2, [j, ...ends]]; }).reduce((p, q) => q[0] < p[0] ? q : p);
    // Then as many rows as give the largest letters in a full wall. Letters that can be read (14 px) come before a low wall, and a low wall
    // before more of it: the question has to be seen. A row to tap is 44 px high, or 32 where there are many; written vowels need room below another row
    const { ends, size: fill, air, step, top: cap } = li.map((_, k) => {
      const ends = cut(0, k + 1)[1], air = ends.map((e, k) => k && li.slice(ends[k - 1], e).some(b => /[\u064b-\u0652\u0670]/.test(b.textContent)) ? .24 : 0), full = ends.map((e, k) => wide / row(ends[k - 1] || 0, e)), all = small ? 1 : Way.clamp(most / sum(full.map((v, k) => v * (line + air[k]))), .9, 1), size = full.map(v => v * all), step = small ? Way.clamp(most / (k + 1), 32, 44) : 0, tall = top => sum(size.map((v, k) => Math.max(step, Math.min(v, top) * (line + air[k]))));
      let top = Math.max(...size); while (top * line > step && top > 14 && tall(top) > most) top *= .98; const least = Math.min(top, ...size);
      return { ends, size, air, step, top, good: least * Math.min(1, least / 14) ** 6 * (all * sum(size.map(v => Math.min(1, top / v))) / size.length) ** 3 / Math.max(1, tall(top) / most) ** 2 };
    }).reduce((p, q) => q.good > p.good ? q : p); names.style.setProperty('--row', step + 'px');
    ends.forEach((e, k) => {
      const at = li.slice(ends[k - 1] || 0, e), now = () => sum(at.map((b, i) => b.firstChild.offsetWidth + (i && parseFloat(getComputedStyle(b).marginInlineStart)))); let v = fill[k] * .94; set(at, v);
      // letters do not grow quite evenly, and a phone with large text enlarges small ones more, so the last bit is measured near the real size
      for (let i = 0; i < 3 && (!i || now() > wide); i++) set(at, v = Math.min(v * .996 * wide / now(), fill[k], cap)); at.forEach(b => { b.style.paddingTop = air[k] ? air[k] + 'em' : ''; }); at.at(-1).style.marginInlineEnd = cap < fill[k] * .7 ? 'auto' : ''; if (e < n) at.at(-1).after(Object.assign(make('li'), { className: 'end', ariaHidden: 'true' }));
    }); names.classList.remove('laying'); if (n > 1) return;
    // One long name takes two or three lines before it gets small, and no word of it is torn
    const a = li[0].firstChild, one = size(a), least = one < Way.clamp(innerWidth * .045, 34, 60) ? one : one * 1.5; let v = most / line / 2; names.style.overflowWrap = 'normal';
    for (; v > least; v *= .96) { set(li, v); if (Math.max(a.offsetWidth, a.scrollWidth) <= wide + 2 && high(a) < Math.min(most + 2, v * line * 3.5)) break; } if (v <= least) { set(li, one); names.style.overflowWrap = ''; }
    // on an upright screen it gets the full width, and the picture stands below it, where that makes a small name clearly larger
    if (first && !shot.hidden && size(a) < 40 && innerHeight > innerWidth) { const beside = size(a); fit('over'); if (size(a) < beside * 1.3) fit(''); return; }
    // The names beside the answer stay smaller than it, and clear of its picture. A word too long for that puts the picture below them all
    if (near.hidden) return; const ul = $('ul', near); ul.style.fontSize = ''; ul.classList.add('laying'); const usual = size(ul), room = near.clientWidth - pad('Left', 'Right'); ul.style.fontSize = Way.rem(Math.max(14, Math.min(usual, size(a) * .66, usual * .97 * room / Math.max(...[...ul.children].map(e => e.offsetWidth))))); ul.classList.remove('laying');
    ul.style.overflowWrap = 'normal'; if (!$$('a', ul).some(a => a.scrollWidth > a.clientWidth + 1)) return; ul.style.overflowWrap = ''; if (how !== 'over deep' && !shot.hidden) fit('over deep');
  }
  // the reason, made of what they said; every part of it is a button that asks that question again
  const back = (q, text) => { const b = make('button', text, () => move({ ...s, at: q.id })); b.setAttribute('aria-label', `${text}. ${t('change')}`); return b; };
  function reason(given, frame) {
    const n = given.length, [a, z] = t(frame).split('{list}'), join = why.dataset.and.split('|'), bits = []; if (!n) return bits; let and = '', last, said = '';
    // a comma stays with the words before it, and the Arabic "and" is one word with those after it; after "kr." no second full stop
    const between = p => { const [, stop, rest, next] = /^(\S*)(.*?)(\S*)$/s.exec(said.endsWith('.') ? p.replace(/^\./, '') : p); last?.firstChild.append(stop); bits.push(last ? rest : stop + rest); and = next; };
    given.forEach((q, i) => { between(i ? join[n < 3 ? 0 : i < n - 1 ? 1 : 2] : a); said = q.answers[s.a[q.id]].why; bits.push(last = make('span')); last.append(back(q, and + said)); }); between(z);
    return [...bits, ' '];
  }

  function draw(still, focus) {
    const was = Object.values(el).map(e => { const b = box(e), size = parseFloat(getComputedStyle(e).fontSize); e.getAnimations().forEach(m => m.cancel()); return [e, b, size]; }), answered = x.ask.filter(q => s.a[q.id] != null && q.id !== s.at), r = sift(x, Object.fromEntries(answered.map(q => [q.id, s.a[q.id]])));
    const q = s.at ? x.ask.find(q => q.id === s.at) : s.pick ? null : r.next, best = q ? null : r.all.find(o => o.n.id === s.pick) || r.all[0], said = answered.filter(q => q.answers[s.a[q.id]].why), miss = best ? best.miss : [];
    const order = l => [...l].sort((p, q) => p.i - q.i), big = best ? [best] : order(r.left), next = !best ? [] : s.pick ? order(r.left.filter(o => o !== best)) : r.beside, beside = next.length > 3 ? [] : next;
    const put = (ul, l) => { ul.replaceChildren(...l.map(o => { const li = make('li'); li.append(el[o.n.id]); li.classList.toggle('no', o.miss.length > 0); return li; })); return !l.length; };
    put(names, big); near.hidden = put($('ul', near), beside); out.hidden = put($('ul', out), order(r.all.filter(o => !big.includes(o) && !beside.includes(o)))); $('b', near).textContent = t(beside[0]?.miss.length ? 'near' : 'still'); $('b', out).textContent = t(beside === next ? 'gone' : 'rest');
    root.classList.toggle('done', !!best); shot.replaceChildren(...best && $('.part', best.n.li)?.cloneNode(true).childNodes || []); shot.hidden = !shot.firstChild;
    if (q) {
      quest.textContent = q.ask; Way.whole([quest]); count.textContent = answered.length ? t('left', { n: num(r.left.length), all }) : t('press'); if (answered.length) count.removeAttribute('aria-hidden'); else count.setAttribute('aria-hidden', 'true');
      // the second tap of a quick finger is no answer, and an answer that comes to lie under a resting pointer does not look chosen
      answers.classList.add('fresh'); answers.replaceChildren(...q.answers.map((w, i) => { const b = make('button', w.say, e => { if (e.detail && e.timeStamp - last < 250) return; last = e.timeStamp; move({ a: { ...s.a, [q.id]: i } }); }); if (s.at) b.setAttribute('aria-pressed', s.a[q.id] === i); return b; }));
    }
    if (best) { shot.style.cssText = $('.part', best.n.li)?.style.cssText || ''; $('.price', root).textContent = best.n.price; $('.got .ex', root)?.toggleAttribute('hidden', !$('.ex', best.n.li)); $('.note', root).textContent = best.n.note; }
    // What speaks for it, then what does not. Of a name they picked that is far off, only what does not
    const no = s.pick && miss.length && !best.near; why.replaceChildren(...no ? [t('not') + ' ', ...reason(miss, 'why')] : [miss.length && !s.pick ? t('closest') + ' ' : '', ...reason(said.filter(q => !miss.includes(q)), 'why'), ...reason(miss, 'but')]);
    if (best) { if (!why.textContent) why.textContent = $('.whom', best.n.li)?.textContent || ''; why.append(...answered.filter(q => !said.includes(q)).map(q => Object.assign(back(q, `${q.ask} ${q.answers[s.a[q.id]].say}`), { className: 'any' }))); } why.hidden = !why.textContent;
    go.textContent = best ? x.act || usual : usual; again.hidden = !answered.length && !s.pick && !s.at; again.textContent = s.pick || s.at ? t('back') : t('again', { n: all });
    const want = x.want || t('want'); Way.order(best ? (best.n.price ? want : want.replace(/\s*\([^()]*\{price\}[^()]*\)/, '')).replace('{name}', best.n.name).replace('{price}', best.n.price) + answered.map(q => `\n${q.ask} ${q.answers[s.a[q.id]].say}`).join('') : ''); fit();
    if (!still && !Way.calm) for (const [e, a, size] of was) { const b = box(e); if (a.height && b.height) e.animate([{ transform: `translate(${a.x + a.width / 2 - b.x - b.width / 2}px,${a.y + a.height / 2 - b.y - b.height / 2}px) scale(${size / parseFloat(getComputedStyle(e).fontSize)})` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,.7,.15,1)' }); }
    if (!focus) return; (best ? el[best.n.id] : quest).focus({ preventScroll: true }); bring(best);
    Way.say(best ? [best.n.name + '.', best.n.price && best.n.price + '.', why.textContent, best.n.note].filter(Boolean).join(' ') : answered.length ? count.textContent : '');
  }
  // The question with its answers, or the name with its price and button, comes onto the screen: as near to the top of the page as that allows, and never with its beginning cut off
  const up = (top, smooth) => scrollTo({ top, behavior: smooth && !Way.calm ? 'smooth' : 'instant' });
  function bring(best) { const from = box(best ? wall : quest).top, end = box(best ? go : answers).bottom + 12 - innerHeight, to = Math.max(0, scrollY + Math.min(end, from - 8)); if (end > 0 || from < 0 || scrollY - to > innerHeight * .25) up(to, true); }

  // every name that stands there alone has an address, and "back" in the browser takes back an answer
  const own = o => { if (o.at) return ''; const r = sift(x, o.a); return o.pick || (!r.next && r.all[0].n.id); }, find = () => { const pick = decodeURIComponent(location.hash.slice(1)); return el[pick] && { a: {}, pick }; };
  const keep = how => { try { const id = own(s); history[how]({ guide: s }, '', id ? '#' + id : location.href.split('#')[0]); } catch { /* inside a preview there is no address */ } };
  const move = o => { s = o; keep('pushState'); draw(false, true); };
  root.addEventListener('click', e => { const a = e.target.closest('.all h3 a,.wall a,.out a'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); e.stopPropagation(); const pick = a.hash.slice(1); own(s) === pick ? bring(true) : move({ a: s.a, pick }); });
  again.onclick = () => move(s.at ? { a: s.a, pick: s.pick } : { a: s.pick ? s.a : {} });
  addEventListener('pointermove', e => { if (e.movementX || e.movementY) answers.classList.remove('fresh'); });
  addEventListener('popstate', e => { const o = e.state?.guide || find(); if (o || !location.hash) { s = o || { a: {} }; draw(); } });
  let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w || w > 900) { w = innerWidth; fit(); } });
  const old = history.state?.guide || find(); if (old) { s = old; keep('replaceState'); up(0); } draw(true); Way.letters(fit);
  new ResizeObserver(fit).observe(top);   // somebody who enlarges the letters gets a wall that still fits

  // moments: after one answer, after two, and the name that is left. Each time the answer that leaves the most to see
  return { show(k, smooth) {
    s = { a: {} }; for (let i = 0, r; i < (k > 2 ? 9 : k) && (r = sift(x, s.a)).next; i++) { const n = r.next.answers.map((w, j) => { const n = sift(x, { ...s.a, [r.next.id]: j }).left.length; return n < r.left.length ? n : 0; }); s.a[r.next.id] = n.indexOf(Math.max(...n)); }
    draw(!smooth); up(0, smooth);
  } };
});
