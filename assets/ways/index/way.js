// index: pointing at a name, tabbing to it or tapping it brings its picture. On a wide screen one name is always in use and its
// picture stands on the side; on a narrow one it opens under the name and closes again.
// Letters, counts and places come from the names that stand in the page: take an <li> out or copy one there, and all of it follows.
Way.define('index', root => {
  const { $, $$ } = Way, items = $$('ol>li', root), wide = matchMedia('(min-width: 900px)'), nav = $('.tabs', root), sorts = $$('.sift input', root), row = li => $('.row', li), text = q => q.textContent.trim(), name = li => text($('h2', li)), top = q => q.getBoundingClientRect().top;
  const from = nav ? Way.marks(items.map(name), Way.info.locale) : [], tabs = from.map(m => { const a = document.createElement('a'); a.href = '#' + $('h2', items[m.i]).id; a.textContent = m.label; return a; }); nav?.replaceChildren(...tabs);
  const first = i => items.slice(from[i].i, from[i + 1]?.i).find(li => !li.hidden);      // the first name under a letter that the filter has left
  for (const s of sorts) { const n = items.filter(li => !s.value || li.dataset.sort === s.value).length, label = s.parentElement; $('b', label).textContent = Way.number(n); label.hidden = !n; }
  let now = null, wait = 0, due = null, dx = 0, dy = 0, last = 0; const aside = () => dx > dy * .25, rest = li => { due = li; clearTimeout(wait); if (li) wait = setTimeout(() => choose(li), 220); };
  const names = items.map(li => {
    const h = $('h2', li), b = document.createElement('button'), what = document.createElement('p'), r = row(li); b.type = 'button'; b.append(...h.childNodes); h.append(b); what.className = 'what'; what.setAttribute('aria-hidden', 'true'); what.textContent = name(li); $('figure', li).after(what);
    const a = $('.btn', li), want = Way.t('want', { x: [name(li), ...$$('.row p>*', li).map(p => p.lastChild?.data?.trim()).filter(Boolean)].join(' · ') }); if (a) { a.setAttribute('aria-label', `${text(a)}: ${name(li)}`); Way.send(a, want); a.addEventListener('click', () => Way.order(want, [])); }
    b.onclick = () => {
      if (wide.matches) { choose(li); Way.say($('.note', li)?.textContent.trim() || ''); } else {
        const y = top(r); choose(now === li ? null : li, true); scrollBy({ top: top(r) - y, behavior: 'instant' });
        // what opened below the edge of the screen comes up, as far as its name has room
        const under = now ? $('.more', li).getBoundingClientRect().bottom - (nav ? top(nav) : innerHeight) : 0; if (under > 0) scrollBy({ top: Math.min(under, top(r) - 8), behavior: Way.calm ? 'instant' : 'smooth' });
      }
      if ($('.order').hidden) for (const to of $$('.where [data-order]')) Way.send(to, now ? want : '');      // the button beside the address knows the chosen name too
    };
    b.onfocus = () => { if (wide.matches && b.matches(':focus-visible')) choose(li); };
    // on the way to the button on the side the pointer crosses other names: one of them counts only when the pointer rests there
    r.onpointerenter = e => { if (e.pointerType !== 'mouse' || !wide.matches) return; if (now && now !== li && aside()) rest(li); else choose(li); };
    r.onpointerleave = () => rest(null); return b;
  });
  root.addEventListener('pointermove', e => { const k = e.timeStamp - last < 100 ? .8 : 0; last = e.timeStamp; dx = dx * k + e.movementX * (Way.rtl ? -1 : 1); dy = dy * k + Math.abs(e.movementY); if (due && aside()) rest(due); }, { passive: true });
  // on a wide screen no name opens or closes: there is nothing to say about it
  function state() { names.forEach((b, i) => wide.matches ? b.removeAttribute('aria-expanded') : b.setAttribute('aria-expanded', items[i] === now)); }
  function choose(li, open) {
    if (li === now) return; now = li; for (const x of items) x.classList.toggle('on', x === li); state(); if (!li) return;
    if (open && !Way.calm) $('.more', li).animate([{ clipPath: 'inset(0 0 100%)' }, { clipPath: 'inset(0)' }], { duration: 240, easing: 'ease-out' }); mark();
  }
  // the names that stay glide to their new place, so one sees that they are the same ones
  function sift(k, smooth) {
    const seen = !smooth || Way.calm ? [] : items.filter(li => !li.hidden).map(li => [row(li), top(row(li))]); items.forEach(li => { li.hidden = Boolean(k) && li.dataset.sort !== k; });
    for (const s of sorts) s.checked = s.value === k; const left = items.filter(li => !li.hidden); left.forEach((li, i) => li.style.setProperty('--i', i + 3)); root.style.setProperty('--rows', left.length); if (!now || now.hidden) choose(left[0]);
    tabs.forEach((a, i) => { a.hidden = !first(i); });
    for (const [r, y] of seen) { const d = y - top(r); if (d && r.offsetHeight && Math.abs(d) < innerHeight * 2) r.animate([{ translate: `0 ${d}px` }, { translate: '0 0' }], { duration: 320, easing: 'cubic-bezier(.3,.7,.2,1)' }); }
    mark(); return left;
  }
  for (const s of sorts) s.onchange = () => { const left = sift(s.value, true); Way.say(Way.t('shown', { n: Way.number(left.length), all: Way.number(items.length) })); };
  // which letters one is at
  let raf = 0; function mark() { raf = 0; if (!tabs.length) return; const at = now && !now.hidden && row(now).getBoundingClientRect(), y = at && at.top > 0 && at.bottom < innerHeight ? at.top + 1 : innerHeight * .3; let k = 0; tabs.forEach((a, i) => { const li = first(i); if (li && top(row(li)) < y) k = i; else if (li && tabs[k].hidden) k = i; }); tabs.forEach((a, i) => i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }
  addEventListener('scroll', () => { raf ||= requestAnimationFrame(mark); }, { passive: true });
  tabs.forEach((a, i) => a.addEventListener('click', e => { const li = first(i); e.preventDefault(); e.stopPropagation(); $('button', li).focus({ preventScroll: true }); if (wide.matches) choose(li);
    // on a wide screen no further than the end of the list, or the picture on the side would leave with it
    scrollBy({ top: Math.min(top($('h2', li)) - 20, wide.matches ? root.getBoundingClientRect().bottom - innerHeight : Infinity), behavior: Way.calm ? 'instant' : 'smooth' }); }));
  // under a header of any height the button on the side stands on the first screen
  new ResizeObserver(() => root.style.setProperty('--top', root.offsetTop + 'px')).observe($('header') || root);
  wide.addEventListener('change', () => { if (!now) choose(items.find(li => !li.hidden)); state(); });
  state(); sift('');
  return {
    paper: true,
    show(k, smooth) {
      const n = items.length, left = sift(k === 2 && sorts[2] ? sorts[2].value : '', smooth); choose(k === 1 ? items[Math.min(4, n - 1)] : k === 2 ? left[Math.min(1, left.length - 1)] : k === 3 ? items[Math.round(n * .7)] : items[0]);
      scrollTo({ top: k === 3 ? scrollY + top(row(now)) - innerHeight * .42 : 0, behavior: smooth && !Way.calm ? 'smooth' : 'instant' }); if (!smooth) mark();
    },
  };
});
