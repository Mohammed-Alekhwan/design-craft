// object: a list of parts becomes a thing that turns and opens (kit: three:parts-model). Nothing is drawn while nothing moves.
Way.define('object', (root, data) => {
  const { $, $$, clamp } = Way, host = $('.thing', root), made = $('.made', root), rows = $$('li', made), lines = $('.lines', root), range = $('input', root), wide = matchMedia('(min-width: 900px)');
  if (!wide.matches) host.dataset.threeOpts = JSON.stringify({ ...JSON.parse(host.dataset.threeOpts), fill: .86 });
  let api = null, chosen = null, open = 0, first = 0, shown = false;
  const names = rows.map(li => { const h = $('h3', li), b = document.createElement('button'); b.type = 'button'; b.textContent = h.textContent; b.setAttribute('aria-expanded', 'false'); h.replaceChildren(b); b.onclick = () => choose(chosen === li.dataset.piece ? null : li.dataset.piece); return b; });
  const drawn = rows.map(() => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = '<line/><circle r="4"/>'; lines.append(g); return g; });
  // names at the edge, each at the height of its part, none on top of another
  function place() {
    if (!wide.matches) { for (const li of rows) li.style.transform = ''; return; }
    const area = made.getBoundingClientRect(), base = host.getBoundingClientRect(), pts = api?.points() || {}, h = rows.map(li => li.offsetHeight), rest = []; let y = (area.height - h.reduce((a, b) => a + b + 8, 0)) / 2;
    rows.forEach((li, i) => { rest[i] = y; y += h[i] + 8; });
    const want = rows.map((li, i) => { const p = pts[li.dataset.piece]; return { i, y: p ? rest[i] + (p.y + base.top - area.top - 22 - rest[i]) * clamp(open * 1.4) : rest[i], h: h[i] }; }).sort((a, b) => a.y - b.y);
    for (let i = 1; i < want.length; i++) want[i].y = Math.max(want[i].y, want[i - 1].y + want[i - 1].h + 8);
    let low = area.height; for (let i = want.length - 1; i >= 0; i--) { want[i].y = Math.min(want[i].y, low - want[i].h); low = want[i].y - 8; }
    const frame = lines.getBoundingClientRect();
    for (const w of want) {
      const li = rows[w.i], p = pts[li.dataset.piece], g = drawn[w.i]; li.style.transform = `translateY(${w.y.toFixed(1)}px)`; const b = names[w.i].getBoundingClientRect(), x = (b.left + b.width / 2 > base.left + base.width / 2 ? b.left + 4 : b.right - 4) - frame.left;
      g.style.opacity = p ? clamp(open * 2 - .4) * (chosen && chosen !== li.dataset.piece ? .25 : 1) : 0; if (!p) continue; const [l, c] = g.children, px = p.x + base.left - frame.left, py = p.y + base.top - frame.top;
      for (const [k, v] of [['x1', x], ['y1', area.top - frame.top + w.y + 22], ['x2', px], ['y2', py]]) l.setAttribute(k, v.toFixed(1)); c.setAttribute('cx', px.toFixed(1)); c.setAttribute('cy', py.toFixed(1));
    }
  }
  function set(v, now) { const k = clamp(v); range.value = Math.round(k * 100); range.setAttribute('aria-valuetext', k < .05 ? Way.t('whole') : k > .95 ? Way.t('apart') : `${Way.number(Math.round(k * 100))} %`); if (now || !api) open = k; api?.open(k, now); place(); }
  function choose(id, now) { chosen = id; rows.forEach((li, i) => { const on = li.dataset.piece === id; li.classList.toggle('on', on); names[i].setAttribute('aria-expanded', on); }); if (id && +range.value < 60) set(1, now); api?.choose(id); place(); }
  range.oninput = () => { if (+range.value < 60 && chosen) choose(null); set(range.value / 100); };
  $$('[data-turn]', root).forEach(b => { b.onclick = () => api?.turn(api.state().yaw + +b.dataset.turn); });
  addEventListener('resize', place); place(); document.fonts?.ready.then(place);
  // the thing comes after everything else: first the page, then 3D, and only when it is near
  const ready = new Promise(ok => Way.near(host, ok, '300px')).then(() => new Promise(ok => document.readyState === 'complete' ? ok() : addEventListener('load', ok, { once: true }))).then(() => Way.three(host, 'parts-model')).then(a => {
    api = a; root.classList.add(a ? 'turns' : 'still'); if (!a) return; host.addEventListener('model:move', () => { open = a.now().open; place(); });
    first = a.state().yaw; if (!Way.calm && !shown) { a.turn(first - 40, true); a.turn(first); } place();
  });
  return {
    ready,
    async show(k, smooth) { shown = true; await ready; if (!api) return; const now = !smooth, id = rows[Math.min(2, rows.length - 1)].dataset.piece; if (k < 3) choose(null, now); api.turn(first + (k === 1 ? 75 : 0), now); set(k > 1 ? 1 : 0, now); if (k === 3) choose(id, now); },
  };
});
