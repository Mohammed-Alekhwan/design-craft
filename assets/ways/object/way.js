// object: a list of parts becomes a thing that turns and opens (kit: three:parts-model). Nothing is drawn while nothing moves.
Way.define('object', (root, data) => {
  const { $, $$, clamp } = Way, host = $('.thing', root), made = $('.made', root), rows = $$('li', made), lines = $('.lines', root), range = $('input', root), wide = matchMedia('(min-width: 900px) and (min-height: 521px)');
  let api = null, chosen = null, open = 0, first = 0, shown = false, flat = false, gap = 8;
  const names = rows.map(li => { const h = $('h3', li), b = document.createElement('button'); b.type = 'button'; b.textContent = h.textContent; b.setAttribute('aria-expanded', 'false'); h.replaceChildren(b); b.onclick = () => choose(chosen === li.dataset.piece ? null : li.dataset.piece); return b; });
  const drawn = rows.map(() => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = '<line/><circle r="4"/>'; lines.append(g); return g; });
  // on a phone the sentences stand under the thing, one upon the other, so that nothing below them moves when another one shows
  const note = document.createElement('div'), hint = document.createElement('p'); note.className = 'note'; note.setAttribute('aria-hidden', 'true'); hint.textContent = Way.t('drag'); hint.className = 'on'; note.append(hint, ...rows.map(li => $('p', li).cloneNode(true))); $('.hand', root).before(note);
  // on a computer it keeps to the space between the words and the names, however wide it is and whichever way it is turned
  const stand = () => { const a = $('.words', root).getBoundingClientRect(), b = made.getBoundingClientRect(); return wide.matches ? { fill: .68, room: (Math.max(b.left - a.right, a.left - b.right) - 32) / host.clientWidth } : { fill: .86, room: 1 }; };
  // All names and the longest sentence have room beside the thing: if need be the letters get smaller, and only then the first screen gets taller, with the button right under the words
  function room() {
    const c = made.classList, need = () => { const h = names.map(b => b.parentNode.offsetHeight); return h.reduce((a, b) => a + b + gap, Math.max(...rows.map((li, i) => li.offsetHeight - h[i]))) - gap; };
    made.style.minHeight = ''; c.remove('tight'); root.classList.remove('tall'); if (flat || !wide.matches) return;
    c.add('all'); gap = 8; if (need() > made.clientHeight) { c.add('tight'); gap = 2; } if (need() > made.clientHeight) { root.classList.add('tall'); made.style.minHeight = need() + 'px'; } c.remove('all');
  }
  // names at the edge, each at the height of its part, none on top of another
  function place() {
    if (flat || !wide.matches) { for (const li of rows) li.style.transform = ''; return; }
    const area = made.getBoundingClientRect(), base = host.getBoundingClientRect(), pts = api?.points() || {}, h = rows.map(li => li.offsetHeight), rest = []; let y = (area.height - h.reduce((a, b) => a + b + gap, 0)) / 2;
    rows.forEach((li, i) => { rest[i] = y; y += h[i] + gap; });
    const want = rows.map((li, i) => { const p = pts[li.dataset.piece]; return { i, y: p ? rest[i] + (p.y + base.top - area.top - 22 - rest[i]) * clamp(open * 1.4) : rest[i], h: h[i] }; }).sort((a, b) => a.y - b.y);
    for (let i = 1; i < want.length; i++) want[i].y = Math.max(want[i].y, want[i - 1].y + want[i - 1].h + gap);
    let low = area.height; for (let i = want.length - 1; i >= 0; i--) { want[i].y = Math.min(want[i].y, low - want[i].h); low = want[i].y - gap; }
    const frame = lines.getBoundingClientRect();
    for (const w of want) {
      const li = rows[w.i], p = pts[li.dataset.piece], g = drawn[w.i]; li.style.transform = `translateY(${w.y.toFixed(1)}px)`; const b = names[w.i].getBoundingClientRect(), x = (b.left + b.width / 2 > base.left + base.width / 2 ? b.left + 4 : b.right - 4) - frame.left;
      g.style.opacity = p?.seen ? clamp(open * 2 - .4) * (chosen && chosen !== li.dataset.piece ? .25 : 1) : 0; if (!p) continue; const [l, c] = g.children, px = p.x + base.left - frame.left, py = p.y + base.top - frame.top;
      for (const [k, v] of [['x1', x], ['y1', area.top - frame.top + w.y + 22], ['x2', px], ['y2', py]]) l.setAttribute(k, v.toFixed(1)); c.setAttribute('cx', px.toFixed(1)); c.setAttribute('cy', py.toFixed(1));
    }
  }
  function set(v, now) { const k = clamp(v); range.value = Math.round(k * 100); range.setAttribute('aria-valuetext', k < .05 ? Way.t('whole') : k > .95 ? Way.t('apart') : `${Way.number(Math.round(k * 100))} %`); if (now || !api) open = k; api?.open(k, now); place(); }
  function choose(id, now) { chosen = id; rows.forEach((li, i) => { const on = li.dataset.piece === id; li.classList.toggle('on', on); note.children[i + 1].classList.toggle('on', on); names[i].setAttribute('aria-expanded', on); }); hint.classList.toggle('on', !id); if (id && +range.value < 60) set(1, now); api?.choose(id); place(); }
  range.oninput = () => { if (+range.value < 60 && chosen) choose(null); set(range.value / 100); };
  $$('[data-turn]', root).forEach(b => { b.onclick = () => api?.turn(api.state().yaw + +b.dataset.turn); });
  for (const a of $$('[data-order]', document)) Way.send(a, `${$('.buy .btn', root).textContent}: ${data.thing}`);
  const again = () => { room(); place(); api?.fit(stand()); }; addEventListener('resize', again); again(); Way.letters(again); new ResizeObserver(again).observe(names[0]);      // larger letters change no window
  // the thing comes after everything else: first the page, then 3D, and only when it is near
  const ready = new Promise(ok => Way.near(host, ok, '300px')).then(() => new Promise(ok => document.readyState === 'complete' ? ok() : addEventListener('load', ok, { once: true }))).then(() => { host.dataset.threeOpts = JSON.stringify({ ...JSON.parse(host.dataset.threeOpts), ...stand() }); return Way.three(host, 'parts-model'); }).then(a => {
    // no 3D here: the page as it is without a script, with every sentence to be read
    if (!a) { flat = true; again(); root.classList.remove('live'); note.remove(); for (const b of names) b.replaceWith(b.textContent); return; }
    api = a; root.classList.add('turns'); host.addEventListener('model:move', () => { open = a.now().open; place(); });
    first = a.state().yaw; if (!Way.calm && !shown) { a.turn(first - 40, true); a.turn(first); } place();
  });
  return {
    ready, paper: true,
    async show(k, smooth) { shown = true; await ready; if (!api) return; const now = !smooth, id = rows[Math.min(2, rows.length - 1)].dataset.piece; if (k < 3) choose(null, now); api.turn(first + (k === 1 ? 75 : 0), now); set(k > 1 ? 1 : 0, now); if (k === 3) choose(id, now); },
  };
});
