# Gestures: drag, swipe, sheets, sliders

While a finger is down, the element is the finger. When it lifts, physics takes over.

In React, take an existing sheet, such as Base UI's drawer. A panel that only opens and closes is a plain `<dialog>`: [code](product-ui.md#side-panel-without-a-library). A simple carousel is native scrolling with `scroll-snap-type`.

## A sheet people drag

```js
const rubberband = (over, size, c = 0.55) => (over * size * c) / (size + c * Math.abs(over));

function dragSheet(sheet, grip, stops = () => [0, sheet.offsetHeight]) {  // px down from fully open; the last is closed
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let y = 0, speed = 0, frame = 0, finger = null, from = 0, trail = [];
  const put = n => {
    y = n; const size = sheet.offsetHeight;
    sheet.style.transform = `translateY(${y < 0 ? rubberband(y, 120) : y}px)`;
    sheet.style.setProperty('--open', Math.max(0, Math.min(1, 1 - y / size)));
  };
  const glide = to => {  // a spring without bounce, from the current place and speed
    cancelAnimationFrame(frame);
    const closed = to === stops().at(-1), w = 18, a = y - to, b = speed + w * a, t0 = performance.now();
    const step = now => {
      const t = Math.max(0, now - t0) / 1000, e = Math.exp(-w * t);
      put(to + (a + b * t) * e); speed = (b - w * (a + b * t)) * e;
      if (!calm.matches && Math.abs(y - to) > 0.5 && !(closed && y > to - 4)) { frame = requestAnimationFrame(step); return; }
      put(to); speed = 0; if (closed) sheet.close();
    };
    step(t0);
  };
  const close = () => glide(stops().at(-1));
  grip.addEventListener('pointerdown', e => {
    if (finger !== null || e.button || e.target.closest('button, a, input')) return;
    finger = e.pointerId; grip.setPointerCapture(finger); cancelAnimationFrame(frame);
    from = e.clientY - y; trail = [[e.timeStamp, e.clientY]];
  });
  grip.addEventListener('pointermove', e => {
    if (e.pointerId === finger) { put(e.clientY - from); trail.push([e.timeStamp, e.clientY]); }
  });
  grip.addEventListener('lostpointercapture', e => {  // comes after up, after cancel, and when capture is taken away
    if (e.pointerId !== finger) return;
    finger = null; trail = trail.filter(p => e.timeStamp - p[0] < 100);
    const [t0, y0] = trail[0] ?? [0, 0], [t1, y1] = trail.at(-1) ?? [0, 0];
    speed = t1 > t0 ? (y1 - y0) / (t1 - t0) * 1000 : 0;
    const land = y + speed * 0.5;
    glide(stops().reduce((best, s) => Math.abs(s - land) < Math.abs(best - land) ? s : best));
  });
  sheet.addEventListener('cancel', e => { e.preventDefault(); close(); });
  return { open() { if (!sheet.open) { sheet.showModal(); put(sheet.offsetHeight); } glide(0); }, close };
}
```

```css
.sheet { position: fixed; inset: auto 0 0; margin: 0 auto; border: 0; padding: 0;
  inline-size: min(32rem, 100%); max-inline-size: none; max-block-size: 85dvh;
  background: var(--surface); box-shadow: 0 120px 0 var(--surface); }  /* no gap below when pulled past the top, 120px at most */
.sheet[open] { display: flex; flex-direction: column; }  /* only when open, or it never hides */
.sheet::backdrop { background: rgb(0 0 0 / 0.4); opacity: var(--open, 1); }
.sheet .grip { touch-action: none; -webkit-user-select: none; user-select: none; }  /* or a mouse drag selects the title */
.sheet .body { overflow-y: auto; overscroll-behavior: contain; }
```

- **Landing point, not a distance rule:** position plus half a second of speed, then the nearest stop.
- **Speed** comes from the last 100 ms. Otherwise a finger that stops and lets go still throws the sheet.
- **Capture swallows clicks.** After `setPointerCapture` a mouse click goes to the capturing element, and buttons inside it go dead. In Edge a tap still reached them, so test with a mouse.
- **A swiped toast** is lighter: 45 px, or an average above 0.11 px per ms, toward the edge it came from.
- **`touch-action` names what the browser may still do:** `pan-y` on a horizontal slider, `none` only where nobody needs to scroll past.
- **Reduced motion** keeps the tracking and drops the glide.

## Hold to confirm

Holds with a finger, a mouse or the space bar, not with Enter:

```js
function holdToConfirm(button, done, ms = 1500) {  // last child: the filled copy of the label, aria-hidden, over the button
  const fill = button.lastElementChild.animate({ clipPath: ['inset(0 100% 0 0)', 'inset(0)'] }, { duration: ms, fill: 'both' });
  const run = rate => { fill.playbackRate = rate; fill.play(); };
  fill.pause();
  fill.onfinish = () => { if (fill.playbackRate > 0) done(); };
  button.addEventListener('pointerdown', e => { if (!e.button) run(1); });
  button.addEventListener('keydown', e => { if (e.key === ' ' && !e.repeat) run(1); });
  for (const n of ['pointerup', 'pointerleave', 'pointercancel', 'blur', 'keyup'])
    button.addEventListener(n, () => { if (fill.currentTime > 0) run(-6); });  // from 0, backwards would jump to full
}
```

Give the button `user-select: none`, with `-webkit-` for Safari before 27.3, or a long press selects its text.

## Access and check

- Every drag or hold has another way: buttons, arrow keys or a menu.
- Try a flick, a slow drag, a pause before letting go, a reversal, a second finger, and a scroll that starts on the control. A trackpad is not touch, so say what you tested on.
