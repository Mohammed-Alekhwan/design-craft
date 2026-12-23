// cases: the slide on the ruler and the kind of job decide which one opens; every job also opens by hand. The place of the line and
// of the bars is given to the style sheet as shares of the ruler, so nothing has to be measured.
Way.define('cases', (root, data) => {
  const { $, $$ } = Way, jobs = $$('ol>li', root), range = $('#mind', root), out = $('output', root), kinds = $$('fieldset input', root), end = +range.max, price = li => +li.dataset.price, title = li => $('h2', li).textContent.trim(), list = matchMedia('(max-width: 999px)');
  let sum = 0, kind = '', told = false, run = 0;
  const names = jobs.map(li => { const h = $('h2', li), b = document.createElement('button'); b.type = 'button'; b.append(...h.childNodes); h.append(b);
    b.onclick = () => { open(li); if (list.matches) $('.job', li).scrollIntoView({ behavior: Way.calm ? 'auto' : 'smooth', block: 'start' }); };
    $('.btn', li).addEventListener('click', () => ask(li)); return b; });
  const ask = li => Way.order([Way.t('ask', { job: title(li), price: $('.name b', li).textContent, time: $('.price span', li).textContent }), told && Way.t('about', { n: Way.money(sum) })].filter(Boolean).join(' '), [$('.btn', li)]);
  function open(li) {
    jobs.forEach((x, i) => { x.classList.toggle('on', x === li); names[i].setAttribute('aria-expanded', x === li); });
    // how far it is from the amount, once the visitor has set one: until then the ruler shows an example, not a wish
    const d = price(li) - sum; $('.gap', li).textContent = told && Math.abs(d) >= .5 ? Way.t(d > 0 ? 'over' : 'under', { n: Way.money(Math.abs(d)) }) : ''; if (Way.info.whatsapp) ask(li);
  }
  function set(v) {
    sum = Way.clamp(v, 0, end); range.value = sum; root.style.setProperty('--at', sum / end); out.textContent = Way.money(sum);
    const of = jobs.filter(li => !kind || li.dataset.kind === kind), near = of.reduce((a, b) => Math.abs(price(b) - sum) < Math.abs(price(a) - sum) ? b : a); open(near); range.setAttribute('aria-valuetext', `${Way.money(sum)}. ${Way.t('nearest', { x: title(near) })}`); return near;
  }
  const pick = k => { kind = k; for (const r of kinds) r.checked = r.value === k; for (const li of jobs) li.classList.toggle('other', Boolean(k) && li.dataset.kind !== k); };
  range.oninput = () => { told = true; run++; set(+range.value); };
  $$('[data-by]', root).forEach(b => { b.onclick = () => { told = true; run++; const by = +b.dataset.by, s = Math.abs(by); set((by > 0 ? Math.floor(sum / s + 1e-6) + 1 : Math.ceil(sum / s - 1e-6) - 1) * s); Way.say(range.getAttribute('aria-valuetext')); }; });
  for (const r of kinds) r.onchange = () => { pick(r.value); Way.say(Way.t('nearest', { x: title(set(sum)) })); };
  const start = +range.value; set(start);
  // the slide moves by itself only when somebody asks to see how it works
  function glide(to) { const from = sum, t0 = performance.now(), me = ++run, step = t => { if (me !== run) return; const k = Math.min(1, (t - t0) / 700); set(from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
  return {
    show(k, smooth) {
      const all = kinds.map(r => r.value).filter(Boolean), some = k === 2 && all.length ? all.at(-1) : '', of = jobs.filter(li => !some || li.dataset.kind === some), li = k === 1 ? jobs[0] : k === 3 ? jobs.at(-1) : of[Math.min(1, of.length - 1)];
      pick(some); told = k > 0; const to = k ? Math.round(price(li) * (k === 1 ? 1.25 : k === 2 ? .92 : .97) / +range.step) * +range.step : start; scrollTo({ top: 0, behavior: smooth && !Way.calm ? 'smooth' : 'instant' });
      if (smooth && !Way.calm) glide(to); else { run++; set(to); }
    },
  };
});
