# Responsive and mobile web

For native apps see [native-apps.md](native-apps.md). Browser facts checked in December 2026.

## Structure

- **Write breakpoints in `em`.** At 200% text a laptop then gets the phone layout. With `px` it keeps the wide one, crushed.
- **Three kinds of large text.** Phones enlarge the words and leave the layout alone: `try` step `"text 2"`. The font size in a desktop browser's settings also moves `rem`, `em` and queries written in them: `"text 2 setting"`. A page opened inside an app on Android gets every letter larger, headlines too: `"text 1.3 app"`.
- **A word as wide as the screen is cut off there.** Measure the enlargement and divide it out, for that word only: `const t = document.createElement('i'); t.style.cssText = 'position:absolute;font-size:100px'; document.body.append(t); document.documentElement.style.setProperty('--text-zoom', parseFloat(getComputedStyle(t).fontSize) / 100); t.remove()`, then `font-size: calc(46vw / var(--text-zoom, 1))`. The kit's scripts set it already. Look at it with `"text 1.3 app"`: `"text 2"` leaves big headlines as they are, like a phone's own setting, so it does not show this fault.
- **Give fluid type a `rem` part** and a maximum at most 2.5 times the minimum: `clamp(2rem, 1.25rem + 2vw, 4rem)`. Plain `vw` or `cqi` ignores zoom. Exception to the maximum: a poster headline fitted to its container.

## Traps that cost an hour

- **A query container has no width of its own.** `container-type: inline-size` collapses an inline block, or a flex item that does not grow, to 0.
- **A bar at the bottom of a phone screen gives way to large text without a script:** button first in the code, `display: flex; flex-flow: row-reverse wrap; justify-content: space-between; block-size: calc(1.4em + 24px); overflow: hidden`, and the same height on the button and on the note beside it. When both no longer fit, the note wraps out of sight and the button stays. **Only a note may disappear, never a second way to act.** "Send a photo" and "Call" both stay: `display: flex; flex-wrap: wrap; gap: 8px`, `flex: 1 1 7em` and `min-height: 48px` on each, and no fixed height. At large text they stand one above the other. Two judges marked down a page for older people whose "Call" vanished exactly for those who need large letters. Draw its focus ring inside (`outline-offset: -4px`).
- **`overflow-x: hidden` on a wrapper stops `position: sticky` inside it.** Use `overflow-x: clip`, on the section that holds the wide thing. **On `html` or `body` alone it hides the fault and leaves the damage:** nothing scrolls, but the phone lays the page out as wide as that thing and taller than the screen, and a bar at the bottom edge is gone. A sticky grid item also needs `align-self: start`. A wide table with a header that sticks: [product-ui.md](product-ui.md#code-that-is-often-wrong).
- **`backdrop-filter`, `filter` or `transform` traps `position: fixed`.** A full-screen menu inside a blurred header ends up as tall as the header. Use `popover` or `<dialog>`.
- **`100vw` includes the scrollbar,** so pages scroll sideways on Windows. Use `100%`. Chrome 145 leaves it out, but only with `scrollbar-gutter: stable` or `overflow-y: scroll` on `html`.
- **Safari cannot focus a scrolling box.** Give sideways lists `tabindex="0"`, `role="region"` and a label.
- **Hover styles stick after a tap** unless they sit inside `(hover: hover) and (pointer: fine)`. Both halves: some Samsung phones claim to hover.

### Only in Safari, so nobody sees it in Chrome

`walk` reports all of them.

- **Scripts with `defer` or `type="module"` run before the stylesheets have arrived,** mostly on a first visit with web fonts. What they measure is 0, and what waits for a scroll may never appear. Put a script that is not empty after the last stylesheet in `<head>`: `<script>/* Safari: later scripts wait for the stylesheets */</script>`
- **A box with `aspect-ratio` and a margin above or below comes out wider than its grid column.** Give it `min-width: 0`.
- **A drop-down in its native look stays 23 px high on a Mac and 29 on an iPhone,** whatever its `min-height` says. Date, time and month fields stay 31 px high on an iPhone. Draw them yourself:

```css
select, input:is([type="date"], [type="time"], [type="month"]) { appearance: none; color: inherit; min-block-size: 48px; }
input::-webkit-date-and-time-value { text-align: start; }
select { padding-inline: 14px 40px;
  background: var(--card) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%23555' stroke-width='2'/%3E%3C/svg%3E") no-repeat right 14px center / 12px; }
[dir="rtl"] select { background-position-x: 14px; }
```

Firefox divides spare width among `auto` columns in another way. Give a column that holds a picture a width of its own, such as `minmax(0, 24rem)`.

## "It feels wrong on my phone"

| Problem | Fix |
|---|---|
| Gray flash on tap, no pressed state on iPhone | Your own `:active` style. iOS ignores it until the page listens for touch: `document.addEventListener('touchstart', () => {}, { passive: true })` |
| Hero cut off or jumping, app shell too tall | `100svh` for the hero, `100dvh` for the shell. Neither shrinks for the keyboard |
| The hero's button or picture lies on the next section | `min-height: 100svh`, never `height` or `max-height`: a phone held sideways has 390 px, a small laptop 640 |
| A strip of the page shows below a pinned screen | While someone scrolls, the browser puts its bar away and the window grows by 60 to 120 px. Give a pinned (`sticky`) screen `height: 100lvh`, and words at its foot `calc(100lvh - 100svh)` more room, so the bar does not cover them |
| Page zooms when tapping a field | Input text of 16 px or more. Not `maximum-scale=1`, which blocks pinch zoom on Android |
| Fast taps on + and − zoom the page | `touch-action: manipulation` |
| Page scrolls behind a dialog | `overscroll-behavior: contain` on `dialog:modal` and on `::backdrop`, which also needs `overflow: hidden`. Chrome 144, Firefox 150. Safari still needs the lock in [product-ui.md](product-ui.md) |
| Bottom bar stutters on Android | Without `viewport-fit=cover` the safe area inset there changes while scrolling. Do not pad with it; use the bar below |
| Browser bar is the wrong color | From Safari 26, `theme-color` only colors installed web apps. Tabs take the background of a fixed or sticky bar at that edge, or of `body`. Color `body`, not only a wrapper |
| Keyboard covers a message box | `interactive-widget=resizes-content`: Chrome, Firefox, and Safari from 27.3. Before that, move the box with `visualViewport`. Only on such screens: it also lifts every fixed bar |
| Phone's text size does nothing | The `text-scale` tag below (Chrome 146). Needs `rem` type and no `font-size` on `html` |

## Baseline

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="text-scale" content="scale">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff">
<!-- only if the page has a dark theme --><meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0a0a0a">
```

With `viewport-fit=cover`, wide rows also need the left and right insets in landscape.

```css
html { -webkit-text-size-adjust: 100%; -webkit-tap-highlight-color: transparent; }
input, textarea, select { font-size: max(16px, 1rem); }
button, a, [role="button"] { touch-action: manipulation; }
button, [role="button"] { -webkit-user-select: none; user-select: none; }
.bottom-bar {
  --inset: env(safe-area-max-inset-bottom, 36px);
  position: fixed; inset-inline: 0; padding-bottom: var(--inset);
  bottom: calc(env(safe-area-inset-bottom, 0px) - var(--inset));
}
```

## Check

- Widths of 320, 390, 768, 1440 and 1920. Also landscape, 200% text, and the keyboard open.
- A resized window does not show sticky hover, safe areas, input zoom, the moving address bar or real speed.
