# Let the client choose the style

People can rarely say which look they want, but they know it when they see it. So before a new page or app gets its look, show three or four, made with **their** headline, picture and prices, and let them pick. It takes a few minutes and saves building the wrong page.

**Contents:** [When](#when) · [How](#how) · [The picture](#the-picture) · [After the choice](#after-the-choice)

## When

**Offer it** for a new page, site, store or app, and for a redesign that replaces the look.

**Do not offer it,** and just build, when:

- the user already named a look, a brand, a model page or a design file, or the project has a `DESIGN.md`, tokens or a component library that decides it;
- it is a fix, a refinement, a new section or a new screen of something that has a look;
- the user said to decide yourself, not to ask, or to finish in one go;
- nobody can answer, because you are a helper agent without a line to the user, or this runs on a schedule. Then choose the strongest one yourself.

Whenever you chose alone for something new, end the report with one line: which look it is, and that you can show others.

## How

1. **Do the thinking first.** Facts, headline and main picture come from [direction.md](direction.md), steps 1 to 3. The looks dress that idea; they do not replace it. For a tool, take the next job from the [five answers](product-ui.md#five-answers-before-the-layout).
2. **See what there is:** `design-craft styles --for site`, or `shop`, `place`, `work`, `software`, `event`, `tool`. There are sixteen looks, listed in a different order each time, so that you do not always take the same ones.
3. **Pick three or four that are truly different** in ground (light, dark, colored), letters and way of showing the picture. One is what this client expects, one is what you would do, and one is bolder than they would dare to ask for. Two quiet white pages are one choice.
4. **Make them theirs.** Put the brand's color in as `accent` or `paper`. Give each a `name` from the subject ("Night shift", not "Night") and one sentence `why`, in the client's language: what it says about them and what it asks of them, such as good photographs. Write `choice.json`; running `design-craft styles` prints an example.
5. **Make the previews:** `design-craft styles choice.json --out <a temporary folder>`. This writes `choice.html`, which opens each one at full size, and one picture of all of them. **Look at the picture yourself first.** If a headline breaks in the wrong place, join the words with a no-break space (`\u00a0`). If letters are hard to read, or two looks are alike, take another look. Then run it again. On the phone preview only the first three items appear; say so if there are more.
6. **Show it, then ask.** Send the picture into the chat if you can send files, and give the path of `choice.html` for a closer look. Then ask with the question tool if there is one: one option per look with its `why`, your suggestion first. Without that tool, ask in one short sentence. Then stop and wait. Do not build a favorite in the meantime.

Ask everything else you need in the same round: at most two more questions.

The words in the previews come from `choice.json` and stay on this computer. Only for Arabic and other letters that the bundled fonts lack does the preview load the typeface from Google Fonts.

## The picture

Without one, the previews differ only in letters and color, and the choice is hard.

- **A quick drawing of the idea** as SVG, `viewBox="0 0 400 400"`, plain shapes, no background. Paint with four variables, and every look recolors it: `var(--p1)` main shape, `var(--p2)` second shape, `var(--p3)` light parts, `var(--p4)` dark lines and details. Fifteen lines are enough. What has one color in life, such as an olive or a lemon, gets that color directly; let the bed, the plate or the box around it change with the look. Or set `p1` to `p4` for one look.
- **Photos the client has** are better, if they are good. The look *Cinema* needs one.
- Never a gray box and never a stock photo of someone else's place.

## After the choice

- `design-craft styles take <number or look> choice.json` prints the look: colors as CSS variables with measured contrast, typefaces with their link, and five rules. Start the page from that.
- **Keep what they chose recognizable.** Someone who picked the yellow poster must see that yellow and those letters on the finished page. Change them only for a reason you can say in one sentence.
- **But the preview is not the layout.** It is a direction with a drawing in it. Build the real first screen as [direction.md](direction.md) says, with the real picture and something to do.
- **A mix is an answer too:** "the letters of 1, the colors of 3". Put both into one entry, run the previews again if you are unsure, and go on.
- **"None of them":** ask what is wrong with the closest one, then show three new ones. Not a third round: build the best guess and adjust it on the page.
- For a site that will grow, write the look into `DESIGN.md` ([what goes in](direction.md#10-record-what-was-decided)). Then nobody has to ask again. Delete the temporary folder.
