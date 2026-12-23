# Motion

For adding, fixing or removing animation. Dragging is in [gestures.md](gestures.md); page transitions, moving lists and live materials in [effects.md](effects.md); scroll stories in [ways.md](ways.md).

## A menu, dialog or panel feels slow

1. **Should it move?** Opened by keyboard, or a hundred times a day: no animation. Tens of times a day: 120 ms or none.
2. **Is something waiting?** A delay, a stagger, data fetched before it opens, `ease-in` or `ease-in-out` (16% and 23% of the way after a third of the time), or state that changes when an animation ends. Change the state on the click; motion follows.
3. **Use `--ease-out` and the times below.** It is 84% done after 30% of its time.
4. **Still late?** Then the page is busy, not the animation: [dropped frames](#dropped-frames).

```css
:root {
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);      /* anything that answers a click */
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);   /* sheets, drawers, an item growing into a page */
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);  /* motion nobody is waiting for */
}
```

| Element | Duration |
|---|---|
| Press: `scale(0.97)` on `:active` | 100 to 160 ms |
| Tooltip, menu, select, small state change | 120 to 200 ms |
| Dialog, toast | 180 to 250 ms |
| Drawer, sheet | 300 to 500 ms |
| The one authored entrance on a marketing page | 500 to 800 ms |

Leave in about two thirds of the time.

## Opening and closing

For native popovers and dialogs:

```css
.menu, .dialog {
  opacity: 0; transform: scale(0.96);
  transition: opacity 120ms var(--ease-out), transform 120ms var(--ease-out),
    display 120ms allow-discrete, overlay 120ms allow-discrete;    /* leaving */
}
.menu:popover-open, .dialog[open] {
  opacity: 1; transform: none; transition-duration: 180ms;         /* entering */
  @starting-style { opacity: 0; transform: scale(0.96); }
}
.menu-button { anchor-name: --menu; }
.menu { position-anchor: --menu; position-area: block-end span-inline-end; inset: auto; margin: 4px 0; transform-origin: top left; }
.dialog { position: fixed; inset: 0; margin: auto; block-size: fit-content; }
.dialog::backdrop { background: rgb(0 0 0 / 0.4); opacity: 0; transition: opacity 180ms, display 180ms allow-discrete, overlay 180ms allow-discrete; }
.dialog[open]::backdrop { opacity: 1; @starting-style { opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .menu, .dialog { transform: none; }
  .menu:popover-open, .dialog[open] { @starting-style { transform: none; } }
}
```

- **Safari has no `overlay`,** so a closing element leaves the top layer at once. Without the named anchor and the `position: fixed` above, it jumps elsewhere while it fades.
- **Firefox does not animate `display`,** so there it closes at once.
- `transform-origin` has no start or end: mirror it for right-to-left.
- **Base UI:** put the hidden style on `[data-starting-style]` and `[data-ending-style]`, with `transform-origin: var(--transform-origin)`. **Radix** keeps a closing part mounted only for keyframe animations, not for transitions.

**Toasts and removed items** enter with `@starting-style`. To leave:

```js
async function leave(el) {                  // to undo, delete the attribute
  el.dataset.leaving = '';                  // CSS: .toast[data-leaving] { opacity: 0; pointer-events: none; }
  await Promise.allSettled(el.getAnimations().map(a => a.finished));
  if ('leaving' in el.dataset) el.remove();
}
```

**Accordion:** the one place where height may move. `interpolate-size` works only in Chrome.

```css
.fold { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows 200ms var(--ease-out), visibility 200ms; }
.fold > div { overflow: hidden; }  /* padding goes one level deeper, or it never closes fully */
[aria-expanded="true"] + .fold { grid-template-rows: 1fr; visibility: visible; }
@media (prefers-reduced-motion: reduce) { .fold { transition: none; } }
```

## Interruption

Transitions turn around from where they are and shorten themselves; keyframes and view transitions jump.

| What you see | Usual cause |
|---|---|
| Jumps open, then closes | Keyframes. Use a transition between two states |
| Restarts on every click | A changing `key` |
| Clicks ignored, or the new view waits | An "is animating" guard, or a sequential exit mode |
| Vanishes or sticks after quick toggles | An old timer. Wait on the animation, as in `leave` |

## What deserves motion

- Name its job: feedback, where something came from, what changed, or delight on a rare moment. Data people are reading does not move for style. If a request fails this, say so and offer the still version.
- **One lead** moves most, the rest little or not at all. A panel slides in with its contents already there, and leaves the way it came.
- **Stagger** 30 to 80 ms, 300 ms in total, never in menus and never on the way out. Leaving items free their space at once.
- **Marketing pages** get one authored moment made from this product's subject. The headline and main picture move or unmask from a visible state, never from zero opacity ([why](performance.md#the-first-picture)).
- **Loops** over five seconds need a pause control, and stop off screen.
- **Hover** moves a child, not the hovered element, or it slides from under the pointer and flickers.
- **Reduced motion** drops movement, bounce and delays, and keeps fades. Put it after the normal rules with the same selectors, or a closed panel still slides. What hid by sliding must now hide by opacity. To switch transitions off for good, write `transition: none`: the common `transition-duration: 0.01ms` keeps every old size for one more frame, so a script that fits letters measures the wrong one, and they come out tiny or giant.

## Dropped frames

In Chrome, this names the script that blocked. Serve the page over http: from `file://` the names stay empty.

```js
new PerformanceObserver(l => l.getEntries().forEach(e => console.log(Math.round(e.duration), 'ms',
  e.scripts.map(s => s.invoker + ' ' + s.sourceURL)))).observe({ type: 'long-animation-frame', buffered: true });
```

| Stutters | Likely cause and fix |
|---|---|
| Always | Layout or paint properties, `transition: all`. Use `transform`, `opacity`, `clip-path` |
| Only while loading or navigating | Script-driven motion on a busy page. Use CSS or `element.animate()` |
| More as content grows | A changing CSS variable on a parent. Set `transform` on the element, or register it with `inherits: false` |
| In React | State set on every frame. Write to the element's style, or a motion value |
| With a shadow or blur | Repainting. Fade a second layer that already has it |

In the Motion library before 14.2, `x`, `y` and `scale` run on the main thread; its layout animations always do. More: [performance.md](performance.md#rendering).

## Before removing one

Look for a hidden start state that would leave the element invisible, code waiting for the end (focus, timers), and a layout jump the animation was hiding.

## Check

- **Look at the middle.** Start and freeze in one step, or it is over before the picture: `design-craft try page.html "js button.click(); document.getAnimations().forEach(a => { a.pause(); a.currentTime = 60 })" "shot at-60"`. Look for double images, wrong origins and parts out of step.
- Reverse it at a third and two thirds. Toggle it five times quickly. Run it with `--reduced`.
