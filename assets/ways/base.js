// What every way shares. The page is complete without this file: it only makes it move and answer.
// A way registers itself: Way.define('story', (root, data) => ({ show(k, smooth) {} })). show(0..3) puts it into one of its
// moments; the previews take their pictures from that.
window.Way = (() => {
  const doc = document.documentElement, quiet = matchMedia('(prefers-reduced-motion: reduce)'), info = JSON.parse(document.getElementById('way-info')?.textContent || '{}'), $ = (q, el = document) => el.querySelector(q);
  const W = {
    info, rtl: doc.dir === 'rtl', rest: 'rest' in doc.dataset,      // rest: a small preview that only stands there
    get calm() { return quiet.matches; }, $, $$: (q, el = document) => [...el.querySelectorAll(q)],
    clamp: (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
    number: (n, o) => new Intl.NumberFormat(info.locale, o).format(n), money: n => info.money.replace('{n}', W.number(Math.round(n))),
    t: (k, v = {}) => String(info.words[k] ?? k).replace(/\{(\w+)\}/g, (m, x) => v[x] ?? m),
    // for people who listen: said once, after a short rest
    say(text) { let live = $('.way-says'); if (!live) { live = document.createElement('p'); live.className = 'way-says'; live.setAttribute('aria-live', 'polite'); document.body.append(live); } clearTimeout(say); say = setTimeout(() => { live.textContent = text; }, 400); },
    // the request in words: into WhatsApp when the page knows a number, otherwise into the box above the contact details
    order(text, links = W.$$('[data-order]')) {
      const box = $('.order'), wa = info.whatsapp && `https://wa.me/${info.whatsapp}?text=${encodeURIComponent(text)}`;
      for (const a of links) a.href = wa || '#where'; if (!box) return; box.querySelector('p').textContent = text; box.hidden = !text || Boolean(wa);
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
    // a 3D piece of the kit in this element: resolves to what it can do, or to null, and then the still picture stays
    async three(el, piece) {
      if (W.rest) return new Promise(() => {});
      if (!window.Three) { const file = doc.dataset.threeFile; if (file === 'parent') { try { (0, eval)(parent.document.getElementById('three-file').textContent); } catch { return null; } } else if (!file || !await W.load(file)) return null; }
      if (!window.Three?.[piece]) return null;
      // after 12 seconds the still stays for good: what comes later would show an old state
      let late = false; return new Promise(ok => { el.addEventListener('three:ready', e => late ? setTimeout(() => e.detail.destroy()) : ok(e.detail.api), { once: true }); setTimeout(() => { if (!el.classList.contains('three-live')) { late = true; ok(null); } }, 12000); const r = Three.kit.mount(el, Three[piece]); if (r.state === 'fallback') ok(null); });
    },
    define(id, make) {
      const root = $(`[data-way="${id}"]`); if (!root) return; root.classList.add('live');
      try { const api = make(root, info.data || {}); W.show = (k, smooth) => api.show(k, smooth); W.ready = Promise.resolve(api.ready).then(() => true); } catch (e) { root.classList.remove('live'); throw e; }
    },
    // walks through the moments once, slowly enough to follow
    async play(stop = () => false) { for (const k of [1, 2, 3, 0]) { if (stop()) return; W.show?.(k, !W.calm); await new Promise(r => setTimeout(r, k ? 1900 : 600)); } },
  };
  let say = 0;
  // inside a preview frame an address such as #where would load the outer page
  if (location.protocol === 'about:') document.addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (!a) return; const h = a.getAttribute('href'); if (h[0] !== '#') return; e.preventDefault(); const to = h.length > 1 && document.getElementById(h.slice(1)); if (to) { to.scrollIntoView({ behavior: W.calm ? 'auto' : 'smooth' }); if (!to.hasAttribute('tabindex')) to.tabIndex = -1; to.focus({ preventScroll: true }); } });
  return W;
})();
