// cases: the slide on the ruler and the kind of job decide which one opens; every job also opens by hand. The place of the line and
// of the jobs is given to the style sheet as shares of the ruler, so nothing has to be measured.
Way.define('cases', root => {
  const { $, $$ } = Way, jobs = $$('ol>li', root), range = $('#mind', root), out = $('output', root), kinds = $$('fieldset input', root), end = +range.max, cents = +range.dataset.cents, wish = () => Way.money(sum, cents), price = li => +li.dataset.price, title = li => $('h2', li).textContent.trim(), priced = li => `${title(li)} (${$('.name b', li).textContent})`, list = matchMedia('(max-width: 999px)');
  let sum = 0, kind = '', told = false, run = 0;
  const names = jobs.map(li => { const h = $('h2', li), b = document.createElement('button'); b.type = 'button'; b.append(...h.childNodes); h.append(b); if (kinds.length && li.dataset.kind) b.setAttribute('aria-label', `${title(li)} (${li.dataset.kind})`);
    b.onclick = () => { open(li); if (list.matches) $('.job', li).scrollIntoView({ behavior: Way.calm ? 'auto' : 'smooth', block: 'start' }); };
    $('.btn', li).addEventListener('click', () => Way.order(ask(li), [])); return b; });
  const ask = li => [Way.t('ask', { job: title(li), price: $('.name b', li).textContent, time: $('.price span', li).textContent }), told && Way.t('about', { n: wish() })].filter(Boolean).join(' ');
  function open(li) {
    jobs.forEach((x, i) => { x.classList.toggle('on', x === li); names[i].setAttribute('aria-expanded', x === li); });
    // how far it is from the amount, once the visitor has set one: until then the ruler shows an example, not a wish
    const d = price(li) - sum; $('.gap', li).textContent = told && Math.abs(d) >= .5 ? Way.t(d > 0 ? 'over' : 'under', { n: Way.money(Math.abs(d)) }) : ''; Way.send($('.btn', li), ask(li));
  }
  const nearest = v => jobs.filter(li => !kind || li.dataset.kind === kind).reduce((a, b) => Math.abs(price(b) - v) < Math.abs(price(a) - v) ? b : a);
  function set(v) {
    sum = Way.clamp(cents ? v : Math.round(v), 0, end); range.value = sum; root.style.setProperty('--at', sum / end); out.textContent = wish();
    const near = nearest(sum); open(near); range.setAttribute('aria-valuetext', `${wish()}. ${Way.t('nearest', { x: priced(near) })}`); return near;
  }
  const pick = k => { kind = k; for (const r of kinds) r.checked = r.value === k; for (const li of jobs) li.classList.toggle('other', Boolean(k) && li.dataset.kind !== k); };
  range.oninput = () => { told = true; run++; set(+range.value); };
  $$('[data-by]', root).forEach(b => { b.onclick = () => { told = true; run++; const by = +b.dataset.by, s = Math.abs(by); set((by > 0 ? Math.floor(sum / s + 1e-6) + 1 : Math.ceil(sum / s - 1e-6) - 1) * s); Way.say(range.getAttribute('aria-valuetext')); }; });
  for (const r of kinds) r.onchange = () => { pick(r.value); Way.say(Way.t('nearest', { x: priced(set(sum)) })); };
  const start = +range.value; set(start);
  // the slide moves by itself only when somebody asks to see how it works
  function glide(to) { const from = sum, t0 = performance.now(), me = ++run, step = t => { if (me !== run) return; const k = Math.min(1, (t - t0) / 700); set(from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
  return {
    paper: true,
    show(k, smooth) {
      // the smallest, one in between of another kind if there is one, the largest: three different jobs
      const ends = [jobs[0], jobs.at(-1)], mid = jobs.slice(1, -1), other = mid.filter(li => !ends.some(e => e.dataset.kind === li.dataset.kind)), some = other.length ? other : mid, li = k === 2 ? some[some.length >> 1] : ends[k === 3 ? 1 : 0];
      pick(k === 2 ? li.dataset.kind : ''); told = k > 0; const near = price(li) * [1, 1.25, .92, .97][k], to = k ? Math.round((nearest(near) === li ? near : price(li)) / +range.step) * +range.step : start; scrollTo({ top: 0, behavior: smooth && !Way.calm ? 'smooth' : 'instant' });
      if (smooth && !Way.calm) glide(to); else { run++; set(to); }
    },
  };
});
