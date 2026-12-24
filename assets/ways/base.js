// What every way shares. The page is complete without this file: it only makes it move and answer.
// A way registers itself: Way.define('story', (root, data) => ({ show(k, smooth) {} })). show(0..3) puts it into one of its
// moments; the previews take their pictures from that.
window.Way = (() => {
  const doc = document.documentElement, quiet = matchMedia('(prefers-reduced-motion: reduce)'), info = JSON.parse(document.getElementById('way-info')?.textContent || '{}'), $ = (q, el = document) => el.querySelector(q);
  const W = {
    info, rtl: doc.dir === 'rtl', rest: 'rest' in doc.dataset,      // rest: a small preview that only stands there
    get calm() { return quiet.matches; }, $, $$: (q, el = document) => [...el.querySelectorAll(q)],
    clamp: (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
    ...figures(info),      // t, number, amount, money, read
    // once the letters are there, and again when some arrive later. Safari says when letters start to come, but not when they are there (no
    // "loadingdone"): "ready", asked for while they come, tells it in every browser
    letters: fn => { const f = document.fonts, again = () => f.ready.then(() => fn()); if (!f) return; again(); f.addEventListener('loading', again); },
    rem: px => px / parseFloat(getComputedStyle(doc).fontSize) + 'rem',
    // No word of a heading is torn: its letters get smaller first, down to the size of the text. Call it for a heading whose words you changed.
    whole(list = W.$$('main :is(h1,h2,h3,.fact)')) {
      for (const el of list) {
        const s = el.style; if (el.clientWidth < 2 || el.closest('.sheet') || s.fontSize && !whole.has(el)) continue; whole.add(el); s.fontSize = s.maxWidth = s.hyphens = ''; s.overflowWrap = 'normal';
        const least = parseFloat(getComputedStyle(el.parentElement).fontSize); if (torn(el)) s.maxWidth = getComputedStyle(el).maxWidth;      // a width in em stays as wide as it was
        for (let px = parseFloat(getComputedStyle(el).fontSize); torn(el) && px > least;) s.fontSize = W.rem(px = Math.max(least, Math.min(px * .98, px * el.clientWidth / el.scrollWidth * .995)));
        s.overflowWrap = ''; if (torn(el)) s.hyphens = 'auto';
      }
    },
    // for people who listen: said once, after a short rest
    say(text) { let live = $('.way-says'); if (!live) { live = document.createElement('p'); live.className = 'way-says'; live.setAttribute('aria-live', 'polite'); document.body.append(live); } live.textContent = ''; clearTimeout(say); say = setTimeout(() => { live.textContent = text; }, 400); },
    // The request in words. A link to WhatsApp or an e-mail takes it along; a call, another page or the contact part cannot, and stay as they are (data-to)
    send(a, text) {
      const to = a.dataset.to ||= a.getAttribute('href'), put = (k, v) => { const h = a.getAttribute('href'); if (!new RegExp(`[?&]${k}=`).test(h)) a.href = h + (h.includes('?') ? '&' : '?') + k + '=' + encodeURIComponent(v); }; a.href = to; if (!text) return;
      if (/^https:\/\/wa\.me\//.test(to)) put('text', text); else if (/^mailto:/.test(to)) { put('subject', /^.{0,90}/u.exec(text)[0]); put('body', text.replace(/\n/g, '\r\n')); }
    },
    // what the visitor chose or asked for: into these links, and into the contact part, where it can be read and copied
    order(text, links = W.$$('[data-order]')) {
      for (const a of new Set([...links, ...W.$$('.where [data-order]')])) W.send(a, text); const box = $('.order'); if (!box) return; const p = box.querySelector('p'), [words, link] = (text || '').split(/\n(?=https?:\S+$)/); p.textContent = words; if (link) p.append('\n', Object.assign(document.createElement('span'), { textContent: link, ariaHidden: 'true' })); box.hidden = !text;
      // the request and the button that sends it stand together
      const end = $('.where .end'); if (text && end && box.nextElementSibling !== end) box.after(end);
      box.querySelector('button').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(text); b.textContent = W.t('copied'); W.say(W.t('copied')); setTimeout(() => { b.textContent = W.t('copy'); }, 2500); } catch { getSelection().selectAllChildren(box.querySelector('p')); } };
    },
    near(el, fn, margin = '600px') { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: margin }); io.observe(el); },
    load: src => new Promise(ok => { const s = document.createElement('script'); s.src = src; s.async = false; s.onload = () => ok(true); s.onerror = () => ok(false); document.head.append(s); }),
    // GSAP and its plugins, from the network. Without them a way still works, with plain steps instead of a movement tied to the scroll.
    async gsap(...plugins) {
      if (W.calm || W.rest) return null; const at = doc.dataset.gsap || 'https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/';
      if (!window.gsap) await W.load(`${at}gsap.min.js`); if (!window.gsap) return null;
      for (const p of plugins) { if (!window[p] && !await W.load(`${at}${p}.min.js`)) return null; window.gsap.registerPlugin(window[p]); } return window.gsap;
    },
    // a 3D piece of the kit in this element, after everything else: first the page, then 3D, and only when it is near. opts: what is only known by then.
    // Resolves to what the piece can do, or to null, and then the still picture stays
    async three(el, piece, opts) {
      if (W.rest) return new Promise(() => {});
      await new Promise(ok => W.near(el, ok, '300px')); if (document.readyState !== 'complete') await new Promise(ok => addEventListener('load', ok, { once: true }));
      el.dataset.threeOpts = JSON.stringify({ ...JSON.parse(el.dataset.threeOpts), ...opts() });
      if (!window.Three) { const file = doc.dataset.threeFile; if (file === 'parent') { try { (0, eval)(parent.document.getElementById('three-file').textContent); } catch { return null; } } else if (!file || !await W.load(file)) return null; }
      if (!window.Three?.[piece]) return null;
      // After 12 seconds the still stays for good: what comes later would show an old state. That it cannot draw, the kit finds out on its way
      let late = false; return new Promise(ok => { el.addEventListener('three:ready', e => late ? setTimeout(() => e.detail.destroy()) : ok(e.detail.api), { once: true }); setTimeout(() => { if (!el.classList.contains('three-live')) { late = true; ok(null); } }, 12000); new MutationObserver(() => { if (el.dataset.threeState === 'fallback') ok(null); }).observe(el, { attributeFilter: ['data-three-state'] }); Three.kit.mount(el, Three[piece]); });
    },
    define(id, make) {
      const root = $(`[data-way="${id}"]`); if (!root) return; root.classList.add('live');
      W.whole(); W.letters(() => W.whole()); addEventListener('resize', () => { if (innerWidth !== wide) { wide = innerWidth; W.whole(); } });
      // paper: true prints it as it stands without a script, with everything open; afterwards the visitor is where they were
      let y = 0, was = false; const paper = off => { if (off) { y = scrollY; was = root.classList.contains('live'); } root.classList.toggle('live', !off && was); if (!off) scrollTo({ top: y, behavior: 'instant' }); };
      try { const api = make(root, info.data || {}); W.show = (k, smooth) => api.show(k, smooth); W.ready = Promise.resolve(api.ready).then(() => true); if (api.paper) { addEventListener('beforeprint', () => paper(true)); addEventListener('afterprint', () => paper(false)); } } catch (e) { root.classList.remove('live'); throw e; }
    },
    // walks through the moments once, slowly enough to follow
    async play(stop = () => false) { for (const k of [1, 2, 3, 0]) { if (stop()) return; W.show?.(k, !W.calm); await new Promise(r => setTimeout(r, k ? 1900 : 600)); } },
  };
  let say = 0, wide = 0; const whole = new WeakSet();
  // a word that is a fraction of a pixel too wide is torn as well, and scrollWidth knows only whole ones
  const torn = el => { const r = document.createRange(), a = el.getBoundingClientRect(), c = getComputedStyle(el), px = k => parseFloat(c[k]), rtl = c.direction === 'rtl', end = rtl ? a.left + px('paddingLeft') : a.right - px('paddingRight'); r.selectNodeContents(el); return el.scrollWidth > el.clientWidth || [...r.getClientRects()].some(q => (rtl ? end - q.left : q.right - end) > .02); };
  // To the contact part without a new address, which would forget what was chosen. Inside a preview frame no link may load anything: one that leaves the page says where it leads
  const framed = location.protocol === 'about:', goes = h => { let p = $('.way-goes'); if (!p) { p = document.createElement('p'); p.className = 'way-goes'; p.setAttribute('role', 'status'); document.body.append(p); } try { h = decodeURIComponent(h); } catch { } p.textContent = '↗ ' + (h.startsWith('data:') ? 'date.ics' : h.replace(/^https:\/\/wa\.me\//, 'WhatsApp +').replace(/[?&](text|subject|body)=/g, '\n')); p.hidden = false; clearTimeout(p.t); p.t = setTimeout(() => { p.hidden = true; }, 7000); };
  document.addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (!a) return; const h = a.getAttribute('href'); if (!framed && !(h === '#where' && 'order' in a.dataset)) return; e.preventDefault(); if (h[0] !== '#') return goes(h); const to = h.length > 1 && document.getElementById(h.slice(1)); if (to) { to.scrollIntoView({ behavior: W.calm ? 'auto' : 'smooth' }); if (!to.hasAttribute('tabindex')) to.tabIndex = -1; to.focus({ preventScroll: true }); } });
  return W;
})();
