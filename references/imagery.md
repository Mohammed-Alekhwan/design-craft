# Imagery: making pictures when there are none

Most requests arrive without photos. Something on the page must still show the subject: no gray boxes, no decorative gradients.

## 1. Choose the kind

| The subject is | Make |
|---|---|
| A thing with a shape (tool, bottle, lamp, fruit, chair) | the object, built from its measurements (section 2) |
| Several goods, a craft, a kitchen, a workshop | three to five such objects on one table, one light |
| Software | its real screen, built in HTML at reading size |
| A place people go for its look (desert, coast, view) | the place itself, in the light that matters to the story ([A place](#a-place)) |
| A route, a site, a building | a plan, section or map |
| A service with nothing to show | the one line, mark or gap that changes because of it, very large. A whole ticket or list is only a container |
| A fabric, weave, stone, light | the material itself, large |
| An idea, an event, a number | type as the picture |

One picture, large, beats a set of small ones. Avoid the flat landscape of layered hills with a sun: even drawn well it looks like wallpaper. Tell the user it is a stand-in and which photo should replace it: subject, angle, crop.

## 2. Build an object from its measurements

Hand-drawn SVG objects fail at the outline, then at the light, and you see neither while writing the path. So do not draw anything round, lit or seen at an angle. (Two things are fine as SVG: a flat view from the side made of circles, straight lines and even strokes, such as a wheel, a sign or a plan; and flat boards, boxes and frames seen at an angle, when a few lines of script compute every corner from the real sizes.) `assets/solid.js` takes sizes in centimeters and computes outline, light and shadow. Read only the comment at the top of the file, then link or copy it. The samples show the syntax; bring your own subject, sizes and colors.

```html
<div id="mug" role="img" aria-label="Stoneware mug, dipped in blue glaze"></div> <!-- give it a CSS size -->
<script>
const pic = solid(mug, `
  float body = cup(p), grip = bend(p, vec3(3.6, 7.6, 0), vec3(9.6, 8, 0), vec3(3.6, 1.8, 0), .55, .5);
  body = melt(body, max(grip, 3.7 - length(p.xz)), .5);     // joins softly, stays out of the inside
  add(body, p.y < 3.2 + .2 * noise(p * 1.3) ? #35506b : #e6dfd0, .6);
`, { width: 22, look: [1, 4.4, 0], from: [.35, .45, 1], turned: {
  cup: [[3.2, 0], [3.8, .3], [4, 3], [4, 8.6], [3.8, 9.1], [3.5, 8.6], [3.5, 3], [2.9, .9]] } });  // up, over the lip, down inside
</script>
```

1. **Write the real sizes first:** height, widest point and where it sits, wall, reach of the handle. Then two to four big parts.
2. **Three details that prove it,** such as a lip, a foot, a seam, an opening. Not thirty.
3. **One main color, one accent,** varied a little with `noise`. Fruit skin and wood grain come from it too.
4. **Crop on purpose.** `width` at 1.3 times the object shows all of it, 0.7 cuts it boldly. Camera: `[.1, .3, 1]` for goods, `[.3, .03, 1]` to make it tall, `[.2, 1.1, .8]` for a table from above.
5. **Hand-made things are not perfect.** Bend the space first: `vec3 q = p + .1 * vec3(noise(p * .8), noise(p * .8 + 7.), noise(p * .8 + 13.));`, then build from `q`.
6. **Look, then correct numbers.** Usual faults: a part that floats, a handle poking into a hollow, the top cut off.

**Good at:** pots, bottles, lamps, furniture, simple tools, fruit, folded towels, a plant with plain leaves, woven surfaces (loop over the strands), groups on a board.
**Fails at:** whole people and animals, also small, from behind or from above (swimmers in a pool looked like mannequins calling for help; a single hand or finger can work). Let what belongs to people stand for them, such as a row of simple slippers at the edge or a bag on the bench, or draw them flat with hair, clothes and one friendly face. For several people write one function that takes the places of head, hips, hands and feet and computes the bend of elbows and knees, with sleeves and trousers as thick round strokes: climbers, swimmers and people sitting side by side then share proportions, and a pose is five points. It also fails at laced shoes, worn clothes, draped cloth, glass, clear liquids, small lettering. Choose another row of the table for those, and set label text in HTML. On a phone, labels stand above or below the picture: laid on it, they cover it as soon as someone uses larger text. **Weak at:** a bus, car or shop front as the main picture: two judges called a computed bus stiff, crude and empty. Show it from above or cut open, with things on the seats that tell who rides (a guitar, leeks, a football: the same judges' favorite), or draw it flat with faces in the windows. Never pass a built object off as the client's real product.
**One short word can be the object:** rods and `melt` for the strokes, and a real thing for the letter that resembles it.
**Honey and paint work:** let the surface bulge, gloss .95, and color honey by its depth, light at the thin edge:

```js
const honey = solid([1600, 1200], `
  float side = abs(p.x + 5. * sin(p.z * .16)), bed = 3. + 11. * smoothstep(2., 17., side), top = 6.4 - .035 * side * side;   // valley, honey
  float land = box(p - vec3(0, 9, 0), vec3(36, 18, 26), .4);
  add(max((p.y - bed) * .5, land), #a08a5c, .1);
  add(max((p.y - top) * .8, max(land, (bed - p.y) * .5 - .5)), mix(#ffab1f, #a34a04, clamp((top - bed) / 3.4, 0., 1.)), .95);
`, { width: 46, look: [0, 6, 0], from: [.15, .7, 1] });
```

**Ship the image, not the code.** The first draw blocks the page for 1 to 6 seconds. Draw once with `solid([1600, 1200], ...)`, then save it. The background is transparent, so it sits on any light color:

```bash
design-craft try object.html "js pic.toDataURL('image/webp', .9)" > out.txt
node -e "const f=require('fs');f.writeFileSync('mug.webp',Buffer.from(f.readFileSync('out.txt','utf8').replace(/\0/g,'').match(/base64,([\w+/=]+)/)[1],'base64'))"
```

Several at once: give each canvas an `id`, which becomes the file name.

```bash
design-craft try object.html "js [...document.querySelectorAll('canvas[id]')].map(c => c.id + '=' + c.toDataURL('image/webp', .9)).join(' ')" > out.txt
node -e "const f=require('fs');for(const m of f.readFileSync('out.txt','utf8').replace(/\0/g,'').matchAll(/([\w-]+)=data:image.webp;base64,([\w+/=]+)/g))f.writeFileSync(m[1]+'.webp',Buffer.from(m[2],'base64'))"
```

For a page that must be one file, put the result in the `src` as it is; 35 to 155 KB each. If the page must draw live, put the saved image in the box first: it stays there without WebGL2.

## Let the visitor do it: frames

The same object can form, open, fold, fill or fall apart under the visitor's finger. Give a point more than one place and it moves through them; `at` runs from 0 to 1 in the shape code. 24 frames with three shapes came to one image of 245 KB (480 px each, quality .75).

```js
const sheet = solid([480, 480], `add(body(p), mix(#4d5a66, #c3ccd4, at), .5 - .45 * at);`,
  { width: 30, look: [0, 8, 0], frames: 24, turned: {          // 6 columns, 4 rows; takes 10 to 20 seconds
    body: [[5.5,0, 4,0, 4,0], [7.4,1, 6,1.5, 6.4,2], [7.2,4, 8.4,5, 7.6,7], [5,7, 9.2,8.4, 5,12], [2.4,8, 9.5,9.4, 5.2,16],   // first, second, last shape
          [1.4,8.1, 8.9,9.5, 4.5,16.2], [1,7.9, 8.2,8, 4,12], [.6,7.7, 7.2,4.8, 6.6,7], [.3,7.6, 4.6,2.2, 5,2.2], [0,7.5, 0,1.4, 0,1.4]] } });
```

Save the sheet as an image (above) and load it after the first paint, with the first frame as the opening picture. Then drag, arrow keys or scroll choose the frame:

```html
<div class="make" id="make"><input type="range" max="23" value="0" aria-label="Change the shape"></div>
<style>
.make { position: relative; inline-size: min(100%, 30rem); aspect-ratio: 1; touch-action: pan-y; cursor: ew-resize; user-select: none;
  background: url(frames.webp) 0 0 / 600% 400%; }
.make input { position: absolute; inset: auto 15% 6%; opacity: 0; pointer-events: none; }   /* for the keyboard */
.make:has(:focus-visible) input { opacity: 1; }
</style>
<script>
const slider = make.querySelector('input'), cols = 6, rows = 4;
const show = i => { slider.value = i; i = +slider.value; make.style.backgroundPosition = `${i % cols * 100 / (cols - 1)}% ${Math.floor(i / cols) * 100 / (rows - 1)}%`; };
slider.oninput = () => show(slider.value);
make.ondragstart = () => false;   // else the browser drags an <img>, or anything selected, itself: one move, then pointercancel
make.onpointerdown = e => {
  const x = e.clientX, from = +slider.value; make.setPointerCapture(e.pointerId);
  make.onpointermove = m => show(from + (m.clientX - x) / make.clientWidth * cols * rows);
  make.onpointerup = make.onpointercancel = () => make.onpointermove = null; };
</script>
```

- **The finger goes on the object itself.** A visible slider beside it feels like a settings page, and lost to direct touch in a test. The first frame already says what the thing is, and a short label on it names the act, in plain words that do not look like a button.
- **Test it with a mouse too.** The `dragstart` line is needed for an `<img>`, and for a background once the page is selected; there `draggable="false"` is not enough.
- What they made stays theirs: show the same frame again where the page needs it.
- **Text on top of the object blocks the finger.** Give such text `pointer-events: none`, and its links and buttons `auto`.
- **Choose the color people want to touch.** Wood, food and cloth turn to mud when dark and gray. Keep them warm and lit, on a ground that is clearly lighter or darker.
- Never let running text pass behind the object. On phones, give the words their own ground, and leave no scroll step with half a screen empty.

## A place

`assets/scene.js` builds a landscape from a few lines: the height of the ground, what stands on it, sun, sky, lamps, fog, water. Read the comment at the top, and in `assets/scene-demo.html` the place nearest to yours: a rocky desert, green terraces in fog, a harbor. Take the method from it, not the place.

- **Light from the side,** 60 to 110 degrees; for houses and roofs 110 to 130, or the walls facing you stay dark. The sun straight ahead makes everything flat and dark.
- **The same place at another hour** lies exactly on top of the first, so day can turn to night under the visitor's finger. Open on the hour they come for.
- **Bare hills look like plastic.** Add `rough(p * .12, 5)` to the height, and one thing whose size everyone knows, such as a person, a house or a boat.
- **Look at it in daylight too.** Night hides torn rock and gaps.
- **Tall for phones:** draw a second one, `[780, 1500]`, with `wide` near 35 and the subject in the middle third. A wide picture cut to a phone loses it.
- **Good from about 15 meters away,** people from 25: rock, sand, hills, water, small houses, flat roofs, fire, lit windows. **Fails at:** anything close, forest edges, city streets, a moon with its marks, a real place people would recognize. The stars are invented, so never call them the real sky.
- Ship the picture, not the code, as in section 2.

## 3. Turn it into print

**Engraved around the form.** The strongest treatment for a built object: lines run round it, as on a banknote, and swell in the shadow. With flat colors it reads as a poster, without them as an old plate.

```js
solid(box, shape, { ...options, lines: { gap: .36, along: [0, 1, 0], ink: '#1d3a2a' } });   // fill: false for lines only
```

- `gap` in centimeters: about 30 lines across the object. `along` is the direction they stack in: up for pots and fruit, sideways for a finger, a bottle lying down or a tool.
- Light from the side gives thick and thin lines. Light from straight above leaves the top bare.
- Light colors, dark ink. For a flat thing on the table use `table: false`, or its shadow looks like fur.

**Anything else:** `assets/ink.js` turns a photo, a gray SVG or a solid.js picture into straight-line engraving, halftone or dither in one ink.

```js
await ink(canvas, solid([1440, 810], shape, options), { style: 'engrave', ink: '#1d2a5b', gap: 5, contrast: 1.3 });
await ink(canvas, photo, { style: 'halftone', ink: '#9b1c1f', gap: 7, fit: 'cover' });
await ink(canvas, photo, { style: 'dither', ink: '#ff9d2e', gap: 4, invert: true }); // light ink on a dark ground
```

- **Build the source in middle grays,** about `#a0a0a0`. Near white loses its lit edge, dark blue prints as a blot. For `invert`, the ground must be transparent or dark, or it is inked too.
- `gap` 4 to 6 for small pictures, 9 to 14 to read as graphic. One ink and one treatment for the whole page.
- The canvas needs a CSS size and a text alternative. Photos must come from the same site through a server, not from a `file://` page.

## 4. A material as the ground

`assets/material.js` draws moving or still surfaces such as cloth folds, water and height lines, with safe fallbacks. Pass `sharp: true` for height lines, ribbed cloth and weaves. Use it when the page is **about** that material or place, and `solid.js` for a weave you can almost touch.

## 5. The interface as the picture

- In an opening, show the one row, field or message that proves the claim. The whole screen belongs further down.
- Build the real screen in HTML with typical data, marked once as sample data. Keep its text at 13 px or more after scaling; on phones, crop instead of shrinking.
- If one click shows the point, let the visitor click. If its controls do nothing, hide it from assistive technology and describe it in one sentence.

## 6. Plans, sections and data

- **Set the `viewBox` in real centimeters,** one unit for each. Then a 90 cm door is right without judging by eye.
- **Section:** what is cut is solid and dark at its true thickness. What lies beyond is thin and pale. One color marks the point of the picture. A 172 cm person gives the scale.
- Label parts directly with short leader lines, not a legend. Labels in the drawing shrink with it, so on phones crop it or move them to HTML.
- **Box in depth,** width `w`, depth `w`: top `matrix(.866 .5 -.866 .5 0 0)`, left side `matrix(.866 .5 0 1 X Y)` with X = -.866w and Y = .5w, right side `matrix(.866 -.5 0 1 0 w)`. Three tones of one color.
- **Data as the picture:** the client's own figures on one honest scale. No figures, no chart.

## 7. Type as the picture

- Crop letters by the edge of the screen, stack one word, or run a number the full height. Let something happen to it that belongs to the subject: a tide height half under water, distorted below the line.
- Clip a picture inside large letters with `background-clip: text` only on a word of six letters or fewer, with a solid `color` fallback.

## 8. When the check flags a drawing

`shape-assembled-illustration` is advisory. It fires on an inline SVG when all of these hold: 200 px or more on both sides, 8 or more filled `rect`, `circle`, `ellipse` or `polygon`, 3 or more fill colors, fewer than 3 text labels, and at most 3 paths per shape.

- **An object or a scene:** it is right. Rebuild it with section 2; do not turn rectangles into paths to silence it.
- **A flat drawing in a style the client chose** (poster, cut paper, toy box): keep it, if it reads as deliberate at full size: one light, one outline width or none, few colors, overlaps, real proportions.
- **A plan, map or diagram** whose parts truly are rectangles: keep it. Label the parts, or record it: `design-craft hooks ignore-value shape-assembled-illustration '*' --file plan.html --reason 'floor plan'`.
- **Silence proves nothing.** Clip art made of seven shapes passes. Look at it.

## 9. Image generators

If the session has an image tool, use it for scenes and for what section 2 fails at. Never for the client's real product, staff, premises or logo.

- Prompt in this order: subject, view and crop, light, surface and palette, what to leave empty for text. Name materials, not moods.
- Ask for a plain ground in the page's own color instead of a transparent one, which often arrives as a painted checkerboard. Set all words in HTML.
- Generate the whole set with the same light. Check hands, lettering and repeated patterns. Save the files with the project, since hosted links often expire.
- Tell the user which images are generated.

## 10. Treating real photos

**Uneven sources:** give all of them the same two inks. Multiply alone leaves the shadows black; the `lighten` layer turns them into the second color.

```css
.duo { position: relative; isolation: isolate; background: #f2c14e; }              /* the lights */
.duo img { display: block; inline-size: 100%; filter: grayscale(1) contrast(1.15); mix-blend-mode: multiply; }
.duo::after { content: ""; position: absolute; inset: 0; background: #1d2a5b; mix-blend-mode: lighten; pointer-events: none; } /* the shadows */
```

- **Goods on white:** `mix-blend-mode: multiply` on one light colored ground, one shared baseline, true relative size. On a dark ground the goods vanish; cut them out instead.

## Check

- Cover the text. Does the picture say what is sold or done here?
- Look at it at phone size. Is it still recognizable?
