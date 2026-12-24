// story: the drawing of step 1 moves onto the stage and takes over the states of the others. With GSAP it moves along with the
// reading; without it, or with reduced motion, it changes from step to step.
Way.define('story', (root, data) => {
  const { $, $$ } = Way, steps = data.steps, items = $$('.steps>li', root), now = $('.now', root), marks = $$('nav a', root), scale = $('nav ol', root), low = matchMedia('(max-height: 30em), print');
  const photos = steps.every(s => s.picture), figures = items.map(li => $('figure', li)); let tl = null, gsap = null, walk = null;
  const pictures = photos ? figures.map(f => f.firstElementChild.cloneNode(true)) : [figures[0].firstElementChild.cloneNode(true)]; now.append(...pictures);
  // the live drawing gets ids of its own: the still ones all show the drawing of step 1
  const svg = photos ? null : pictures[0], part = id => svg.querySelector('#' + CSS.escape('live-' + id.slice(1)));
  if (svg) { for (const el of $$('[id]', svg)) el.id = 'live-' + el.id.replace(/^s1-/, ''); svg.innerHTML = svg.innerHTML.replaceAll('url(#s1-', 'url(#live-').replaceAll('href="#s1-', 'href="#live-'); }
  // every step's state, read from the still pictures, so that there is one truth
  const groups = photos ? [] : $$('[data-moves]', figures[0]), state = photos ? [] : figures.map(f => Object.fromEntries(groups.map(el => {
    const of = k => f.firstElementChild.style.getPropertyValue(`--${k}-${el.dataset.moves}`).trim(), t = of('t'), n = (re, or) => +(re.exec(t)?.[1] ?? or);
    return ['#' + el.id.replace(/^s1-/, ''), { x: n(/translate\(([-\d.]+)px/, 0), y: n(/translate\([-\d.]+px,\s*([-\d.]+)px/, 0), r: n(/rotate\(([-\d.]+)deg/, 0), s: n(/scale\(([-\d.]+)/, 1), o: +(of('o') || el.getAttribute('opacity') || 1), c: of('c') }];
  })));
  const views = photos ? [] : figures.map(f => f.firstElementChild.getAttribute('viewBox')), lines = [...new Set(steps.flatMap(s => s.draw || []))];
  const strokes = id => { const el = part(id), all = 'path,line,polyline,polygon,circle,ellipse,rect'; return el ? el.matches(all) ? [el] : $$(all, el) : []; };
  for (const id of lines) for (const p of strokes(id)) { p.setAttribute('pathLength', 1); p.style.strokeDasharray = '1 2'; }      // the gap is longer than the line, or its round end would show as a dot
  const drawnAt = id => steps.findIndex(s => s.draw?.includes(id)), morphs = steps.flatMap((s, i) => Object.entries(s.morph || {}).map(([a, b]) => ({ i, a, b })));
  const plain = k => {      // one state at once; the style sheet or nothing moves it there
    if (photos) return pictures.forEach((p, i) => p.classList.toggle('on', i === k));
    svg.setAttribute('viewBox', views[k]);
    for (const [id, p] of Object.entries(state[k])) { const el = part(id); if (el) { el.style.transform = `translate(${p.x}px,${p.y}px) rotate(${p.r}deg) scale(${p.s})`; el.style.opacity = p.o; el.style.setProperty('--dye', p.c); } }
    for (const id of lines) for (const p of strokes(id)) p.style.strokeDashoffset = k >= drawnAt(id) ? 0 : 1.1;
  };
  const smooth = () => { if (svg && !Way.calm) for (const el of $$('[data-moves],[pathLength],[style*="var(--dye"]', svg)) el.style.transition = 'transform .7s cubic-bezier(.3,.7,.2,1), opacity .5s, fill .7s, stroke .7s, stroke-dashoffset .9s'; };
  const start = () => walk = Way.steps(items, {
    line: innerWidth <= 760 ? .7 : .52,
    at: p => { scale.style.setProperty('--at', items.length > 1 ? p / (items.length - 1) : 1); if (tl) gsap.to(tl, { time: p, duration: .5, ease: 'power3.out', overwrite: true }); },
    on: k => { marks.forEach((a, i) => { i === k ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'); a.classList.toggle('done', i < k); }); if (!tl) plain(k); },
  });
  const fit = () => { root.classList.toggle('live', !low.matches); }; low.addEventListener('change', fit); fit(); plain(0); start();
  marks.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (low.matches) items[i].scrollIntoView(); else walk.go(i, !Way.calm); const h = $('h2', items[i]); h.tabIndex = -1; h.focus({ preventScroll: true }); }));

  // GSAP: one timeline, one second for each step. Add your own movement here: tl.to(part('#steam'), { y: -30, opacity: 0 }, 1.2)
  const ready = photos ? null : new Promise(ok => Way.near(root, ok, '1200px')).then(() => Way.gsap(...(morphs.length ? ['MorphSVGPlugin'] : []))).then(g => {
    if (!g) return smooth(); gsap = g; tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut', duration: .72 } });
    // The states let the old shape of a morph fade out and the new one in, and groups stay with that. A single shape turns into the other instead: it stays and takes over its place.
    const single = id => { const l = strokes(id); return l.length === 1 && l[0]; }, turned = {}, turns = [];
    for (const { i, a, b } of morphs) {
      const id = turned[a] || a, to = single(b); if (id === b || !to || !single(id)) continue; if (single(id).localName !== 'path') MorphSVGPlugin.convertToPath(single(id));
      const s = getComputedStyle(to), like = { ...Object.fromEntries(['fill', 'stroke'].filter(c => s[c].startsWith('rgb')).map(c => [c, s[c]])), ...(state[i][b].c && { fill: state[i][b].c }) }; turned[b] = id; turns.push({ i, id, b, like }); for (let k = i; k < steps.length; k++) state[k][id] = { ...state[k][b] };
    }
    for (const { b } of turns) for (const s of state) s[b].o = 0;
    // what takes the new color of a group
    const inks = id => Object.values(turned).includes(id) ? [single(id)] : [part(id), ...$$('*', part(id))].filter(e => e.matches('[style*="var(--dye"]'));
    for (const el of $$('[data-moves]', svg)) Object.assign(el.style, { transform: '', transformBox: '', transformOrigin: '' });
    for (const [id, p] of Object.entries(state[0])) { const el = part(id); if (el) { gsap.set(el, { x: p.x, y: p.y, rotation: p.r, scale: p.s, opacity: p.o, transformOrigin: '50% 50%' }); el.style.setProperty('--dye', p.c); } }
    for (let k = 1; k < steps.length; k++) {
      const at = k - 1 + .14, then = steps[k].draw ? steps[k].move ? .36 : .1 : 0;      // a line is drawn when what moves with it has nearly arrived
      for (const [id, p] of Object.entries(state[k])) { const el = part(id), q = state[k - 1][id]; if (!el || JSON.stringify(p) === JSON.stringify(q)) continue; const shown = p.o > q.o, line = steps[k].draw?.includes(id); tl.to(el, { x: p.x, y: p.y, rotation: p.r, scale: p.s, opacity: p.o, ...(line ? { duration: .01 } : shown ? { duration: .5, ease: 'power2.out' } : then > .1 ? { duration: .5 } : {}) }, at + (line ? then + .04 : shown ? .16 : 0)); if (p.c && p.c !== q.c) for (const e of inks(id)) tl.to(e, { [e.style.stroke.includes('--dye') ? 'stroke' : 'fill']: p.c }, at); }
      if (views[k] !== views[k - 1]) { const a = views[k - 1].split(/[\s,]+/).map(Number), b = views[k].split(/[\s,]+/).map(Number), o = { t: 0 }; tl.fromTo(o, { t: 0 }, { t: 1, immediateRender: false, onUpdate: () => svg.setAttribute('viewBox', a.map((v, i) => v + (b[i] - v) * o.t).join(' ')) }, at); }
      for (const id of steps[k].draw || []) strokes(id).forEach((p, i, all) => tl.fromTo(p, { strokeDashoffset: 1.1 }, { strokeDashoffset: 0, duration: .35, ease: 'power1.out' }, at + then + i / all.length * .15));
      for (const m of turns) if (m.i === k) tl.to(single(m.id), { morphSVG: single(m.b), ...m.like }, at);
    }
    for (const id of steps[0].draw || []) for (const p of strokes(id)) p.style.strokeDashoffset = 0;
    tl.time(walk.now); walk.read();
  });
  return {
    paper: true,
    async show(k, smoothly) {
      if (!k) return scrollTo({ top: 0, behavior: smoothly ? 'smooth' : 'instant' });
      const i = Math.round((k - 1) / 2 * (steps.length - 1)); walk.go(i, smoothly); if (!smoothly) { await ready; if (tl) { gsap.killTweensOf(tl); tl.time(i); } else plain(i); }
    },
  };
});
