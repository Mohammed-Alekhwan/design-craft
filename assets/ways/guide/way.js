// Who suits whom. A name stays while it suits every answer; the one made for exactly this stands before one that also does it.
// To miss the first question weighs most: a fish knife for a small board is nearer to a fish than a cleaver for a large one.
// way.mjs tries every path of answers with this same piece before the page is written.
Way.sift = (x, a) => {
  const set = (n, q) => [].concat(n.for?.[q.id] ?? []).join(' ').split(' ').filter(Boolean), fits = (n, q, w) => w.any || !set(n, q).length || set(n, q).includes(w.id), given = x.ask.filter(q => a[q.id] != null);
  const all = x.names.map((n, i) => { const miss = given.filter(q => !fits(n, q, q.answers[a[q.id]])); return { n, i, miss, off: miss.reduce((s, q) => s + 1 + 1 / (x.ask.indexOf(q) + 1), 0), close: given.reduce((s, q) => s + (miss.includes(q) ? 0 : 1 / (set(n, q).length || q.answers.length)), 0) }; }).sort((p, q) => p.off - q.off || q.close - p.close || p.i - q.i);
  const left = all.filter(o => !o.miss.length);
  // the next question is the first that still tells them apart; one that would change nothing is not asked
  return { all, left, next: left.length < 2 ? null : x.ask.find(q => a[q.id] == null && q.answers.some(w => left.some(o => !fits(o.n, q, w)))) };
};

Way.define('guide', (root, x) => {
  const { $, $$, t, sift } = Way, [names, near, out, shot, top, ask, quest, count, why, answers, again] = 'names near out shot top ask quest count why answers again'.split(' ').map(c => $('.' + c, root)), go = $('.btn', ask), usual = go.textContent, num = Way.number;
  const el = Object.fromEntries($$('a', names).map(a => [a.hash.slice(1), a])), box = e => e.getBoundingClientRect(), make = (tag, text = '', click) => Object.assign(document.createElement(tag), { textContent: text }, click && { type: 'button', onclick: click });
  const up = smooth => scrollTo({ top: 0, behavior: smooth && !Way.calm ? 'smooth' : 'instant' });
  let s = { a: {} };   // what they answered, the question they went back to (at), the name they want to read about (pick)
  // these names have an address of their own, so the list further down gives its anchors away
  $$('.all [id]', root).forEach(li => li.removeAttribute('id'));

  // The wall is laid in courses: every row is set so large that it fills the width, as bricks do. So it is always full, and the
  // fewer names are left, the larger they stand.
  function fit() {
    const li = $$('li', names).filter(e => e.firstChild || e.remove()), n = li.length, css = getComputedStyle(names), pad = (...p) => p.reduce((s, k) => s + parseFloat(css['padding' + k]), 0), high = e => e.offsetHeight, head = high($('.desk header')), small = innerWidth < 700; root.style.setProperty('--head', head + 'px');
    const set = (l, v) => l.forEach(e => { e.style.fontSize = v / 16 + 'rem'; }), sum = l => l.reduce((s, v) => s + v, 0), gap = .42; set(li, 20); names.classList.add('laying');
    const w = li.map(e => box(e.firstChild).width / 20), line = Math.max(...li.map(e => box(e).height)) / 20, wide = names.clientWidth - pad('Left', 'Right') - 2, most = Way.clamp(innerHeight - head - high(top) - high(ask) - high(near) - (small ? 0 : high(out)) - pad('Top', 'Bottom'), innerHeight * (small ? .17 : .2), innerHeight * .62);
    // where to end the rows so that they come out as even as they can; then as many rows as give the largest letters
    const row = (i, j) => sum(w.slice(i, j)) + gap * (j - i - 1), known = {}, cut = (i, r) => known[[i, r]] ??= r === 1 ? [row(i, n) ** 2, [n]] : Array.from({ length: n - r - i + 1 }, (_, k) => { const j = i + k + 1, [c, ends] = cut(j, r - 1); return [c + row(i, j) ** 2, [j, ...ends]]; }).reduce((p, q) => q[0] < p[0] ? q : p);
    const best = li.map((_, k) => { const ends = cut(0, k + 1)[1], size = ends.map((e, k) => wide / row(ends[k - 1] || 0, e)), f = Math.min(1, most / sum(size) / line); return { f, ends, size, min: Math.min(...size) * f }; }).reduce((p, q) => q.min > p.min ? q : p);
    best.ends.forEach((e, k) => {
      const at = li.slice(best.ends[k - 1] || 0, e), v = best.size[k] * .94; set(at, v);
      // letters do not grow quite evenly, so the last bit is measured near the real size
      set(at, Math.min(v * .996 * wide / (sum(at.map(b => box(b.firstChild).width)) + v * gap * (at.length - 1)), best.size[k] * best.f)); if (e < n) at.at(-1).after(Object.assign(make('li'), { className: 'end', ariaHidden: 'true' }));
    }); names.style.justifyContent = best.f > .7 ? '' : 'start'; names.classList.remove('laying');
  }
  // the reason, made of what they said; every part of it is a button that asks that question again
  function reason(given) {
    const [a, z] = (x.because || t('why')).split('{list}'), list = new Intl.ListFormat(Way.info.locale).formatToParts(given.map((q, i) => String(i))), bits = []; let and = '', last;
    // a comma stays with the words before it, and the Arabic "and" is one word with those after it
    for (const p of [{ value: a }, ...list, { value: z }]) if (p.type !== 'element') { const [, stop, rest, next] = /^(\S*)(.*?)(\S*)$/s.exec(p.value); last?.append(stop); bits.push(last ? rest : stop + rest); and = next; } else {
      const q = given[p.value], b = make('button', and + q.answers[s.a[q.id]].why, () => { const { [q.id]: _, ...rest } = s.a; move({ a: rest, at: q.id }); }); b.setAttribute('aria-label', `${b.textContent}. ${t('change')}`); bits.push(last = make('span')); last.append(b);
    }
    return bits;
  }

  function draw(still, focus) {
    const was = Object.values(el).map(e => { const b = box(e); e.getAnimations().forEach(m => m.cancel()); return [e, b]; }), r = sift(x, s.a), q = s.at ? x.ask.find(q => q.id === s.at) : s.pick ? null : r.next, best = q ? null : r.all.find(o => o.n.id === s.pick) || r.all[0];
    const answered = x.ask.filter(q => s.a[q.id] != null), said = answered.filter(q => q.answers[s.a[q.id]].why), miss = best ? best.miss : [], li = best && $(`.all [data-id="${best.n.id}"]`, root), all = num(x.names.length);
    const order = l => [...l].sort((p, q) => p.i - q.i), big = best ? [best] : order(r.left), next = s.pick ? order(r.left.filter(o => o !== best)) : best ? r.all.slice(1, 3) : [], beside = next.length > 3 ? [] : next;
    const put = (ul, l) => { ul.replaceChildren(...l.map(o => { const li = make('li'); li.append(el[o.n.id]); li.classList.toggle('no', !next.includes(o)); return li; })); return !l.length; };
    put(names, big); near.hidden = put($('ul', near), beside); out.hidden = put($('ul', out), order(r.all.filter(o => !big.includes(o) && !beside.includes(o)))); $('b', near).textContent = t(s.pick ? 'still' : 'near'); $('b', out).textContent = t(beside === next ? 'gone' : 'rest');
    root.classList.toggle('done', !!best); shot.replaceChildren(...best ? $('.part', li).cloneNode(true).childNodes : []); shot.hidden = !shot.firstChild;
    if (q) { quest.textContent = q.ask; count.textContent = answered.length ? t('left', { n: num(r.left.length), all }) : t('press'); answers.replaceChildren(...q.answers.map((w, i) => make('button', w.say, () => move({ a: { ...s.a, [q.id]: i } })))); }
    if (best) { shot.style.cssText = $('.part', li).style.cssText; $('.price', root).textContent = best.n.price || ''; $('.got .ex', root)?.toggleAttribute('hidden', !(best.n.example ?? x.example)); $('.note', root).textContent = best.n.note; }
    const tell = miss.length && s.pick ? miss : said.filter(q => !miss.includes(q));
    why.replaceChildren(miss.length ? t(s.pick ? 'not' : 'closest') + ' ' : '', ...tell.length ? reason(tell) : [best && !miss.length ? $('.whom', li).textContent : '']); why.hidden = !why.textContent;
    go.textContent = best ? x.act || usual : usual; again.hidden = !answered.length && !s.pick; again.textContent = s.pick ? t('back') : t('again', { n: all });
    Way.order(best ? (x.want || t('want')).replace('{name}', best.n.name).replace('{price}', best.n.price || '') + answered.map(q => `\n${q.ask} ${q.answers[s.a[q.id]].say}`).join('') : ''); fit();
    if (!still && !Way.calm) for (const [e, a] of was) { const b = box(e); if (a.height && b.height) e.animate([{ transform: `translate(${a.x + a.width / 2 - b.x - b.width / 2}px,${a.y + a.height / 2 - b.y - b.height / 2}px) scale(${a.height / b.height})` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,.7,.15,1)' }); }
    if (!focus) return; (best ? el[best.n.id] : quest).focus({ preventScroll: true }); if (box(top).top < -innerHeight * .25) up(true);
    Way.say(best ? [best.n.name + '.', best.n.price && best.n.price + '.', why.textContent, best.n.note].filter(Boolean).join(' ') : count.textContent);
  }

  // every name that stands there alone has an address, and "back" in the browser takes back an answer
  const own = o => { const r = sift(x, o.a); return o.pick || (!o.at && !r.next && r.all[0].n.id); }, find = () => { const pick = decodeURIComponent(location.hash.slice(1)); return el[pick] && { a: {}, pick }; };
  const keep = how => { try { const id = own(s); history[how]({ guide: s }, '', id ? '#' + id : location.href.split('#')[0]); } catch { /* inside a preview there is no address */ } };
  const move = o => { s = o; keep('pushState'); draw(false, true); };
  root.addEventListener('click', e => { const a = e.target.closest('a[data-name],.wall a,.out a'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); e.stopPropagation(); const pick = a.hash.slice(1); own(s) === pick ? up(true) : move({ a: s.a, pick }); });
  again.onclick = () => move({ a: s.pick ? s.a : {} });
  addEventListener('popstate', e => { const o = e.state?.guide || find(); if (o || !location.hash) { s = o || { a: {} }; draw(); } });
  let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w || w > 900) { w = innerWidth; fit(); } });
  const old = history.state?.guide || find(); if (old) { s = old; keep('replaceState'); up(); } draw(true); document.fonts?.ready.then(fit);
  new ResizeObserver(fit).observe(top);   // somebody who enlarges the letters gets a wall that still fits

  // moments: after one answer, after two, and the name that is left. Each time the answer that leaves the most to see
  return { show(k, smooth) {
    s = { a: {} }; for (let i = 0, r; i < (k > 2 ? 9 : k) && (r = sift(x, s.a)).next; i++) { const n = r.next.answers.map((w, j) => { const n = sift(x, { ...s.a, [r.next.id]: j }).left.length; return n < r.left.length ? n : 0; }); s.a[r.next.id] = n.indexOf(Math.max(...n)); }
    draw(!smooth); up(smooth);
  } };
});
