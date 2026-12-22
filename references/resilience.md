# Resilience: real data, errors, translation

Demo data is chosen to look good. Real data is not.

## Nasty values

| Kind | Latin | Arabic | Finds |
|---|---|---|---|
| Long name | Wolfeschlegelsteinhausen-Bergerdorff | عبد الرحمن بن عبد العزيز بن عبد الله الغامدي | squashed photos, pushed-out buttons |
| Short name | Ng | مي | wrong initials, empty-looking rows |
| No break | maximiliane.featherstonehaugh@regional-planning.example.org | | sideways overflow |
| Tall marks | Ậ Ǻ gjpqy | مُؤَسَّسَةٌ | clipped letters |
| Emoji, joined | 👩‍🚀 Zoë | 👩‍🚀 مها | broken first letters |
| Mixed line | Unit 4 (مها), 20% | الوحدة 4 (Lab B)، +966 50 000 0000 | brackets and digits in the wrong place |
| Numbers | 0, 1, −42.5, 12,847,250.00 | ٠، ٢، ١١، ١٢٬٨٤٧٬٢٥٠٫٠٠ | plurals, narrow columns |
| Markup | `<b>Tom & "Co"</b>` | `<b>سارة</b>` | text injected as HTML |
| Missing | nothing, or one space | | stray dashes, `NaN`, `undefined` |

Also a photo that does not load, 23:59 on 31 December for a viewer in another time zone, and lists of 0, 1 and the largest realistic count.

## Two passes

**Quick, on the page.** Swap the text, then look at the pictures:

```bash
design-craft try page.html --at 320x700,1280x800 --out stress \
  "js { const v = ['Wolfeschlegelsteinhausen-Bergerdorff', 'عبد الرحمن بن عبد العزيز بن عبد الله الغامدي', 'Ng', 'مُؤَسَّسَةٌ', '']; document.querySelectorAll('.name').forEach((e, i) => e.textContent = v[i % v.length]) }" \
  "shot names" \
  "js [...document.querySelectorAll('body *')].filter(e => e.innerText && e.clientWidth > 1 && getComputedStyle(e).overflowX !== 'visible' && e.scrollWidth > e.clientWidth + 1).map(e => e.innerText.slice(0, 40))"
```

The last step lists text that is cut or scrolls sideways. More steps:

| Check | Step |
|---|---|
| 200% zoom of a 1280 px window | `--at 640x400` |
| Larger text setting | `text 2` |
| Direction flipped | `stress arabic`, which also swaps the words |
| Offline | `js window.fetch = () => Promise.reject(new TypeError('Failed to fetch'))` |
| Not allowed, signed out, server fault | `js window.fetch = async () => new Response('{}', { status: 403 })`, then 401, 500 |
| Older answer arrives last | `js { const real = window.fetch; let n = 0; window.fetch = async (...a) => { if (!n++) await new Promise(r => setTimeout(r, 3000)); return real(...a); } }`, search twice with different words, `wait 3500`: the second answer must stay. Needs a page on a server |

**Proper, through the data.** Put the same values where the demo data comes from, so formatting, sorting, search and initials run too. Report what broke before fixing it, because some fixes are design decisions.

## Fixes that are not obvious

| You see | Fix |
|---|---|
| Text or a button leaves a flex or grid row | `min-width: 0` on the text, `flex-shrink: 0` on the button, `overflow-wrap: anywhere` |
| Wrong initials | `Intl.Segmenter`, and an icon when nothing is left. Arabic initials join: put a space between them |
| File name or email loses its ending | Cut the middle: the start in a span that shrinks with an ellipsis, the last 8 characters in one that does not, both inside `dir="ltr"` |
| Marks clipped | Looser line height, or no `overflow: hidden` |

Wrap what people need to recognize something, clamp previews, cut secondary details with a way to see the rest. Never cut numbers, amounts or dates.

## When things fail

- Keep what was typed through every failure, including being signed out halfway.
- A timeout is not a failure: the change may have gone through. Check before offering a retry.
- Two quick clicks, two open tabs and the back button after saving do not repeat the action.
- A failed optimistic change is undone visibly, with the reason.

Wording is in [copy.md](copy.md).

## Translation and high contrast

- Long text grows by about 30% from English into other European languages; labels of up to 10 letters double or triple (IBM figures, W3C). Direction: [rtl-arabic.md](rtl-arabic.md).
- Windows high contrast mode removes background colors, gradients and shadows. The selected row, current tab, filled dots, bars and focus rings drawn as shadows disappear with them. Give each a border or outline that stays.
