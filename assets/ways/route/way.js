// route: the road is worked out from where the stops really stand, and again whenever their sizes change.
Way.define('route', root => {
  const { $, $$, clamp } = Way, kind = root.dataset.kind, stops = [...$$('li', root), $('.end', root)], n = stops.length, wide = matchMedia('(min-width: 900px)'), stone = $('.edge p', root);
  stops.forEach((el, i) => el.classList.toggle('left', i % 2 === 1));
  // A time changed in index.html, or a stop more: spaces, milestones and the sum follow. From a time on that cannot be read there are none, or they would
  // be wrong, and only the owner sees why: in the file on his computer, or with ?check behind the address
  if ('clock' in root.dataset) {
    const { plan, spell } = Way.times(Way.info.locale), all = plan(stops.map(el => ({ time: $('.time', el)?.textContent, far: el.dataset.far }))), odd = all.findIndex(s => !(s.from >= 0) || s.doubt), sum = $('[data-sum]', root);
    all.slice(0, -1).forEach((s, i) => { stops[i].dataset.at = `${Way.t('stop', { n: Way.number(i + 1), all: Way.number(n - 1) })}|${!i ? Way.t('start') : odd < 0 || i < odd ? Way.t('from', { x: spell(s.from) }) : ''}`; });
    if (odd < 0) { sum.textContent = spell(all[n - 1].from); if (all.every((s, i) => !i || s.gap > 0)) all.forEach((s, i) => stops[i].style.setProperty('--leg', s.part)); }
    else { sum.parentElement.remove(); if (location.protocol === 'file:' || /[?&]check\b/.test(location.search)) { const p = document.createElement('p'); p.className = 'unread'; p.textContent = Way.t('unread', { l: $('h3', stops[odd]).textContent }); document.body.prepend(p); } }
  }
  // the traveller from above, facing the way it goes: its outline, the lines inside, and what it stands on
  const foot = 'q7-3 11 0 4 3.5 0 7-4 3-11 .5-3-4 0-7.5zm-4 0h-3q-4 0-4 3.5t4 3.5h3z', [shape, inner = '', ground = shape] = { road: ['M-17-8q0-3 3-3h26q6 0 6 6v10q0 6-6 6h-26q-3 0-3-3z', 'M8-8q4 8 0 16M-12-7v14'], path: [`M-1-10${foot}M1 3${foot}`, '', 'M-20 0a20 20 0 1 0 40 0 20 20 0 1 0-40 0z'], water: ['M-16-8h16q12 1 19 8-7 7-19 8h-16z', 'M-8-7v14M2-6v12'], wire: ['M-1.5-2v8h-9.5v12q0 5 5 5h12q5 0 5-5v-12h-9.5v-8z', 'M-11 13h22'] }[kind];
  root.insertAdjacentHTML('afterbegin', `<svg class="map" aria-hidden="true"><path class="land"/><path class="base"/><path class="bed"/><path class="line"/><path class="mid"/><g></g><g class="who"><path class="halo" d="${ground}"/><path d="${shape}"/><path class="in" d="${inner}"/></g></svg>`);
  const map = $('.map', root), [land, base, bed, line, mid] = $$('path', map), [dots, man] = $$('g', map), set = (el, d) => el.setAttribute('d', d);
  let ys = [], part = [], length = 0, size = '', tl = null, now = -1, dot = 15;

  function road() {
    const W = root.clientWidth, C = W / 2, top = root.getBoundingClientRect().top, big = wide.matches, g = parseFloat(getComputedStyle($('h2', root)).marginInlineStart), room = W - (big ? 130 : g + 8), X = x => (Way.rtl ? W - x : x).toFixed(1), p = [], ends = [];
    const box = el => { const r = el.getBoundingClientRect(); return { a: r.top - top, b: r.bottom - top, m: (r.top + r.bottom) / 2 - top }; }, own = stops.map(el => box($('.stop', el))), ny = stops.map(el => box($('.time', el) || $('h3', el)).m), side = i => big && i % 2 ? -1 : 1, nx = i => big ? C - 48 * side(i) : g + 14;
    // points with a direction, joined by curves. A lane crosses the page, a little downhill and never quite straight
    const add = (x, y, a, b) => p.push([x, y, a, b]), curve = list => list.map(([x, y, a, b], i) => { if (!i) return `M${X(x)} ${y.toFixed(1)}`; const [u, v, c, e] = list[i - 1], k = (s, t) => .55 * (Math.abs((x - u) * s) + Math.abs((y - v) * t)), q = k(c, e), w = k(a, b); return `C${X(u + c * q)} ${(v + e * q).toFixed(1)} ${X(x - a * w)} ${(y - b * w).toFixed(1)} ${X(x)} ${y.toFixed(1)}`; }).join('');
    const lane = (x1, x2, y, r1, r2) => { const far = Math.abs(x2 - x1), s = Math.sign(x2 - x1), t = Math.min(9, far * .03); add(x1 + s * r1, y - t, s, .1); if (far > 420) add((x1 + x2) / 2, y + (p.length % 2 ? 7 : -7), s, .04); add(x2 - s * r2, y + t, s, .1); };
    const stop = i => { add(nx(i), ny[i], 0, 1); ends.push(p.length); };
    // it leaves the first screen under the picture
    const pic = $('.hero .pic')?.getBoundingClientRect(), px = pic ? pic.left + pic.width / 2 : 0, sx = big ? clamp(Way.rtl ? W - px : px, C + 120, room) : room; add(sx, -30, 0, 1); lane(sx, nx(0), Math.max(own[0].a - 46, 60), 60, 46); stop(0);
    for (let i = 1; i < n; i++) {
      const s = side(i - 1), T = own[i - 1].b, gap = own[i].a - T, label = $('.leg', stops[i]), two = big && gap > 400, y0 = T + gap * (two ? .16 : .21), step = gap * (two ? .35 : .58), r = Math.min(step * .52, 150);
      // the longer the way, the wider the bend, but always wide enough for the words in it
      const reach = Math.min(C - 130, Math.max(Math.min(C - 130, 660) * (.68 + .32 * stops[i].style.getPropertyValue('--leg')), (label?.offsetWidth || 0) + 170)), out = [big ? C + s * reach : room - i % 2 * 14, ...two ? [C - s * reach * .62] : []];
      let from = nx(i - 1); add(from - s * 12, (ny[i - 1] + T) / 2, 0, 1); add(from, T - 4, 0, 1); out.forEach((x, b) => { lane(from, x, y0 + step * b, b ? r : 46, r); add(x, y0 + step * (b + .5), 0, 1); from = x; });
      if (label) label.style.top = `${y0 + step / 2 - box(stops[i]).a}px`; lane(from, nx(i), y0 + step * out.length, r, 46); stop(i);
    }
    const d = curve(p); part = [0, ...ends.map(m => { set(base, curve(p.slice(0, m))); return base.getTotalLength(); })]; length = part[n]; part = part.map(l => l / length); ys = [0, ...ny]; dot = big ? 19 : 15;
    // the other ground runs on to the edge after the road has ended
    const ex = nx(n - 1), low = !big ? box(stops[n - 1]).b : side(n - 1) > 0 ? own[n - 1].b : ny[n - 1] + 90; add(ex, low, 0, 1); add(ex + 90, low + 50, 1, .1); add(W + 20, low + 64, 1, 0); set(land, `${curve(p)}L${X(W + 20)} -40L${X(sx)} -40z`);
    let drawn = d; if (kind === 'water') { let a = base.getPointAtLength(0), k = 10; drawn = `M${a.x} ${a.y}`; for (let l = 14; l <= length; l += 14, k = -k) { const b = base.getPointAtLength(l), u = Math.hypot(b.x - a.x, b.y - a.y) || 1; drawn += `Q${((a.x + b.x) / 2 - (b.y - a.y) / u * k).toFixed(1)} ${((a.y + b.y) / 2 + (b.x - a.x) / u * k).toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`; a = b; } }
    set(bed, drawn); set(line, drawn); if (kind === 'road') set(mid, d); if (kind === 'path') bed.style.strokeDasharray = `0 ${dot}`; else { line.setAttribute('pathLength', 1); line.style.strokeDasharray = '1 2'; }
    dots.innerHTML = ny.map((y, i) => `<circle cx="${X(nx(i))}" cy="${y}" r="${(big ? 11 : 9) + (i === n - 1) * 4}"/>`).join(''); now = -1;
  }
  // the road up to here. Dots and dashes cannot be cut by an offset, so as many as fit are written out
  const show = f => { const fill = (a, b) => `${a} ${b} `.repeat(f * length / (a + b)) + '0 99999'; if (kind === 'path') line.style.strokeDasharray = fill(0, dot); else line.style.strokeDashoffset = 1 - f; if (kind === 'road') mid.style.strokeDasharray = fill(14, 14); };
  // how far one has read, counted in stops: 0 is the start of the road, 2.5 half way from the second to the third
  const read = jump => {
    const y = innerHeight * .55 - root.getBoundingClientRect().top; let p = 0; for (let i = 0; i < n; i++) if (y >= ys[i]) p = i + clamp((y - ys[i]) / (ys[i + 1] - ys[i])); if (Way.calm) p = Math.floor(p + .01);
    const k = Math.floor(p + .02); if (k !== now) { now = k; const [a, b] = stops[clamp(k - 1, 0, n - 2)].dataset.at.split('|'); stone.firstChild.textContent = a; stone.lastChild.textContent = b; stone.style.visibility = k < n ? '' : 'hidden'; [...dots.children].forEach((c, i) => c.classList.toggle('past', i < k)); }
    if (tl && !jump) return gsap.to(tl, { time: p, duration: .5, ease: 'power3.out', overwrite: true }); if (tl) { gsap.killTweensOf(tl); tl.time(p); } place(p);
  };
  // the traveller on the road of this moment, whatever moves him
  const place = p => {
    const i = Math.min(n - 1, Math.floor(p)), f = part[i] + (part[i + 1] - part[i]) * (p - i), a = base.getPointAtLength(f * length - 1), b = base.getPointAtLength(f * length + 1); show(f);
    man.setAttribute('transform', `translate(${b.x} ${b.y})rotate(${kind === 'wire' ? 0 : Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI})scale(${wide.matches ? 1.25 : 1})`);
  };
  // GSAP follows the scroll softly: one second for each leg. Add your own movement here: tl.to('#sun', { y: -40, duration: 1 }, 2) happens on the way to stop 3
  const ride = () => { tl = gsap.timeline({ paused: true, onUpdate: () => place(tl.time()) }).set({}, {}, n); };
  const fit = () => { const s = [root.clientWidth, root.clientHeight, ...stops.map(el => el.offsetTop)].join(); if (s === size) return; size = s; road(); read(true); };
  for (const m of $$('[data-crop]', root)) { const b = $('use', m).getBBox(); if (b.width) m.setAttribute('viewBox', `${b.x} ${b.y} ${b.width} ${b.height}`); }
  let ask = 0; const soon = () => { ask ||= requestAnimationFrame(() => { ask = 0; read(); }); }; addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon);
  fit(); new ResizeObserver(fit).observe(root); Way.letters(() => { size = ''; fit(); }); Way.near(root, async () => { if (await Way.gsap()) { ride(); read(true); } }, '900px');
  return { show(k, smooth) { const y = ys[[0, 1, Math.ceil(n / 2), n][k]] - innerHeight * (k > 2 ? .3 : .55) + 2; scrollTo({ top: k ? scrollY + root.getBoundingClientRect().top + y : 0, behavior: smooth ? 'smooth' : 'instant' }); if (!smooth) read(true); } };
});
