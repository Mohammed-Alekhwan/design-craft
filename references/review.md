# Review: improve something that exists

Make it clearly better and keep what is the owner's.

## How far to go

| They say | Change | Leave alone |
|---|---|---|
| "What do you think?", critique, audit | nothing: [report](#report) and stop | everything |
| "Fix the mobile version", "fix this button" | that, at that size | every other size and part |
| "Polish", "finish it", "feels clumsy" | order, states, labels, spacing, sizes | the layout idea, and where daily users expect things |
| "Make it look better", "generic", "boring" | first screen, what leads, type, scale, filler sections | name, logo, main color, facts, prices, menu targets |
| "Redesign", "start over" | the whole look: [direction.md](direction.md) | facts, content, function |

For "make it look better", if the owner has to be told what changed, it was too timid. For "polish", if a daily user has to search for a button, it was too much.

## Look before touching

```bash
design-craft shot <page> --viewport 320x700,390x844,1440x900 --out before   # again with --full
design-craft try <page> --at 1440x900 --out before "click Save" "shot empty-form"
design-craft detect --before <page.html>   # only if you will edit; saves links, fields, ids in .impeccable/wiring
design-craft walk <page>   # once now: what it says today was there before you
design-craft walk <page>                   # last, so it does not steer your eye; add steps for each later screen
```

1. **First screen, every size.** Write what the eye meets first, second and third, then what the visitor came for. The gap is usually the biggest problem.
2. **Do the main task** empty, wrong, right, and with a failing server: put `"js window.fetch=async()=>new Response('',{status:500}); 1"` before the click.
3. **Read every word.** No command points these out:
   - facts that disagree: opening hours, a count next to its list
   - buttons that do nothing, or say "Success" when nothing was saved
   - actions that only appear on hover (`walk` notices them only at opacity 0)
   - errors nobody sees, or that wipe what was typed
   - one thing with three names

## Find the two or three that matter

- **The best material is often already there, badly placed:** a promise in the small print, a name in the third paragraph. Find the most specific true sentence, number or picture and lead with it. That beats new decoration.
- **Look for the shared cause.** Pale text in nine places is one color value: change the token, not nine copies.
- **Rank by harm:** first what stops people, loses their work or misleads them, including people who use a keyboard or screen reader; then what hides the reason they came; then looks.
- Do those properly, then the small ones in one pass. Small fixes alone read as "nothing changed".

If the page contradicts itself, compute the answer when the data is there. If only the owner knows, as with opening hours, leave both and ask first thing in the report.

Then load the file for what you found: [product-ui.md](product-ui.md), [store.md](store.md), [responsive.md](responsive.md), [copy.md](copy.md).

## Fix

1. **Keep the wiring:** ids, field names, form addresses, anchors, tracking and test attributes. A new field type can change what the server receives: `type="date"` sends `2027-01-31`, whatever the visitor sees.
2. **A button with nothing behind it** is not a feature to invent. Connect it when the address or function exists. Otherwise report that it still does nothing.
3. **Use it again.** Fixes bring their own faults: when "Return" removes a row, the next row slides under the pointer and a double click takes that one too.
4. `design-craft detect --kept <page.html>` lists what went missing. A changed field shows as one missing and one new, and two links you merged on purpose show as one missing. It ignores tracking attributes and reads only `.html`; elsewhere read the removed lines in `git diff`. An inline script counts as one piece: one word changed in it on purpose also ends with "Wiring check failed" and a hash. Delete `.impeccable/` from the client's folder when you are done, if it was not there before.
5. After a fix at one size, take the same pictures again. An untouched size gives an identical file (`cmp before/1440x900.png after/1440x900.png`).

## Bolder, quieter, simpler

Touch only what was named. Bring in no new colors, fonts or effects; more of a color the page already has is fine.

- **Bolder, "make it pop":** one decisive move in scale, contrast or space, with everything around it calmer. Use the page's own best moves first.
- **Quieter:** find the one source (saturation, contrast, weight, scale, motion, number of elements), lower that, and keep a few strong anchors.
- **Simpler:** name the main goal, then remove, combine or hide what does not serve it. Cut steps before features, and never what people need to decide.

## Report

**Critique or audit:** a verdict in two sentences; what must stay; up to five problems in order, each with place, reason and fix; the rest in one line each; the one change that would help most; what you could not test.

**After a fix:** what is different, everything removed or reworded so they can object, and questions only the owner can answer.
