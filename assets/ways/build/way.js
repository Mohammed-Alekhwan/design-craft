// build: every choice goes to four places at once: the thing, the line on the slip, the total, and the address (so that it can
// be sent on, and Back undoes it). The slip in words is the message.
Way.define('build', (root, x) => {
  const { $, $$, t } = Way, stage = $('.thing', root), host = $('.host', root), sheet = $('style', stage), dims = $('.dims', root), digits = $('.total b>span', root), total = digits.parentElement, ids = x.choices.map(c => c.id);
  const { start, option, costs, sum, more, against, paint } = Way.slip(x), rows = Object.fromEntries(ids.map(id => [id, $(`[data-choice="${id}"]`, root)]));
  let picks = { ...start }, api = null, last = null;
  const taken = c => option(c, picks), amount = n => n ? Way.amount(n) : t('included'), cost = n => n ? Way.money(n) : t('included');
  // new words are written from the side one reads from
  const write = (el, text, now) => { if (el.textContent === text) return; el.textContent = text; if (now || Way.calm) return; const [a, b] = Way.rtl ? ['-30% 0 -30% 100%', '-30% -5%'] : ['-30% 100% -30% 0', '-30% -5%']; el.animate([{ clipPath: `inset(${a})` }, { clipPath: `inset(${b})` }], { duration: 420, easing: 'cubic-bezier(.3,.6,.3,1)' }); };

  function draw(changed = ids, now) {
    const all = sum(picks), big = Way.amount(all);
    for (const c of x.choices) {
      const row = rows[c.id], o = taken(c), whys = new Set(); write($('.what', row), o.line, now); write($('.sum', row), amount(costs(c, picks)), now);
      c.options.forEach((q, i) => {
        const next = { ...picks, [c.id]: q.id }, no = against(next), box = $$('input', row)[i], tag = $$('small', row)[i], other = more(picks, next); no.forEach(r => whys.add(r.why));
        box.checked = q === o; box.disabled = no.length > 0; if (no.length) box.setAttribute('aria-describedby', `why-${c.id}`); else box.removeAttribute('aria-describedby');
        tag.dir = no.length || !other ? 'auto' : 'ltr'; tag.textContent = q === o ? '' : no.length ? t('off') : other ? Way.amount(other, undefined, { signDisplay: 'always' }) : t('same');
      });
      $('.why', row).textContent = [...whys].join(' ');
    }
    total.parentElement.style.setProperty('--n', big.length + ($('small', total)?.textContent.length || 0) * .5); write(digits, big, now);
    if (sheet) sheet.textContent = paint(picks); else { changed.forEach(id => api?.set(id, picks[id], now)); api?.open(changed.some(id => taken(x.choices[ids.indexOf(id)]).open) ? 1 : 0, now); root.classList.toggle('first', ids.every(id => picks[id] === start[id])); }
    fit(); measure(); const link = /^http/.test(location.protocol) ? `\n${location.origin}${location.pathname}${address()}` : '';
    Way.order([`${$('.brand')?.textContent || ''}: ${x.name}`, ...x.choices.map(c => `${c.name}: ${taken(c).line} · ${cost(costs(c, picks))}`), ...(x.always || []).map(([a, n]) => `${a} · ${cost(n)}`), `${t('total')}: ${Way.money(all)}`].join('\n') + link);
  }
  // faces differ in width by a factor of two: the largest letters still fit. Inside another app Android enlarges a size once more when it is set: the second line takes that back
  const size = () => parseFloat(getComputedStyle(total).fontSize), put = n => [total, digits].forEach(e => { e.style.fontSize = n && `${(n | 0) + .01}px`; });
  const fit = () => { put(''); const n = size() * Math.min(1, total.parentElement.clientWidth / total.offsetWidth); put(n); put(n * n / size());
    const foot = $('.foot', root), h = foot.offsetHeight, loose = h > innerHeight * .36; foot.classList.toggle('loose', loose); document.documentElement.style.setProperty('--bar', `${loose ? 0 : h}px`); };      // a bar that would leave no room to choose moves along with the page
  // A height and a depth stand beside the thing, so it leaves room for the widest of them, in every size it can have: a model where the stage is narrow, a drawing where it would fill it. They stand there only while they are measured
  const beside = x.choices.flatMap(c => c.options.flatMap(o => [o.measure?.y, o.measure?.z])).filter(Boolean), widest = () => { dims.replaceChildren(...beside.map(s => Object.assign(document.createElement('b'), { textContent: s }))); const n = Math.max(...[...dims.children].map(b => b.offsetWidth)); dims.replaceChildren(); return n; };
  let part = 1; const room = () => part = beside.length && stage.clientWidth < 480 ? 1 - 2 * (widest() + 12) / stage.clientWidth : 1;
  function inset() {
    if (!sheet || !x.span || !beside.length) return; host.style.insetInline = ''; const need = widest() + 28, base = stage.getBoundingClientRect(); let most = 0;
    for (const c of x.choices) for (const o of c.options) { sheet.textContent = paint({ ...start, [c.id]: o.id }); const r = $(`[id=${JSON.stringify(x.span.slice(1))}]`, host).getBoundingClientRect(); most = Math.max(most, need - (Way.rtl ? base.right - r.right : r.left - base.left)); }
    sheet.textContent = paint(picks); if (most > 0) host.style.insetInline = `${most}px`;
  }
  // dimension lines, as on a maker's drawing: under the thing for the length, beside it for the height
  function measure() {
    const text = Object.assign({}, ...x.choices.map(c => taken(c).measure)), base = stage.getBoundingClientRect(), side = Way.rtl ? 1 : -1, tags = []; let at = api?.measure(side) || {}, path = '';
    if (sheet && x.span) { const r = $(`[id=${JSON.stringify(x.span.slice(1))}]`, host).getBoundingClientRect(), l = r.left - base.left, e = l + r.width, y = r.top - base.top, low = Math.min($('svg', host).getBoundingClientRect().bottom - base.top, base.height - 36), h = side < 0 ? l - 16 : e + 16; at = { x: [{ x: l, y: low }, { x: e, y: low }], y: [{ x: h, y }, { x: h, y: y + r.height }] }; }
    for (const [k, [a, b]] of Object.entries(at)) {
      const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy); if (!text[k] || l < (sheet ? 16 : 44 * part)) continue;      // seen from its end, a length says nothing
      const nx = dy / l, ny = -dx / l, away = ((k === 'y' ? nx * side : ny) > 0 ? 1 : -1) * (k === 'y' ? 12 : 20);
      path += `M${a.x} ${a.y}L${b.x} ${b.y}${[a, b].map(p => `M${p.x - nx * 7} ${p.y - ny * 7}l${nx * 14} ${ny * 14}`).join('')}`; tags.push([k, (a.x + b.x) / 2 + nx * away, (a.y + b.y) / 2 + ny * away]);
    }
    dims.innerHTML = `<svg>${`<path d="${path}"/>`.repeat(2)}</svg>${tags.map(([k, l, y]) => `<b class="${k}" style="left:${l}px;top:${y}px"></b>`).join('')}`;
    // Every figure is whole, clear of the button and of the others, whichever way the thing is turned: it takes the nearest free place, at worst over its line
    const key = $('.turn', root)?.getBoundingClientRect(), full = key?.width ? [key] : [], inside = (a, b, from, to) => Math.max(from + 4 - a, Math.min(0, to - 4 - b));
    $$('b', dims).forEach((b, i) => {
      const [k, l, y] = tags[i]; b.textContent = text[k]; const r = b.getBoundingClientRect(), dx = inside(r.left, r.right, base.left, base.right), dy = inside(r.top, r.bottom, base.top, base.bottom); let to;
      const free = ([p, q]) => r.left + p > base.left && r.right + p < base.right && r.top + q > base.top && r.bottom + q < base.bottom && full.every(o => r.right + p < o.left - 3 || r.left + p > o.right + 3 || r.bottom + q < o.top - 3 || r.top + q > o.bottom + 3);
      for (let n = 0; !to && n < 90; n += 3) to = [[dx, dy - n], [dx, dy + n], [dx - n, dy], [dx + n, dy]].find(free);
      if (!to) { b.hidden = true; return; } if (to[0] || to[1]) Object.assign(b.style, { left: `${l + to[0]}px`, top: `${y + to[1]}px` }); full.push(b.getBoundingClientRect());
    });
  }

  // the address: a new entry for each row one touches, so that Back takes back one decision and not one click
  const address = () => '#' + ids.map(id => `${encodeURIComponent(id)}=${encodeURIComponent(picks[id])}`).join('&');
  const keep = id => { if (location.protocol === 'about:' || Way.rest) return; try { history[last === id ? 'replaceState' : 'pushState'](null, '', address()); last = id; } catch { } };
  function read() { const q = new URLSearchParams(location.hash.slice(1)), p = { ...start }; if (location.hash && !ids.some(id => q.has(id))) return false; for (const c of x.choices) if (c.options.some(o => o.id === q.get(c.id))) p[c.id] = q.get(c.id); picks = against(p).length ? { ...start } : p; return true; }
  addEventListener('popstate', () => { last = null; const was = { ...picks }; if (read()) draw(ids.filter(id => picks[id] !== was[id])); });
  root.addEventListener('change', e => { const id = e.target.name; if (!(id in picks)) return; picks[id] = e.target.value; keep(id); draw([id]); Way.say(`${taken(x.choices[ids.indexOf(id)]).line}. ${t('total')}: ${Way.money(sum(picks))}`); });

  if (!Way.rest) read(); inset(); draw(ids, true); const again = () => { fit(); inset(); api?.fit({ room: room() }); measure(); }; Way.letters(again); const eye = new ResizeObserver(() => requestAnimationFrame(again)); eye.observe(stage); eye.observe(total.parentElement);
  const ready = sheet ? null : Way.three(host, 'parts-model', () => ({ model: x.model, room: room() })).then(a => {
    api = a; root.classList.add(a ? 'turns' : 'still'); if (!a) return; host.addEventListener('model:move', measure); host.addEventListener('webglcontextlost', () => { api = null; root.classList.replace('turns', 'still'); measure(); }, true);      // the graphics card gave up: the still picture goes on
    ids.forEach(id => a.set(id, picks[id], true)); $('.turn', root).onclick = () => a.turn(a.state().yaw + 45); measure();
  });
  return {
    ready,
    // 1: another size. 2: another material and shape too. 3: the first size with every extra
    async show(k, smooth) {
      if (!Way.rest) await ready; picks = { ...start }; const order = k === 1 ? ids.slice(0, 1) : k === 2 ? ids.slice(0, 3) : k === 3 ? ids.slice(1).reverse() : [];
      for (const id of order) { const c = x.choices[ids.indexOf(id)], o = c.options.filter(q => q.id !== start[id] && !against({ ...picks, [id]: q.id }).length).pop(); if (o) picks[id] = o.id; }
      last = null; draw(k ? ids.filter(id => picks[id] !== start[id]).concat(ids.filter(id => picks[id] === start[id])) : ids, !smooth);
    },
  };
});
