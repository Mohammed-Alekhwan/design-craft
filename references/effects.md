# Effects: when a page should do something remarkable

For "make it memorable", scroll stories, page transitions and live materials. Timing and restraint are in [motion.md](motion.md).

## Before building

- **One effect per page,** tied to what the subject does. Finish the sentence "the page does X because the product does Y". If you cannot, choose another effect or none.
- **Often the strongest is a value the visitor controls:** the hour, the floor, the quantity sets one CSS variable, and the whole page answers. Let them move the thing itself, with a range input behind it for the keyboard. No transition on it, or the page lags behind the hand.
- **The page is complete without it.** Build that version first.

## An item grows into its detail

View transitions work in every current browser. Two elements with one name, and it is skipped:

```js
let subject, latest;
const mark = el => {
  if (subject) subject.style.viewTransitionName = '';
  subject = el;
  if (el && !matchMedia('(prefers-reduced-motion: reduce)').matches) el.style.viewTransitionName = 'subject';
};
function morph(from, update, to) {  // morph(thumb, showDetail, () => picture); back: morph(picture, showList, () => thumb)
  if (!document.startViewTransition) return update();
  mark(from);
  const t = latest = document.startViewTransition(() => { update(); if (t === latest) mark(to()); });
  t.ready.catch(() => {});  // a newer one replaced it
  t.finished.finally(() => { if (t === latest) mark(); });
}
```

```css
::view-transition-group(*) { animation-duration: 320ms; animation-timing-function: var(--ease-drawer, cubic-bezier(0.32, 0.72, 0, 1)); }
/* without this, a square thumbnail and a wide picture show as a double image */
::view-transition-old(subject), ::view-transition-new(subject) { block-size: 100%; object-fit: cover; overflow: clip; }
```

**Clicks are lost while it runs.** `::view-transition { pointer-events: none; }` helps only together with `:root { view-transition-name: none; }`: the page then changes at once and only the subject moves.

**Between two pages** of one site, without script (Chrome 126, Safari 18.2, Firefox 162; elsewhere a normal page load). Give the picture `class="photo" style="view-transition-name: item-42"` on both, and load on both:

```css
@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }
.photo { view-transition-class: photo; }
::view-transition-old(.photo), ::view-transition-new(.photo) { block-size: 100%; object-fit: cover; overflow: clip; }
::view-transition-old(.photo):only-child { animation-duration: 90ms; }  /* the other pictures get out of the way */
::view-transition-new(.photo):only-child { animation-delay: 200ms; }
```

## A list rearranges

People sort again before it ends. This adds each move to the last, so nothing jumps and no click is lost:

```js
function rearrange(items, change) {
  const was = new Map(items.map(el => [el, el.getBoundingClientRect()]));  // change() may sort items itself
  change();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  was.forEach((old, el) => {
    const now = el.getBoundingClientRect(), x = old.x - now.x, y = old.y - now.y;
    if (x || y) el.animate({ transform: [`translate(${x}px, ${y}px)`, 'none'] }, { duration: 250, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', composite: 'add' });
  });
}
```

## Tied to scroll

Chrome 115, Safari 26, Firefox 159. Elsewhere people see the finished drawing:

```css
@media (prefers-reduced-motion: no-preference) {
  .plan path { stroke-dasharray: 1; animation: draw linear both; animation-timeline: view(); animation-range: entry 30% cover 55%; }
}
@keyframes draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }  /* each path has pathLength="1" */
```

- `animation-timeline` goes after `animation`, which resets it.
- Something in the last screen never reaches `cover 55%` and stays half drawn. End it at `entry 100%`.
- `vector-effect: non-scaling-stroke` breaks `pathLength`.

## Pinned story

```css
.story { display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; }
.story figure { position: sticky; top: 10vh; block-size: 80vh; align-self: start; margin: 0; }
.story .step { min-block-size: 70vh; align-content: center; }
@media (max-width: 48em) { .story { grid-template-columns: 1fr; } .story figure { block-size: 45svh; top: 0; z-index: 1; background: var(--page); } }
```

```js
const figure = document.querySelector('.story figure'), steps = [...document.querySelectorAll('.step')];
figure.dataset.step = 1;  // CSS draws each state from data-step, and the last one without it
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) figure.dataset.step = steps.indexOf(e.target) + 1; }), { rootMargin: '-30% 0px -70% 0px' });
steps.forEach(s => io.observe(s));
```

At 30%, the picture changes as the centered text reaches reading height. No ancestor may have `overflow: hidden`; use `clip`.

**Words that take turns on a pinned stage** are see-through while they wait, never `visibility: hidden` or `inert`: a screen reader would skip them, and Tab would pass their links by. When Tab reaches one, the page has to go to where it shows, since a pinned stage does not scroll by itself:

```js
// .stage [data-from] { opacity: 0; pointer-events: none; }  .stage [data-from].on { opacity: 1; pointer-events: auto; }
const track = document.querySelector('.track'), parts = [...track.querySelectorAll('[data-from]')], run = () => track.offsetHeight - innerHeight;
const show = () => { const p = -track.getBoundingClientRect().top / run(), now = parts.findLast(e => +e.dataset.from <= p) || parts[0]; parts.forEach(e => e.classList.toggle('on', e === now)); };
addEventListener('scroll', show, { passive: true }); show();
track.addEventListener('focusin', e => { const part = e.target.closest('[data-from]'); if (part && !part.classList.contains('on')) scrollTo({ top: track.offsetTop + run() * (+part.dataset.from + .02), behavior: 'instant' }); });
```

## Color, angle, material

- **A variable animates** once it has a type: `@property --sun { syntax: "<angle>"; inherits: false; initial-value: 0deg; }`, then `transition: --sun 900ms`.
- **Light, liquid, cloth, terrain:** `assets/material.js`, one per page. Keep text off its busy parts and measure contrast at the worst spot.
- **An object to turn around:** a 3D library, loaded near the screen, with a picture first.

## Check

- Look at a third and two thirds of the way. Scroll up, press Back, click twice quickly.
- Try it with reduced motion, without WebGL and on a slow phone.
- Scrolling stays native, and heavy work pauses off screen.
