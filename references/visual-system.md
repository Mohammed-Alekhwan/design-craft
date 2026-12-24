# Visual system: type, color, space, depth, icons

The measurable rules. The project's existing tokens come first; use these to fill gaps. For Arabic-script text, the tracking, line-height, `ch` width and `text-box` values here do not apply: see [rtl-arabic.md](rtl-arabic.md).

## Type

| Rule | Value |
|---|---|
| Body size | 16 px for reading, and for form fields on phones. 14 px for secondary text, and for body text on desktop screens for work. Nothing under 12 px |
| Reading width | 45 to 75 characters, aim for 65 (`max-width: 65ch`) |
| Body line height | about 1.5 to 1.6; looser for wider lines, tighter for dense interfaces |
| Large heading line height | about 1.0 to 1.15 |
| Heading tracking | -0.02em, down to -0.04em at the very largest sizes |
| Body tracking | 0; very small text slightly positive |
| Largest heading | set by its length: any size up to three words, under 4.5rem from 40 characters on ([table](direction.md#4-build-the-first-screen)) |
| Steps between sizes | Operate 1.125 to 1.2. A Persuade first screen takes bigger ones ([headline](direction.md#4-build-the-first-screen)) |

- **One family is often enough.** Add a second only for a job the first cannot do. Shortlist: [typefaces.md](typefaces.md).
- **Fluid type is for marketing.** Use `clamp()` on display headings. Apps and docs use fixed `rem` sizes.
- **Size in `rem`** so the user's text setting works, and let containers grow with the text.
- **Balance headings** with `text-wrap: balance` and body text with `text-wrap: pretty`.
- **Numbers that change or line up** use `font-variant-numeric: tabular-nums`. Some fonts ignore it (in Georgia at 40 px, 1111 is 69 px wide and 8888 is 95), so compare them on the page. Keep a number and its unit together.
- **Light text on dark** needs a little more line height, a touch more tracking, and sometimes one more step of weight.
- **Sentence case** for headings and buttons.

## Color

Start from the tool. It gives a set of roles with measured ratios. Components use the roles, never raw values.

```bash
design-craft palette 162                       # a hue from 0 to 360, or a brand color: "#0d6b4b"
design-craft palette "#f7b500" --drenched      # the page itself is that color
design-craft contrast "#53625a" "#ebf2ee"      # text, then background; more pairs may follow
```

- **Options:** `--white` keeps the page white; `--chroma` and `--lightness` move the color. Give hex, `rgb()`, `hsl()` or `oklch()`. Of the color names only black and white are understood.
- **`line` is only for dividers.** The edge of an input or a checkbox needs 3:1: use `control-edge`.
- **`field`** is the strong color for large areas. `action` may be a darker version of it, so white text passes.
- **`--drenched` prints no success, warning or error for the light theme.** Choose them against that ground with `contrast`.
- **`--dark` adds a dark theme.** Ask for it only when you will design and check that theme too; otherwise visitors with a dark system get a page nobody looked at.
- **One main action color,** never spent on decoration. On a bold first screen that is the ink color ([why](direction.md#4-build-the-first-screen)).
- **Text on a colored surface** takes a shade of that color or of the foreground, not neutral gray.
- **Solid colors over stacked transparency** for text, so contrast does not depend on what is behind it.
- **Dark mode is designed, not inverted.** Raised surfaces get lighter. Check contrast again, and avoid gray text on gray panels. `color-scheme: light dark` turns native controls too, but Chromium leaves placeholders at #757575, about 2.4:1 on a dark field.
- **Data colors** differ in lightness as well as hue, and are labeled directly.
- **Browser details** belong to the palette too: text selection, caret, focus ring, scrollbar and link underline.

## Space and layout

- **One spacing scale** built on 4 px: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
- **Space before boxes.** Tight inside a group, generous between groups. Add a box, a line or a background only when that fails.
- **Squint.** With detail blurred, the main element, the second element and the groups should still be obvious, in that order.
- **Align what the eye sees.** Visually center icons and labels, and hang quotation marks. For precise button labels, put `text-box: trim-both cap alphabetic` on the label. It must be a block or flex item: Chrome ignores it on inline text.

## Depth and surfaces

- **Shadows** have an offset, a soft blur and one light direction. Larger or higher things cast larger, softer shadows. A soft translucent shadow often separates better than a solid border.
- **Cards** are for things that are truly separate or clickable. Otherwise use space.
- **Lines** are for table heads and pane edges: 1 px of the text color at low opacity.
- **Translucent bars** only make sense where content scrolls underneath. Blur about 20 px, never stack two light translucent layers, and provide a solid version under `prefers-contrast: more` and `prefers-reduced-transparency` (Chrome only).
- **Dim the background** for a task that blocks. Do not dim it for a side panel that works alongside the page.
- **Long gradient fades** need extra color stops along a curve, or the edge shows.

## Icons and logos

- One set, one stroke weight (1.5 to 2 px at 24 px), one corner style, one color.
- Inline SVG with `width` and `height` set. No icon fonts.
- Pair icons with text unless the meaning is universal.
- Real logos stay real. Never redraw or tint one to fit, except in an all-one-color logo row the brand allows.
