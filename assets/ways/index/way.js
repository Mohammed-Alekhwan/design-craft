// index: pointing at a name, tabbing to it or tapping it brings its picture. On a wide screen one name is always in use and its
// picture stands on the side; on a narrow one it opens under the name and closes again.
Way.define('index', root => {
  const { $, $$ } = Way, items = $$('ol>li', root), wide = matchMedia('(min-width: 900px)'), tabs = $$('.tabs a', root), sorts = $$('.sift input', root), row = li => $('.row', li), text = q => q.textContent.trim();
  let now = null, aside = false, wait = 0;
  const first = i => { let k = +tabs[i].hash.slice(6) - 1; const to = tabs[i + 1] ? +tabs[i + 1].hash.slice(6) - 1 : items.length; while (k < to && items[k].hidden) k++; return k < to ? items[k] : null; };      // the first name under a letter that the filter has left
  const names = items.map(li => {
    const h = $('h2', li), b = document.createElement('button'), r = row(li); b.type = 'button'; b.append(...h.childNodes); h.append(b);
    b.onclick = () => { if (wide.matches) return choose(li); const y = r.getBoundingClientRect().top; choose(now === li ? null : li, true); scrollBy({ top: r.getBoundingClientRect().top - y, behavior: 'instant' }); };
    b.onfocus = () => { if (wide.matches && b.matches(':focus-visible')) choose(li); };
    // on the way to the button on the side the pointer may cross other names: then it waits a moment
    r.onpointerenter = e => { if (e.pointerType !== 'mouse' || !wide.matches) return; clearTimeout(wait); if (aside && now) wait = setTimeout(() => choose(li), 220); else choose(li); };
    r.onpointerleave = () => clearTimeout(wait);
    $('.btn', li).addEventListener('click', () => ask(li)); return b;
  });
  root.addEventListener('pointermove', e => { aside = e.movementX * (Way.rtl ? -1 : 1) > Math.abs(e.movementY) * .8; }, { passive: true });
  function ask(li) { const p = $$('.row p>*', li).map(text).filter(Boolean); Way.order(Way.t('want', { x: [text($('h2', li)), ...p].join(' · ') }), [$('.btn', li)]); }
  function choose(li, open) {
    if (li === now) return; now = li; items.forEach((x, i) => { x.classList.toggle('on', x === li); names[i].setAttribute('aria-expanded', x === li); }); if (!li) return;
    if (Way.info.whatsapp) ask(li); if (open && !Way.calm) $('.more', li).animate([{ clipPath: 'inset(0 0 100%)' }, { clipPath: 'inset(0)' }], { duration: 240, easing: 'ease-out' }); mark();
  }
  // the names that stay glide to their new place, so one sees that they are the same ones
  function sift(k, smooth) {
    const seen = !smooth || Way.calm ? [] : items.filter(li => !li.hidden).map(li => [row(li), row(li).getBoundingClientRect().top]); items.forEach(li => { li.hidden = k !== '' && li.dataset.sort !== k; });
    for (const s of sorts) s.checked = s.value === k; const left = items.filter(li => !li.hidden); left.forEach((li, i) => li.style.setProperty('--i', i + 3)); if (!now || now.hidden) choose(left[0]);
    tabs.forEach((a, i) => { a.hidden = !first(i); });
    for (const [r, y] of seen) { const d = y - r.getBoundingClientRect().top; if (d && r.offsetHeight && Math.abs(d) < innerHeight * 2) r.animate([{ translate: `0 ${d}px` }, { translate: '0 0' }], { duration: 320, easing: 'cubic-bezier(.3,.7,.2,1)' }); }
    mark(); return left;
  }
  for (const s of sorts) s.onchange = () => { const left = sift(s.value, true); Way.say(Way.t('shown', { n: Way.number(left.length), all: Way.number(items.length) })); };
  // which letters one is at
  let raf = 0; function mark() { raf = 0; if (!tabs.length) return; const at = now && !now.hidden && row(now).getBoundingClientRect(), y = at && at.top > 0 && at.bottom < innerHeight ? at.top + 1 : innerHeight * .3; let k = 0; tabs.forEach((a, i) => { const li = first(i); if (li && row(li).getBoundingClientRect().top < y) k = i; else if (li && tabs[k].hidden) k = i; }); tabs.forEach((a, i) => i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }
  addEventListener('scroll', () => { raf ||= requestAnimationFrame(mark); }, { passive: true });
  tabs.forEach((a, i) => a.addEventListener('click', e => { const li = first(i); e.preventDefault(); e.stopPropagation(); $('button', li).focus({ preventScroll: true }); row(li).scrollIntoView({ behavior: Way.calm ? 'auto' : 'smooth' }); if (wide.matches) choose(li); }));
  wide.addEventListener('change', () => { if (!now) choose(items.find(li => !li.hidden)); });
  names.forEach(b => b.setAttribute('aria-expanded', 'false')); choose(items[0]); mark();
  return {
    show(k, smooth) {
      const n = items.length, left = sift(k === 2 && sorts[2] ? sorts[2].value : '', smooth); choose(k === 1 ? items[Math.min(4, n - 1)] : k === 2 ? left[Math.min(1, left.length - 1)] : k === 3 ? items[Math.round(n * .7)] : items[0]);
      scrollTo({ top: k === 3 ? scrollY + row(now).getBoundingClientRect().top - innerHeight * .42 : 0, behavior: smooth && !Way.calm ? 'smooth' : 'instant' }); if (!smooth) mark();
    },
  };
});
