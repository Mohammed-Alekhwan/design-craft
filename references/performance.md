# Performance: loading and layout stability

Animation smoothness is in [motion.md](motion.md).

**Targets,** for three of four real visits: largest content (LCP) within 2.5 s, response to a tap (INP) within 200 ms, layout shift (CLS) 0.1 or less.

## The first picture

- Put it in the HTML as an `<img>` with `fetchpriority="high"`, never `loading="lazy"`. The browser finds a CSS background or a script-filled `src` late.
- **Do not fade in the headline or hero picture.** Tested in Edge 159: with a keyframe fade from `opacity: 0`, a headline or an already loaded picture is never counted as the largest content. A transition counts only when it ends. Moving it with `transform` at full opacity counts at first paint.
- For lazy pictures, `sizes="auto, 50vw"` measures itself (Chrome 126, Firefox 150, Safari 27).
- A font preload needs `crossorigin`, even from your own site, or the file loads twice. On a page opened by double click the browser reports a preload as failed although the font loads: leave it out there.

## Font swap

Give the fallback the same width, or text rewraps when the font arrives. Generators such as `next/font` measure English letters. Tested that way, 12 lines of Arabic in Tahoma became 10; measured on the text itself they stayed 12. Run this in the console:

```js
const w = (font, s) => { const c = document.createElement('canvas').getContext('2d'); c.font = `100px ${font}`; return c.measureText(s).width; };
const p = document.querySelector('p').textContent;
w('"Your Font"', p) / w('Arial', p)   // 0.872 means 87.2%
```

```css
@font-face { font-family: "Your Font Fallback"; src: local("Arial"); size-adjust: 87.2%; }
body { font-family: "Your Font", "Your Font Fallback", sans-serif; line-height: 1.6; }
```

Android has no Arial and skips this face: add a second one with `local("Roboto")` and its own ratio (Roboto has no Arabic). Set `line-height` yourself: `ascent-override` only works from Safari 27.3.

## Rendering

- **`content-visibility: auto`** with `contain-intrinsic-size: auto 600px` skips far sections of a long page. It cuts off menus that hang outside the section.
- **Slow taps:** show the pressed state, let the browser paint, then do the heavy work: `await new Promise(r => requestAnimationFrame(() => setTimeout(r)))`. In a test, 408 ms fell to 16.

## Content that jumps

**The final size is known before the content arrives.** The element that moved is rarely the cause; look at what changed size above it.

| Cause | Fix |
|---|---|
| List collapses while filtering | Keep the old results until the new ones arrive |
| Error message pushes the button down | Reserve a line for it |
| Page shifts when a dialog hides the scrollbar | Pad the page by the scrollbar's width while it is open: [code](product-ui.md#side-panel-without-a-library). `scrollbar-gutter: stable` also works, but leaves a bright strip beside the dimmed page |

A shift within 500 ms of a tap is not counted. The same shift a second later is.

**Finding shifts** (Chrome and Edge only). This names what moved and how far:

```js
new PerformanceObserver(list => {
  for (const e of list.getEntries()) if (!e.hadRecentInput)
    for (const s of e.sources) console.log(e.value.toFixed(3), s.node, s.previousRect.y, '→', s.currentRect.y);
}).observe({ type: 'layout-shift', buffered: true });
```

Then submit a form with errors, switch tabs and open a dialog.
