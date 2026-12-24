// The owner's rule. way.mjs runs this same piece when it writes the page, so the first answer and every later one agree.
Way.rule = {
  name: o => [].concat(o)[0], price: o => [].concat(o)[1],
  first: x => Object.fromEntries(Object.entries(x.blanks).map(([k, b]) => [k, b.count ? b.start ?? b.count[0] : Math.max(0, b.pick.findIndex(o => Way.rule.name(o) === b.start))])),
  // a number brings the words that go with it: one room, 3 rooms, مكيفان
  form: (f, n, shown = Way.number(n)) => (f[new Intl.PluralRules(Way.info.locale).select(n)] || f.other).replace('{n}', shown),
  words: (b, v) => !b.count ? Way.rule.name(b.pick[v]) : v > b.count[1] && b.count[1] - b.count[0] < 20 ? b.more : Way.rule.form(b.forms, v, v >= 0 ? undefined : '…'),
  // the words before and after a number that is typed; "one room" has no place for it
  beside: (f, n) => { const s = Way.rule.form(f, n, '{n}'); return (s.includes('{n}') ? s : f.other).split('{n}'); },
  // the choices of a blank; of a number its ends, one beyond, and both sides of every "over" and "under"
  values(x, k) { const b = x.blanks[k], [least, top] = b.count || []; return b.pick?.map((o, i) => i) || [...new Set([top, least, top + 1, ...(x.instead || []).flatMap(({ if: { [k]: c } = {} }) => [c?.over, c?.over + 1, c?.under - 1, c?.under])])].filter(n => n >= least && (n <= top || b.more)); },
  fits: (b, v, c) => b.count ? v > (c.over ?? -Infinity) && v < (c.under ?? Infinity) : [].concat(c).includes(Way.rule.name(b.pick[v])),
  // a price or a time, to the smallest coin; its number and its sign never part
  worth: (x, n, cents = Way.info.cents) => (x.unit ? Way.rule.form(x.unit, n) : Way.money(n, cents)).replaceAll(' ', '\u00a0'),
  // what the answer is rounded to. Rounded to whole amounts it is written without decimals, also when the prices have them
  step: x => x.round || (x.unit ? 1 : 10 ** -Way.info.cents), near: (n, step) => +(Math.round((n / step).toFixed(6)) * step).toFixed(6),
  // a sign that follows the number stands once: 480 to 540 SAR, but £640 to £720
  range(x, a, b) { const { worth } = Way.rule, cents = x.round % 1 === 0 ? 0 : undefined; return a === b ? worth(x, a, cents) : Way.t('range', { a: x.unit ? Way.number(a) : /^\{n\}/.test(Way.info.money) ? Way.amount(a, cents) : worth(x, a, cents), b: worth(x, b, cents) }); },
  date: x => x.asof ? Way.t('asof', { d: new Intl.DateTimeFormat(Way.info.locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(x.asof)) }) : '',
  // The line under the answer. Where every answer is in words, "text" stands in for a missing "why"; beside prices it would speak of one that is not there
  why: (x, r, text) => !r.say ? text : r.why ?? (x.instead?.some(q => !q.if) ? text : ''),
  // the word "example" stands beside every price, and beside an answer in words that has a figure
  marked: (x, r, text) => Boolean(r.say ? r.example ?? (x.example && /[\d\u0660-\u0669\u06f0-\u06f9]/.test(text)) : x.example),
  // an answer in words { say, why, action }, or { parts, sum, low, high }. Each part is rounded as it is shown: the rows add up to the sum
  work(x, v) {
    const { name, price, fits, near } = Way.rule, B = x.blanks, coin = x.unit ? .001 : 10 ** -Way.info.cents;
    const word = (x.instead || []).find(r => Object.entries(r.if || {}).every(([k, c]) => fits(B[k], v[k], c))); if (word) return word;
    // a number outside the rule gets no price: the answer says which ones there are
    const out = Object.entries(B).find(([k, b]) => b.count && !(v[k] >= b.count[0] && (b.more || v[k] <= b.count[1])))?.[1]; if (out) return { say: Way.t('limit', { w: out.label, a: Way.number(out.count[0]), b: Way.number(out.count[1]) }) };
    const parts = x.base ? [{ of: [], sum: x.base[1] }] : [];
    if (x.table) { const [a, b] = x.table.of.map(k => name(B[k].pick[v[k]])), m = x.table.amounts; parts.push({ of: x.table.of, sum: a === b ? x.table.same ?? m[a]?.[a] : m[a]?.[b] ?? m[b]?.[a] }); }
    for (const [k, b] of Object.entries(B)) { const one = b.count ? b.each : price(b.pick[v[k]]); if (one != null || b.pick?.some(o => price(o) != null)) parts.push({ of: [k], sum: near(one * (b.count ? v[k] : b.times ? v[b.times] : 1), coin) }); }
    const sum = near(parts.reduce((s, p) => s + p.sum, 0), coin), step = Way.rule.step(x), off = sum * (x.spread || 0) / 100;
    return { parts, sum, low: near(sum - off, step), high: near(sum + off, step) };
  },
  // every answer one change away from the start: first those the lines of "instead" ask for, then blank by blank from the last
  around(x) {
    const { first, work, values, fits, range } = Way.rule, B = x.blanks, see = o => { const v = { ...first(x), ...o }, r = work(x, v); return { k: Object.keys(o)[0], v, r, line: r.say || range(x, r.low, r.high) }; };
    return [...(x.instead || []).filter(q => q.if).map(q => Object.fromEntries(Object.entries(q.if).map(([k, c]) => [k, values(x, k).find(v => fits(B[k], v, c))]))), ...Object.keys(B).reverse().flatMap(k => values(x, k).map(q => ({ [k]: q })))].map(see);
  },
  total: (x, { sum, low, high }) => Way.t(low !== high ? 'total' : low === sum ? 'even' : 'near', { s: Way.rule.worth(x, sum), r: Way.rule.range(x, low, low), p: Way.number(x.spread || 0) }),
  // one row of the price list: its amount, its name, and what each other choice would cost for as many
  row(x, v, { of: [k, to], sum }) {
    const { name, price, worth, words, work } = Way.rule, b = x.blanks[to || k], now = b && words(b, v[to || k]), all = !k ? [] : to ? b.pick.map((o, i) => [name(o), work({ ...x, instead: [] }, { ...v, [to]: i }).parts.find(q => q.of[1]).sum]) : b.pick ? b.pick.filter(o => price(o) != null && !(x.instead || []).some(r => r.if && !Object.keys(r.if)[1] && [].concat(r.if[k] || []).includes(name(o)))).map(o => [name(o), price(o) * (b.times ? v[b.times] : 1)]) : [];
    const other = all.filter(q => q[0] !== now); return [worth(x, sum), !k ? x.base[0] : to ? Way.t('route', { a: words(x.blanks[k], v[k]), b: now }) : now, ...b?.count ? [Way.t('each', { m: worth(x, b.each, Math.max(Way.info.cents, String(b.each).split('.')[1]?.length || 0)) })] : other.map((q, i) => q[0] + ' ' + worth(x, q[1]) + (other[i + 1] ? Way.t('comma').trim() : ''))];
  },
};

Way.define('answer', (root, x) => {
  const { $, $$, t, rule } = Way, B = x.blanks, keys = Object.keys(B), first = rule.first(x), v = { ...first }, at = k => $(`[data-b="${k}"]`, root), words = k => rule.words(B[k], v[k]);
  const out = $('.sum', root), text = $('.told .text', root), fine = $('.fine', root), ex = $('.ex', fine), hint = $('.hint', root), go = $('.told .btn', root), made = $('.made', root), rows = $$('.parts li', root), leads = $('.where .btn')?.getAttribute('href') || '#where';
  // a page that opens with an answer in words keeps the usual text and button in data-text and data-act
  const usual = [root.dataset.text ?? text.textContent, root.dataset.act ?? go.textContent, hint.textContent];
  let now = null, run = 0, from = null, wide, high, small, below, tight, less, moved = false;

  // The largest letters that fit: as wide as the page, as high as the first screen leaves room for. The sentence gives way where the
  // answer would come out no larger than it, or where a blank would break into two lines, and never gets smaller than the text. Where the
  // window is small, the picture and a menu in a row of its own go first ("tight"), and stay away until the window changes: only the
  // words move while somebody chooses. Where nothing fits, the lowest one counts
  const px = (e, p) => parseFloat(getComputedStyle(e)[p]), tall = q => $(q).offsetHeight, big = $('.big', root), box = out.parentElement, menu = $('.desk header nav');
  // these letters for the sentence, and the largest for the answer: is it "more" times as large?
  function size(slim, to, more) {
    root.classList.toggle('tight', slim); root.classList.toggle('bare', slim && below); big.style.setProperty('--less', less = to); const head = tall('.desk header'), lines = small && out.textContent.length > 26 ? 3 : 2, least = Math.min(74, high * .16); root.style.setProperty('--head', head + 'px');
    const free = high - head - tall('.ask') - tall('.low') - px(box, 'paddingTop') - px(box, 'paddingBottom') - px(box, 'rowGap'), most = Way.clamp(free, least, high * .5), broken = e => { const r = [...e.getClientRects()]; return r.at(-1)?.top - r[0]?.top > r[0]?.height / 2; };
    let a = 24, b = 640; for (let i = 0; i < 13; i++) { const m = i < 12 ? (a + b) / 2 : a; out.style.fontSize = Way.rem(m); out.scrollHeight <= Math.min(most, px(out, 'lineHeight') * (lines + .7)) && out.scrollWidth <= out.clientWidth ? a = m : b = m; }
    return free > least && a > px(big, 'fontSize') * more && (to <= 1 || big.offsetHeight < high * .26) && !$$('.is', big).some(broken);
  }
  function fit(anew) {
    if (anew) { wide = innerWidth; high = innerHeight; small = wide < 700 || high < 500; tight = false; root.classList.remove('tight', 'bare'); below = !!menu && menu.offsetTop >= menu.previousElementSibling.offsetTop + menu.previousElementSibling.offsetHeight; }
    // while a number is typed, the field stays under the finger
    if (!anew && document.activeElement?.onblur && size(tight, less, 1)) return;
    let best; for (const slim of small && !tight ? [false, true] : [tight]) for (const to of [1.3, 1.15, 1, .9, .8, .7, .6, .5, .4]) {
      big.style.setProperty('--less', to); if (best && px(big, 'fontSize') < px(root, 'fontSize') || small && !slim && to < .6) break;
      if (size(slim, to, out.classList.contains('word') ? 1.1 : small ? 1.4 : 1.75)) { tight = slim; return; } const all = tall('.desk header') + tall('.ask'); if (!best || all < best[2] - 2) best = [slim, to, all];
    }
    size(tight = best[0], best[1]);
  }
  // A number on its way, such as the 1 of 125, has no answer yet. The hint says what can be typed, and nothing moves
  function wait(f, b) {
    cancelAnimationFrame(run); if (out.textContent !== '...') { out.style.minHeight = Way.rem(out.offsetHeight); out.textContent = '...'; } f.style.width = Math.max(1, f.value.length) + .4 + 'ch';
    hint.textContent = t('limit', { w: b.label, a: Way.number(b.count[0]), b: Way.number(b.count[1]) }); hint.classList.add('moved'); Way.say(hint.textContent);
  }
  function draw(changed, still) {
    const r = rule.work(x, v), was = from || now, both = was && !was.say && !r.say, d = changed && both ? +(r.sum - was.sum).toFixed(3) : 0; now = r; moved ||= !!changed; cancelAnimationFrame(run); out.style.minHeight = '';
    for (const k of keys) {
      const f = $('input', at(k)); if (!f) { $('.is', at(k)).textContent = words(k); continue; }
      if (document.activeElement !== f) f.value = Way.number(v[k]); f.style.width = Math.max(1, f.value.length) + .4 + 'ch'; [f.previousSibling.textContent, f.nextSibling.textContent] = rule.beside(B[k].forms, v[k]);
    }
    const line = out.textContent = r.say || rule.range(x, r.low, r.high); out.classList.toggle('word', !!r.say); $('span', fine).textContent = r.say ? '' : [x.spread ? t('about') : '', rule.date(x)].filter(Boolean).join(' ');
    text.textContent = rule.why(x, r, usual[0]); const marked = rule.marked(x, r, line + text.textContent); if (ex) ex.hidden = !marked; fine.hidden = !!r.say && !marked;
    go.textContent = r.action || usual[1]; go.dataset.to = r.link || leads; hint.textContent = d ? t(d > 0 ? 'more' : 'less', { w: words(changed), m: rule.worth(x, Math.abs(d)) }) : changed && both ? t('same', { w: words(changed) }) : usual[2]; hint.classList.toggle('moved', !!d); fit(!changed);
    // the numbers run to their new place, so that one sees which way it went
    if (d && !still && !Way.calm) { const t0 = performance.now(), step = rule.step(x), mid = (a, b, e) => rule.near(a + (b - a) * e, step), tick = n => { const p = Way.clamp((n - t0) / 420), e = 1 - (1 - p) ** 3; out.textContent = p < 1 ? rule.range(x, mid(was.low, r.low, e), mid(was.high, r.high, e)) : line; if (p < 1) run = requestAnimationFrame(tick); }; run = requestAnimationFrame(tick); }
    if (changed) Way.say(`${line}. ${r.say ? text.textContent : hint.textContent}`);
    if (rows.length) {      // the parts of the sum below: each row shows your line of the price list. Beside an answer in words they are gone
      if (!r.say) { r.parts.forEach((p, i) => { const row = rule.row(x, v, p); row.forEach((s, j) => { $$('.d,.is,p span', rows[i])[j].textContent = s; }); $('.hear', rows[i]).textContent = row[0]; }); $('.total', made).textContent = rule.total(x, r); }
      made.classList.toggle('worded', !!r.say); made.hidden = !!r.say && !$('.words', made);
    }
    Way.order([root.dataset.say.replace(/\{([^\s{}&<>"]+)\}/g, (m, k) => words(k)), t('says', { a: line.replace(/[\s.!]+$/, '') }) + (r.say ? '' : ' ' + rule.date(x)), r.ask ?? x.ask].filter(Boolean).join('\n'));
  }

  // Enter takes a typed number over, and on a phone puts the keyboard away, so that the answer can be seen
  $('.ask', root).addEventListener('submit', e => { e.preventDefault(); const f = document.activeElement; if (!f.onblur) return; f.onblur(); from = now; if (matchMedia('(pointer:coarse)').matches) f.blur(); });
  for (const k of keys) {
    const s = $('select', at(k)), f = $('input', at(k)); let last = v[k];
    if (s) { $('.is', at(k)).setAttribute('aria-hidden', 'true'); s.value = v[k]; s.onchange = () => { v[k] = +s.value; draw(k); }; continue; }
    // The answer always belongs to the number that stands there, also one that is too large. Only an empty field gets its last one back
    f.oninput = () => { const n = Way.read(f.value); v[k] = n === '' ? NaN : Math.round(n); v[k] >= B[k].count[0] ? draw(k) : wait(f, B[k]); }; f.onfocus = () => { from = now; last = v[k]; f.select(); };
    f.onblur = () => { if (isNaN(v[k])) v[k] = last; if (out.textContent === '...') draw(k); last = v[k]; from = null; f.value = Way.number(last); f.style.width = f.value.length + .4 + 'ch'; };
  }
  // the bars of a phone that come and go do not make the letters jump, and its keyboard does not make them small
  addEventListener('resize', () => { if (innerWidth !== wide || wide > 900 || Math.abs(innerHeight - high) > 150 && !root.contains(document.activeElement)) fit(true); }); Way.letters(() => fit(!moved)); draw(null, true);
  // somebody who enlarges the letters gets a number that still fits
  new ResizeObserver(() => fit()).observe($('.low', root));

  // Moments, chosen by their answers: a dearer price and what it is made of, then an answer in words. Where there is none, another answer
  const seen = rule.around(x), start = out.textContent, told = new Set([start]), priced = seen.filter(q => !q.r.say && q.line !== start), up = priced.filter(q => !(q.r.sum <= now.sum)), least = l => l.sort((a, b) => a.r.sum - b.r.sum)[0];
  const next = () => { const q = seen.find(q => q.r.say && !told.has(q.line)) || least(priced.filter(q => !told.has(q.line))); told.add(q?.line); return q; }, dear = up.filter(q => q.k === up[0].k).sort((a, b) => b.r.sum - a.r.sum)[0] || least([...priced]); told.add(dear?.line);
  const one = dear || next(), two = dear && rows.length ? dear : next() || seen.find(q => q.line === start && q.v[q.k] !== first[q.k]), moment = [null, one, two, next() || one];
  const set = (o, k, still) => { Object.assign(v, o); for (const q of keys) { const s = $('select', at(q)); if (s) s.value = v[q]; } draw(k, still); };
  return { show(k, smooth) { set(first, null, true); if (moment[k]) set(moment[k].v, moment[k].k, !smooth); scrollTo({ top: k === 2 && two && two === dear && rows.length ? made.getBoundingClientRect().top + scrollY : 0, behavior: smooth ? 'smooth' : 'instant' }); } };
});
