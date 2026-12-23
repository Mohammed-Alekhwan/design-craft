// inside: the drawing of the place becomes a paper theatre (kit: three:paper-stage). Until it stands, and without WebGL, the flat
// drawing takes the same path with three numbers in the style sheet: --vx and --vy, where it looks, and --z, how close.
Way.define('inside', (root, data) => {
  const { $, $$, clamp } = Way, { stops } = data, view = $('.view', root), host = $('.room', root), opts = JSON.parse(host.dataset.threeOpts), box = opts.view, nav = $('nav ol', root), hung = $('.marks', root), step = $('.step', root), back = $('.back', root), on = $('.on', root), say = $('span', on);
  // whoever adds a stop or takes one out changes .stops and the data: the list and the numbers follow
  for (const [all, more, word] of [[nav, 1, 'name'], [hung, 0, 'fact']]) if (all.children.length !== stops.length + more) {
    all.replaceChildren(...[...all.children].slice(0, more), ...stops.map((s, i) => { const el = all.children[more].cloneNode(true), a = more ? el.firstElementChild : el; a.setAttribute('href', '#stop-' + (i + 1)); if (more) a.setAttribute('aria-label', `${i + 1}. ${s.name}`); $('b', a).textContent = i + 1; $('span', a).textContent = s[word]; return el; }));
  }
  const links = $$('a', nav), marks = $$('a', hung), texts = $$('.stops>li', root), n = Math.min(texts.length, stops.length), mouse = matchMedia('(hover: hover) and (pointer: fine)'), low = matchMedia('(orientation: landscape) and (max-height: 480px)'); let at = -1, api = null;
  marks.forEach((a, i) => ['--x', '--y'].forEach((k, j) => a.style.setProperty(k, stops[i].at[j] - box[j] - box[j + 2] / 2)));
  host.dataset.threeOpts = JSON.stringify({ ...opts, layers: data.layers, stops: stops.map(s => ({ at: s.at, zoom: s.zoom || 1.8, depth: s.depth })) });
  // The flat drawing: never beyond its own edge. The tag with the fact hangs below the thing, above it when that is low, or where the stop says.
  // On a low stage it keeps beside the buttons, which stay on the screen while the page moves
  function flat() {
    const s = stops[at], z = s ? s.zoom || 1.8 : 1, k = Math.max(view.clientWidth / box[2], view.clientHeight / box[3]) * z * 2 || 1, mid = i => { const half = (i ? view.clientHeight : view.clientWidth) / k, end = box[i + 2] / 2 - half; return s ? clamp(s.at[i] - box[i] - box[i + 2] / 2, Math.min(0, -end), Math.max(0, end)) : 0; };
    view.style.setProperty('--z', z); const v = [mid(0), mid(1)]; view.style.setProperty('--vx', v[0].toFixed(2)); view.style.setProperty('--vy', v[1].toFixed(2));
    if (s) { const tag = marks[at].lastChild; tag.style.translate = [0, 1].map(i => { const all = i ? view.clientHeight : view.clientWidth, keys = i || !low.matches ? 0 : step.offsetWidth && step.offsetWidth + 44, p = all / 2 + (s.at[i] - box[i] - box[i + 2] / 2 - v[i]) * k / 2, room = (i ? tag.offsetHeight : tag.offsetWidth) / 2 + 12, off = s.tag ? (s.tag[i] - s.at[i]) * k / 2 : i ? all * (p > all * .64 ? -.28 : .3) : 0; return (clamp(p + off, room + (Way.rtl ? 0 : keys), all - room - (Way.rtl ? keys : 0)) - p).toFixed() + 'px'; }).join(' '); }
  }
  // the marks hang at the things on the stage
  const pin = () => { api.points().forEach((p, i) => { marks[i].style.translate = `calc(${p.x.toFixed(1)}px - 50%) calc(${p.y.toFixed(1)}px - 50%)`; }); };
  function go(k, now) {
    at = k < 0 || k >= n ? -1 : k; root.classList.toggle('in', at >= 0); root.classList.toggle('cut', Boolean(now));
    links.forEach((a, i) => i - 1 === at ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'));
    for (const list of [texts, marks]) list.forEach((el, i) => el.classList.toggle('here', i === at));
    back.disabled = at < 0; say.textContent = at === n - 1 ? $('span', links[0]).textContent : Way.t(at < 0 ? 'in' : 'next'); flat(); api?.go(at, now);
  }
  const read = el => [...el.children].map(e => e.textContent).join(' '), walk = k => { go(k); Way.say(read(at < 0 ? $('.intro', root) : texts[at])); };
  // a link from elsewhere, a word of the menu or an address that ends in #stop-3 goes there too
  const named = hash => texts.findIndex(li => hash === '#' + li.id); document.addEventListener('click', e => { const k = named(e.target.closest?.('a')?.hash); if (k >= 0) walk(k); });
  links.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); walk(i - 1); }));
  marks.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); walk(i); }));
  back.onclick = () => { walk(at - 1); if (at < 0) on.focus({ preventScroll: true }); }; on.onclick = () => walk(at === n - 1 ? -1 : at + 1);
  // a mouse may lean a little to one side; a finger may push the picture on to the next stop
  view.addEventListener('pointermove', e => { if (!mouse.matches || e.pointerType !== 'mouse') return; const r = view.getBoundingClientRect(); api?.lean((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); });
  view.addEventListener('pointerleave', () => api?.lean(0, 0));
  let from = null; view.addEventListener('pointerdown', e => { from = e.pointerType === 'touch' ? e : null; });
  view.addEventListener('pointerup', e => { const x = from && (e.clientX - from.clientX) * (Way.rtl ? 1 : -1); from = null; if (Math.abs(x) > 40) walk(clamp(at + Math.sign(x), -1, n - 1)); });
  // long names or a large typeface: then the list shrinks to its numbers, so that the first screen holds everything
  const fit = () => { root.classList.add('cut'); root.classList.remove('low'); root.classList.toggle('low', root.offsetTop + root.offsetHeight > innerHeight + 1); flat(); };
  addEventListener('resize', fit); Way.letters(fit); go(named(location.hash), true); fit();

  // first the page, then the stage, and only when it is near
  const ready = new Promise(ok => Way.near(host, ok, '300px')).then(() => document.readyState === 'complete' || new Promise(ok => addEventListener('load', ok, { once: true }))).then(() => Way.three(host, 'paper-stage')).then(a => {
    if (!a) return; host.addEventListener('stage:move', () => api && pin()); a.go(at, true); api = a; root.classList.add('deep'); pin();
    host.addEventListener('webglcontextlost', () => { api = null; root.classList.remove('deep'); marks.forEach(m => { m.style.translate = ''; }); flat(); }, true);      // the graphics card gave up: the flat drawing goes on
    if (at < 0 && !Way.calm) { a.lean(-1, .3); setTimeout(() => a.lean(0, 0), 450); }      // once: it has depth
  });
  return { ready: Way.rest ? null : ready, paper: true, async show(k, smooth) { if (!Way.rest) await ready; go(k ? Math.round((k - 1) / 2 * (n - 1)) : -1, !smooth); } };
});
