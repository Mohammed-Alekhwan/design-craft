# Compositions: openings and sections

Shapes for the idea chosen in [direction.md](direction.md). A form is not an idea: "Label", "One number" or "Timetable" can hold any business, so use one only when it is what your picture shows. The offer and the main action are visible without scrolling in every one.

## Openings

| Opening | What makes it work | On a phone |
|---|---|---|
| **Working counter** | The control really works and shows results before anyone types. On a wide screen the results fill the height; without them it is a thin strip on an empty page | Field in the upper half, clear of the keyboard |
| **Object at scale** | Taller than the screen, cut by two edges, one light. Text in the empty part. Only the 55 to 80% nearest the text shows: put the telling part there | Object on top, cut by the side edge |
| **Timetable** | Real rows, tabular figures. The offer is a row like the others, only larger | Three columns: time, thing, state |
| **Contact sheet** | Equal frames, thin gaps, one frame two by two. 21 frames then fill 3, 4, 6 or 8 columns without a hole | Three columns |
| **Cutaway** | Thick cut lines, one highlighted part, numbers on the drawing. Words inside an SVG shrink with it to 5 px and ignore the reader's text size | Words below |
| **Statement** | One sentence worth its size, broken by meaning. Three lines of about 12 characters fill a laptop screen; two of 18 fill a third | Break again: fewer words a line |
| **Two moments** | One viewpoint, twice. The divider is a real slider with a label | Keep it sideways: up and down fights the scroll |
| **Index** | Large rows with one fact and a price. Pointing previews; a tap opens | A small picture in the row |
| **Plan** | Places pinned by number, a list with the same numbers. Place pins with `left`: a map does not mirror in Arabic | List first, plan under it |
| **Shelf** | One baseline, true relative sizes. A piece cut by the edge shows it continues | Same |
| **Label** | Real fields of that label: weight, origin, batch, price. The action is one of them | Two columns of fields |
| **One number** | A true number larger than any word, and one line on where it comes from | Unit under it |
| **Docked panel** | Scene fills the screen; the panel has solid ground, all facts, the action, and never moves | Panel is the lower half |
| **Open center** | Text in the corners, small and exact. The middle holds one thing that happens | Let it run past both sides; scaled to fit, it becomes an icon |
| **Long strip** | One continuous artifact at a fixed width. Each line shares a grid row with its note, so they stay level when either wraps | Notes between its parts |
| **Sheets** | Each has one color and one message, and its edge shows before it arrives | Same |
| **Same scale** | One ruler, two things, nothing exaggerated, both labeled on the mark | Overlap them on one corner. Stacked, the difference is lost |
| **Day ruler** | Real clock times, uneven spacing, a marker for now. With `flex: var(--hours) 1 0` per stop, labels cannot collide | Turn the axis vertical |
| **Letter** | One signed column of `30ch`, about 40 characters, at 2rem or more on a wide screen; smaller looks unstyled. The action answers it | Same |
| **Workbench** | Parts flat from above, at one scale, square to each other, filling the screen. Four in a row is a product grid | Two columns |

```css
/* Object at scale: it starts where the text ends, so no window shape pushes it over the words */
.opening { position: relative; display: grid; align-content: end; min-block-size: 100svh; padding: 48svh 1.25rem 2rem; overflow: clip; overflow-wrap: anywhere; }   /* else clip hides the end of a long word */
.opening .object { position: absolute; inset-block-start: -6svh; inset-inline-end: -22%; block-size: 52svh; aspect-ratio: 1; }
@media (min-width: 56em) {
  .opening { padding-block: 3rem; padding-inline: 52% 6vw; }
  .opening .object { inset-block-start: -9svh; inset-inline: auto 50%; inline-size: max(60vw, 118svh); block-size: auto; }
}

/* Statement: a span per line. cqi = 100 / (characters in the longest line * 0.55) */
.statement { container-type: inline-size; }
.statement h1 { font-size: clamp(2.25rem, 14cqi, 16rem); line-height: .95; }
.statement span { display: block; }
@supports (text-fit: grow) { .statement h1 { font-size: 2.25rem; text-fit: grow per-line-all 900%; } }   /* Chrome 150: exact fit */

/* Two moments: ltr, because pictures do not mirror. On input set --at to value + '%' */
.moments { position: relative; direction: ltr; overflow: clip; }
.moments .after { position: absolute; inset: 0; clip-path: inset(0 0 0 var(--at, 50%)); }
.moments input { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; margin: 0; opacity: 0; touch-action: pan-y; }
.moments::after { content: ""; position: absolute; inset-block: 0; left: var(--at, 50%); inline-size: 3px; background: #fff; pointer-events: none; }
.moments:has(:focus-visible)::after { outline: 3px solid #1d4f9c; }

/* Shelf: --cm is the real height of the whole picture, so crop it to the object. Captions wrap instead of widening their piece */
.shelf { display: grid; grid: auto auto / auto-flow max-content; justify-content: start; column-gap: 4vw; overflow-x: auto; scroll-snap-type: x proximity; padding-inline: var(--edge); scroll-padding-inline: var(--edge); }
.shelf > * { display: grid; grid-row: span 2; grid-template-rows: subgrid; margin: 0; scroll-snap-align: start; }
.shelf img { align-self: end; block-size: calc(var(--cm) * min(2rem, 2.9svh)); max-inline-size: none; }
.shelf figcaption { inline-size: 0; min-inline-size: 100%; }

/* Sheets: stick only when a whole sheet fits, or its end is never seen */
@media (min-height: 44em) { .sheet { position: sticky; inset-block-start: 0; min-block-size: 100svh; } }
```

A covered sheet counts as in view, so in-page links and Shift+Tab do not scroll back to it. Put the `id` on an empty element before each sheet, and scroll there on `focusin`.

## Sections

Pick by what the content **is**, and do not repeat a shape within a page.

| Shape | For | Build note |
|---|---|---|
| Wide figure | the most convincing thing you have | edge to edge, no card, no heading above, one line under it |
| Worked example | "what would this cost or save me?" | one or two values to change; the result is the largest text |
| Annotated document | a report or contract the product makes | at reading size, three notes beside it, numbered so they still match on a phone |
| Sequence with results | how it works | each step shows what exists after it |
| Wall of small things | many products, parts or places | dense, equal, one oversized; count as in Contact sheet |
| Closing counter | the end of the page | the real action again with its last missing fact, in a new form |

**Rhythm.** Mark each section loud, medium or quiet. Five medium sections in a row look like a template. Change the ground color, the width or the scale at least twice.

**Grid.** One deliberate exception, and at most three left edges for text on the page.

**Joins.** Let one ground color hold two sections, or let a picture cross the border. Build that with grid rows both grounds share. With a negative margin it covers the words as soon as it grows.

```css
/* The text track must be min(). As minmax(0, 42rem) it shares the width with its neighbors: 119 px on a phone */
.page { display: grid; grid-template-columns: [full-start] minmax(1.25rem, 1fr) [wide-start] minmax(0, 12rem) [text-start] min(42rem, 100% - 2.5rem) [text-end] minmax(0, 12rem) [wide-end] minmax(1.25rem, 1fr) [full-end]; }
.page > * { grid-column: text; } .page > .wide { grid-column: wide; } .page > .full { grid-column: full; }
```
