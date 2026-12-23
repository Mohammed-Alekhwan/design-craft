// The owner's rule. way.mjs runs this same piece when it writes the page, so the first answer and every later one agree.
Way.rule = {
  name: o => [].concat(o)[0], price: o => [].concat(o)[1],
  first: x => Object.fromEntries(Object.entries(x.blanks).map(([k, b]) => [k, b.count ? b.start ?? b.count[0] : Math.max(0, b.pick.findIndex(o => Way.rule.name(o) === b.start))])),
  // a number brings the words that go with it: one room, 3 rooms, مكيفان
  form: (f, n, shown = Way.number(n)) => (f[new Intl.PluralRules(Way.info.locale).select(n)] || f.other).replace('{n}', shown),
  words: (b, v) => !b.count ? Way.rule.name(b.pick[v]) : v > b.count[1] && b.count[1] - b.count[0] < 20 ? b.more : Way.rule.form(b.forms, v),
  // a price or a time; its number and its sign never part
  worth: (x, n, cents) => (x.unit ? Way.rule.form(x.unit, n) : Way.money(n, cents)).replaceAll(' ', '\u00a0'),
  // what the answer is rounded to. Rounded to whole amounts it is written without decimals, also when the prices have them
  step: x => x.round || 10 ** -Way.info.cents,
  // a sign that follows the number stands once: 480 to 540 SAR, but £640 to £720
  range(x, a, b) { const { worth } = Way.rule, cents = x.round % 1 === 0 ? 0 : undefined; return a === b ? worth(x, a, cents) : Way.t('range', { a: x.unit ? Way.number(a) : /^\{n\}/.test(Way.info.money) ? Way.amount(a, cents) : worth(x, a, cents), b: worth(x, b, cents) }); },
  // an answer in words { say, why, action }, or { parts, sum, low, high }
  work(x, v) {
    const { name, price } = Way.rule, B = x.blanks, fits = (k, c) => B[k].count ? v[k] > (c.over ?? -Infinity) && v[k] < (c.under ?? Infinity) : [].concat(c).includes(name(B[k].pick[v[k]]));
    const word = (x.instead || []).find(r => Object.entries(r.if || {}).every(([k, c]) => fits(k, c))); if (word) return word;
    const parts = x.base ? [{ of: [], sum: x.base[1] }] : [];
    if (x.table) { const [a, b] = x.table.of.map(k => name(B[k].pick[v[k]])), m = x.table.amounts; parts.push({ of: x.table.of, sum: a === b ? x.table.same ?? m[a]?.[a] : m[a]?.[b] ?? m[b]?.[a] }); }
    for (const [k, b] of Object.entries(B)) { const one = b.count ? b.each : price(b.pick[v[k]]); if (one != null) parts.push({ of: [k], sum: one * (b.count ? v[k] : b.times ? v[b.times] : 1) }); }
    const sum = parts.reduce((s, p) => s + p.sum, 0), step = Way.rule.step(x), near = n => Math.round(n / step) * step, off = sum * (x.spread || 0) / 100;
    return { parts, sum, low: near(sum - off), high: near(sum + off) };
  },
  // one row of the price list: its name, its amount, and what the other choices would cost
  row(x, v, { of: [k, to], sum }) {
    const { name, price, worth, words, work } = Way.rule, b = x.blanks[to || k], now = b && words(b, v[to || k]), all = !k ? [] : to ? b.pick.map((o, i) => [name(o), work({ ...x, instead: [] }, { ...v, [to]: i }).parts.find(q => q.of[1]).sum]) : b.pick ? b.pick.filter(o => price(o) != null && !(x.instead || []).some(r => r.if && [].concat(r.if[k] || []).includes(name(o)))).map(o => [name(o), price(o)]) : [];
    return [worth(x, sum), !k ? x.base[0] : to ? Way.t('route', { a: words(x.blanks[k], v[k]), b: now }) : now, b?.count ? Way.t('each', { m: worth(x, b.each, Math.max(Way.info.cents, String(b.each).split('.')[1]?.length || 0)) }) : all.filter(q => q[0] !== now).map(q => q[0] + '\u00a0' + worth(x, q[1])).join(Way.t('comma'))];
  },
};

Way.define('answer', (root, x) => {
  const { $, $$, t, rule } = Way, B = x.blanks, keys = Object.keys(B), first = rule.first(x), v = { ...first }, at = k => $(`[data-b="${k}"]`, root), words = k => rule.words(B[k], v[k]);
  const out = $('.sum', root), text = $('.told .text', root), fine = $('.fine', root), hint = $('.hint', root), go = $('.told .btn', root), made = $('.made', root), rows = made && $$('li', made), usual = [text, go, hint].map(e => e.textContent), leads = $('.where .btn')?.getAttribute('href') || '#where';
  let now = null, run = 0, from = null;

  // the largest letters that fit: as wide as the page, as high as the first screen leaves room for. The sentence gives way
  // where the answer would come out no larger than it, or where a blank would break into two lines. On a phone the menu and the
  // picture give way before it gets small, and it never gets smaller than the text; where nothing fits, the lowest one counts
  function fit() {
    const px = (e, p) => parseFloat(getComputedStyle(e)[p]), high = q => $(q).offsetHeight, big = $('.big', root), box = out.parentElement, phone = innerWidth < 700; let best;
    const lines = phone && out.textContent.length > 26 ? 3 : 2, more = out.classList.contains('word') ? 1.1 : 1.4, broken = e => { const r = [...e.getClientRects()]; return r.at(-1)?.top - r[0]?.top > r[0]?.height / 2; };
    for (const tight of phone ? [false, true] : [false]) {
      root.classList.toggle('tight', tight); const head = high('.desk header'), rest = head + high('.low') + px(box, 'paddingTop') + px(box, 'paddingBottom') + px(box, 'rowGap'); root.style.setProperty('--head', head + 'px');
      for (const less of [1.3, 1.15, 1, .9, .8, .7]) {
      big.style.setProperty('--less', less); if (best && px(big, 'fontSize') < px(root, 'fontSize')) break; const free = innerHeight - rest - high('.ask'), most = Way.clamp(free, 74, innerHeight * .5), size = m => { out.style.fontSize = Way.rem(m); return out.scrollHeight <= Math.min(most, px(out, 'lineHeight') * (lines + .7)) && out.scrollWidth <= out.clientWidth; };
      let a = 24, b = 640; for (let i = 0; i < 12; i++) { const m = (a + b) / 2; size(m) ? a = m : b = m; } size(a);
      if (free > 74 && a > px(big, 'fontSize') * more && (less <= 1 || big.offsetHeight < innerHeight * .26) && !$$('.is', big).some(broken)) return; if (!best || high('.ask') < best[2] - 2) best = [less, a, high('.ask')];
      }
    }
    big.style.setProperty('--less', best[0]); out.style.fontSize = Way.rem(best[1]);
  }
  function draw(changed, still) {
    const r = rule.work(x, v), was = from || now, both = was && !was.say && !r.say, d = changed && both ? +(r.sum - was.sum).toFixed(3) : 0; now = r; cancelAnimationFrame(run);
    for (const k of keys) {
      const f = $('input', at(k)); if (!f) { $('.is', at(k)).textContent = words(k); continue; }
      if (document.activeElement !== f) f.value = Way.number(v[k]); f.style.width = Math.max(1, f.value.length) + .4 + 'ch'; [f.previousSibling.textContent, f.nextSibling.textContent = ''] = rule.form(B[k].forms, v[k], '\n').split('\n');
    }
    const line = out.textContent = r.say || rule.range(x, r.low, r.high); out.classList.toggle('word', !!r.say); fine.hidden = !!r.say;
    text.textContent = r.say ? r.why || '' : usual[0]; go.textContent = r.action || usual[1]; go.dataset.to = r.link || leads; hint.textContent = d ? t(d > 0 ? 'more' : 'less', { w: words(changed), m: rule.worth(x, Math.abs(d)) }) : changed && both ? t('same', { w: words(changed) }) : usual[2]; hint.classList.toggle('moved', !!d); fit();
    // the numbers run to their new place, so that one sees which way it went
    if (d && !still && !Way.calm) { const t0 = performance.now(), step = rule.step(x), mid = (a, b, e) => Math.round((a + (b - a) * e) / step) * step, tick = n => { const p = Way.clamp((n - t0) / 420), e = 1 - (1 - p) ** 3; out.textContent = p < 1 ? rule.range(x, mid(was.low, r.low, e), mid(was.high, r.high, e)) : line; if (p < 1) run = requestAnimationFrame(tick); }; run = requestAnimationFrame(tick); }
    if (changed) Way.say(`${line}. ${r.say ? r.why || '' : hint.textContent}`);
    if (made) {      // the parts of the sum below: each row shows your line of the price list
      if (!r.say) r.parts.forEach((p, i) => rule.row(x, v, p).forEach((s, j) => { const e = $(['.d', '.is', 'p'][j], rows[i]); if (e) e.textContent = s; }));
      $('.total', made).textContent = r.say ? [r.say, r.why].filter(Boolean).join('. ') : t(r.low === r.high ? 'even' : 'total', { s: rule.worth(x, r.sum), p: Way.number(x.spread || 0) }); $('ul', made).hidden = !!r.say;
    }
    Way.order([root.dataset.say.replace(/\{(\w+)\}/g, (m, k) => words(k)), t('says', { a: line }) + (r.say || !x.asof ? '' : ' ' + fine.dataset.date), x.ask].filter(Boolean).join('\n'));
  }

  $('.ask', root).addEventListener('submit', e => e.preventDefault());
  for (const k of keys) {
    const s = $('select', at(k)), f = $('input', at(k)), [least, top] = B[k].count || [];
    if (s) { s.value = v[k]; s.onchange = () => { v[k] = +s.value; draw(k); }; continue; }
    const read = () => Math.round(Way.read(f.value)), use = n => { if (n !== v[k]) { v[k] = n; draw(k); } };
    f.oninput = () => { const n = read(); if (n >= least && n <= top) use(n); }; f.onfocus = () => { from = now; f.select(); }; f.onblur = () => { use(Way.clamp(read() || least, least, B[k].more ? 1e6 : top)); f.value = Way.number(v[k]); from = null; };
  }
  let w = 0; addEventListener('resize', () => { if (innerWidth !== w || w > 900) { w = innerWidth; fit(); } }); Way.letters(fit); draw(null, true);
  // somebody who enlarges the letters gets a number that still fits
  new ResizeObserver(fit).observe($('.low', root));

  // moments: a dearer choice, what it is made of, an answer in words
  const set = (o, k, still) => { Object.assign(v, first, o); for (const q of keys) { const s = $('select', at(q)); if (s) s.value = v[q]; } draw(k, still); };
  const dear = keys.filter(k => B[k].pick?.some(rule.price)).pop() ?? keys.at(-1), top = B[dear].count ? B[dear].count[1] : B[dear].pick.reduce((m, o, i) => (rule.price(o) ?? 0) > (rule.price(B[dear].pick[m]) ?? 0) ? i : m, 0);
  const word = Object.entries((x.instead || []).find(r => r.if)?.if || {}).map(([k, c]) => [k, B[k].count ? c.over != null ? c.over + 1 : c.under - 1 : B[k].pick.findIndex(o => rule.name(o) === [].concat(c)[0])]);
  return { show(k, smooth) { set({}, null, true); if (k === 1 || k === 2) set({ [dear]: top }, dear, !smooth); if (k === 3 && word.length) set(Object.fromEntries(word), word[0][0], !smooth); scrollTo({ top: k === 2 && made ? made.getBoundingClientRect().top + scrollY : 0, behavior: smooth ? 'smooth' : 'instant' }); } };
});
