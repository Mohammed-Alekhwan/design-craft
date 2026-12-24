// set: one place on the shelf is in use, and what can stand there lies open below it. Every choice goes to five places at once: the shelf, its label,
// the total, the list, and the address (so that a set can be sent on, and Back undoes a choice).
Way.define('set', (root, x) => {
  const { $, $$, t } = Way, shelf = $('.shelf', root), tray = $('.tray', root), foot = $('.foot', root), big = $('.total b', foot), ids = x.places.map(p => p.id), at = (q, id) => $$(q, root).find(e => e.dataset.place === id), of = Object.fromEntries(x.places.map(p => [p.id, { ...p, place: at('.place', p.id), pick: at('.pick', p.id), row: at('.bill li', p.id) }]));
  let picks = { ...x.start }, open = null, last = null; const taken = id => of[id].options.find(o => o.id === picks[id]), sum = () => ids.reduce((n, id) => n + (taken(id)?.price || 0), 0) + (x.always || []).reduce((n, a) => n + a[1], 0);
  const link = (a, o) => { if (!a) return; a.hidden = !o?.link; if (o?.link) a.setAttribute('href', o.link); };

  function draw(changed = [], now) {
    for (const id of ids) {
      const { name, place, pick, row } = of[id], o = taken(id), price = o ? Way.money(o.price) : t('add');
      for (const p of $$('.pic', place)) { const on = p.dataset.id === picks[id]; if (on && p.hidden && !now && !Way.calm && changed.includes(id)) p.animate([{ opacity: 0, translate: '0 -14px' }, { opacity: 1, translate: '0 0' }], { duration: 260, easing: 'cubic-bezier(.2,.7,.3,1)' }); p.hidden = !on; }
      $('.label b', place).textContent = price; $('a', place).setAttribute('aria-label', `${name} ${price}${o ? `: ${o.name}` : ''}`);
      for (const r of $$('input', pick)) r.checked = r.value === picks[id];
      for (const n of $$('.now', pick)) n.classList.toggle('on', n.dataset.id === picks[id]);
      if (row) { row.hidden = !o; $('p b', row).textContent = o?.name || ''; $('.note', row).textContent = o?.note || ''; $('.sum', row).textContent = o ? Way.money(o.price) : ''; const a = $('.shop', row); link(a, o); a.setAttribute('aria-label', `${t('open')}: ${o?.name || ''}`); }
    }
    const all = Way.money(sum()); big.textContent = all; const end = $('.bill .all b', root); if (end) end.textContent = all; fit();
    const here = /^http/.test(location.protocol) ? `\n${location.origin}${location.pathname}${address()}` : '';
    Way.order([`${$('.brand')?.textContent || ''}: ${$('h1', root).textContent}`, ...ids.filter(taken).map(id => { const o = taken(id); return `${of[id].name}: ${o.name} · ${Way.money(o.price)}`; }), ...(x.always || []).map(a => `${a[0]} · ${Way.money(a[1])}`), `${t('total')}: ${all}`].join('\n') + here);
  }
  function use(id) { open = id; for (const k of ids) { of[k].pick.classList.toggle('on', k === id); const a = $('a', of[k].place); if (k === id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); } }

  // One scale for the whole shelf: the largest at which every board has room for what stands on it, a label never narrower than it can be read. It counts with
  // the largest piece of each place and keeps its width free, so that nothing else moves when one is swapped. The height a piece may have comes from the stylesheet, as the scroll margin
  // of the shelf. On a phone all pieces stay on one board as long as they lose no more than a quarter of their size; with very large letters two stand side by side.
  const asks = e => e.scrollWidth > e.clientWidth ? e.scrollWidth + 2 * parseFloat(getComputedStyle(e).paddingInlineStart) : e.offsetWidth;
  const ratio = p => { const e = p.firstElementChild; return +e.dataset.ratio || (e.naturalWidth ? e.naturalWidth / e.naturalHeight : e.getAttribute('width') / e.getAttribute('height') || 1); }, whole = (li, by) => Math.max(...$$('.pic:not(.gap)', li).map(p => by(p) * p.style.getPropertyValue('--tall')));
  function fit() {
    const boards = $$('.board', root), narrow = boards.length > 1 && innerWidth < 760, scale = rows => {
      const s = getComputedStyle(shelf), high = parseFloat(s.scrollMarginTop), gap = parseFloat(s.columnGap) || 0, wide = shelf.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
      return Math.min(...rows.map(row => {
        const need = row.map(li => [Math.max(parseFloat(getComputedStyle(li).minWidth) || 0, asks($('.label', li))), high * whole(li, ratio)]), fits = k => need.reduce((n, [least, w]) => n + Math.max(least, w * k), gap * (row.length - 1)) <= wide;
        if (fits(1)) return 1; let a = 0, b = 1; for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (fits(m)) a = m; else b = m; } return a;
      }));
    };
    const as = (...names) => { for (const n of ['one', 'tight', 'pairs']) shelf.classList.toggle(n, names.includes(n)); }, pairs = l => l.flatMap((e, i) => i % 2 ? [] : [l.slice(i, i + 2)]), every = boards.map(b => [...b.children]);
    let rows = [every.flat()]; as('one'); let k = scale(rows); if (narrow && k < .75) { rows = every; as(); k = scale(rows); if (k < .3) { as('tight'); k = scale(rows); } if (k < .3) { rows = every.flatMap(pairs); as('pairs'); k = scale(rows); } }
    shelf.style.setProperty('--s', Math.max(.2, k).toFixed(4)); for (const row of rows) { const top = Math.max(...row.map(li => whole(li, () => 1))); for (const li of row) { li.style.setProperty('--top', top); li.style.setProperty('--wide', k < .2 ? 0 : whole(li, ratio).toFixed(4)); } }
    // a bar that would leave no room to choose moves along with the page
    const bar = foot.offsetHeight, loose = bar > innerHeight * .3; foot.classList.toggle('loose', loose); document.documentElement.style.setProperty('--bar', `${loose ? 0 : bar}px`);
  }

  // Where shelf, choices and total are a little too high for the screen, the shelf gives way, whichever place is open. On a phone the bar with the address comes and
  // goes while one scrolls: there only a new width counts.
  let was = 0; const measure = () => {
    if (innerWidth === was && innerWidth < 760) return; was = innerWidth; shelf.style.removeProperty('--high'); tray.style.minHeight = ''; fit(); if (foot.classList.contains('loose')) return;
    const now = open, high = parseFloat(getComputedStyle(shelf).scrollMarginTop), least = innerWidth < 760 ? 104 : 150, talls = ids.map(id => { use(id); return tray.offsetHeight; }), tall = Math.max(...talls), low = Math.min(...talls); use(now);
    const over = (tray.getBoundingClientRect().top + scrollY + tall + foot.offsetHeight - innerHeight) / (shelf.classList.contains('one') || innerWidth > 759 ? 1 : 2); if (over > 0 && (innerWidth > 759 || high - over > least)) { shelf.style.setProperty('--high', `${Math.max(least, high - over)}px`); fit(); }
    // the total stays at the edge of the screen, also under a place with little to choose from
    const room = innerHeight - foot.offsetHeight - tray.getBoundingClientRect().top - scrollY - (innerWidth < 760 ? $('.set>.text').offsetHeight : 0); if (room > low && room - low < 160) tray.style.minHeight = `${room}px`;
  };

  const address = () => '#' + ids.map(id => `${encodeURIComponent(id)}=${encodeURIComponent(picks[id])}`).join('&');
  const keep = id => { if (location.protocol === 'about:' || Way.rest) return; try { history[last === id ? 'replaceState' : 'pushState'](null, '', address()); last = id; } catch { } };
  // The menu puts another place into the address (#set-list): the set then stays with that step of the history, for whoever comes back from the shop
  const told = h => { const q = new URLSearchParams(h.slice(1)); return ids.some(id => q.has(id)) && q; };
  function read() { const q = told(location.hash) || history.state?.set && told(history.state.set); if (!q && location.hash) return false; picks = { ...x.start }; if (q) for (const id of ids) if (q.has(id) && $$('input', of[id].pick).some(r => r.value === q.get(id) && !r.disabled)) picks[id] = q.get(id); return true; }
  addEventListener('hashchange', () => { if (Way.rest || !location.hash || told(location.hash) || history.state?.set) return; try { history.replaceState({ ...history.state, set: address() }, ''); } catch { } });
  addEventListener('popstate', () => { last = null; const was = { ...picks }; if (read()) draw(ids.filter(id => picks[id] !== was[id])); });

  root.addEventListener('change', e => { const id = e.target.name; if (!of[id]) return; picks[id] = e.target.value; keep(id); draw([id]); Way.say(`${taken(id)?.name || `${of[id].name}: ${t('none')}`}. ${t('total')}: ${Way.money(sum())}`); });
  root.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a) return; const id = a.closest('.place')?.dataset.place, to = 'list' in a.dataset && $('.bill', root); if (!id && !to) return; e.preventDefault(); e.stopPropagation();
    if (to) { to.scrollIntoView({ behavior: Way.calm ? 'auto' : 'smooth' }); to.focus({ preventScroll: true }); return; }
    use(id); if (!e.detail) { ($('input:checked', of[id].pick) || $('input:not(:disabled)', of[id].pick)).focus(); return; }
    Way.say(t('swap', { x: of[id].name }));
    // what opened below the edge of the screen comes up, as far as the piece stays in view
    const under = tray.getBoundingClientRect().bottom - (foot.classList.contains('loose') ? innerHeight : foot.getBoundingClientRect().top); if (under > 0) scrollBy({ top: Math.min(under, Math.max(0, a.getBoundingClientRect().top - 8)), behavior: Way.calm ? 'instant' : 'smooth' });
  });
  if (!Way.rest) read(); use(ids.find(id => picks[id]) || ids[0]); draw([], true); measure(); const anew = () => { was = 0; measure(); }, eye = new ResizeObserver(() => requestAnimationFrame(anew)); Way.letters(anew); $$('.label .kind', shelf).forEach(e => eye.observe(e));
  // photos: once when what stands there has come, once when all are there
  for (const i of $$('.place img', root)) i.addEventListener('load', () => { if (!i.closest('.pic').hidden || document.readyState === 'complete') anew(); }); addEventListener('load', anew); addEventListener('resize', () => requestAnimationFrame(measure));
  return {
    // 1: another piece in the second place. 2: another one everywhere. 3: one place left empty
    show(k, smooth) {
      picks = { ...x.start }; const other = id => $$('input', of[id].pick).find(r => !r.disabled && r.value && r.value !== x.start[id])?.value ?? picks[id], loose = ids.filter(id => picks[id] && $$('input', of[id].pick).some(r => !r.value));
      if (k === 1) picks[ids[1]] = other(ids[1]); if (k === 2) for (const id of ids) picks[id] = other(id); if (k === 3 && loose.length) picks[loose[0]] = ''; use(k === 1 ? ids[1] : k === 2 ? ids.at(-1) : k === 3 && loose.length ? loose[0] : ids.find(id => picks[id]) || ids[0]); last = null; draw(ids, !smooth); scrollTo({ top: 0, behavior: 'instant' });
    },
  };
});
