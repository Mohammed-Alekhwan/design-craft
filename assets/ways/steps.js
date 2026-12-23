// Text that passes a picture. Tells which step stands at the reading line, and how far the way to the next one has come.
// The page scrolls as always; nothing is held back or slowed.
Way.steps = (items, { line = .58, on = () => {}, at = () => {} } = {}) => {
  let now = -1, raf = 0; const middle = el => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; };
  const read = () => {
    raf = 0; const y = innerHeight * line, m = items.map(middle); let p = 0;
    if (y >= m[m.length - 1]) p = m.length - 1; else for (let i = 0; i < m.length - 1; i++) if (y >= m[i] && y < m[i + 1]) p = i + (y - m[i]) / Math.max(1, m[i + 1] - m[i]);
    at(p); const k = Math.round(p); if (k !== now) { now = k; items.forEach((el, i) => el.classList.toggle('here', i === k)); on(k, p); }
  };
  const ask = () => { raf ||= requestAnimationFrame(read); }; addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); read();
  return { read, go(k, smooth) { const el = items[Way.clamp(k, 0, items.length - 1)]; scrollTo({ top: scrollY + middle(el) - innerHeight * line, behavior: smooth ? 'smooth' : 'instant' }); if (!smooth) read(); }, get now() { return now; } };
};
