# Let the client choose: how it looks, and how it works

People can rarely say what they want, but they know it when they see it. So before something new is built, show three or four first impressions, made with **their** headline, picture and prices. Each is a pair: a **look** (colors, letters, picture) and a **way** (what the visitor does there: read one clear page, get a price at once, watch a picture change while scrolling, turn the product and open it). Then one question. It takes a few minutes and saves building the wrong site.

**Contents:** [When](#when) · [How](#how) · [Which way fits](#which-way-fits) · [The picture](#the-picture) · [After the choice](#after-the-choice)

## When

**Offer it** for a new page, site, store or app, and for a redesign that replaces the look.

**Do not offer it,** and just build, when:

- the user already named a look, a brand, a model page or a design file, or the project has a `DESIGN.md`, tokens or a component library that decides it;
- it is a fix, a refinement, a new section or a new screen of something that has a look;
- the user said to decide yourself, not to ask, or to finish in one go;
- nobody can answer, because you are a helper agent without a line to the user, or this runs on a schedule. Then choose the strongest one yourself.

**Half decided?** If only the look is fixed, every option wears it and the ways differ. If only the way was named ("something in 3D", "a page that tells it while you scroll"), every option works that way and the looks differ. When the fact that way lives on is missing, say so in one sentence and put the clear page beside it. An app, dashboard or form gets looks only: how it works follows from the task.

Whenever you chose alone for something new, end the report with one line: which look and way it is, and that you can show others.

## How

1. **Do the thinking first.** Facts, headline and main picture come from [direction.md](direction.md), steps 1 to 3. Look and way dress that idea; they do not replace it. For a tool, take the next job from the [five answers](product-ui.md#five-answers-before-the-layout).
2. **See what there is:** `design-craft styles --for site`, or `shop`, `place`, `work`, `software`, `event`, `tool`. It lists the ways that suit, with what each one needs, then the looks in a different order each time, so that you do not always take the same ones.
3. **Pick three or four pairs,** as [below](#which-way-fits). They differ in what the visitor does, and in ground (light, dark, colored), letters and way of showing the picture. Two quiet white pages are one choice.
4. **Make them theirs.** `design-craft styles --way <way>` says what that way needs in `choice.json`; `design-craft styles` prints the rest. Write short, true content for each, and put in what only this business has: the closed day, the number people call, the owner's own tool or sign. That is where a client recognizes the page as theirs, and what they miss first. Ask what the button should open: `link` or `whatsapp`. A figure the client has not confirmed gets `"example": true`, alone or at the top for all, and carries that word, also in the page you take. Put the brand's color in as `accent` or `paper`. Give each pair a `name` from the subject ("Night shift", not "Night") and one sentence `why`, in the client's language: what it does for their visitors and what it asks of them; `needs` says in your own words what the client has to give. Buttons and small words exist in English, Arabic, German, French and Spanish; for another `lang` the next step prints the missing ones, to translate and paste into the file: `"ui"` for all pages, `"today": { "ui": {...} }` for one way.
5. **Make the previews:** `design-craft styles choice.json --out <a temporary folder>`. This writes `choice.html`, where each one can be watched and tried, and one picture of all of them with a computer, a phone and three moments of use. **Look at the picture yourself first.** If a headline breaks in the wrong place, join the words with a no-break space (`\u00a0`). If letters are hard to read, or two options are alike, change one and run it again.
6. **Show it, then ask.** Send the picture into the chat if you can send files, and give the path of `choice.html`: "See how it works" plays each one. Then ask with the question tool if there is one: one option per pair, your suggestion first, each with what the visitor can do there and what you would need from the client. Speak of what people do ("turn the mill and take it apart"), never of 3D, scrolling, WebGL or configurators. Without that tool, ask in one short sentence. Then stop and wait. Do not build a favorite in the meantime.

Ask everything else you need in the same round: at most two more questions.

The words in the previews stay on this computer. Two things are loaded from the network: a typeface from Google Fonts for Arabic and other letters that the bundled fonts lack, and GSAP from cdn.jsdelivr.net when a preview that moves with it is played.

## Which way fits

Start from the question the visitor brings, not from the effect you would like to build:

| The visitor asks | Ways | Only if this is true |
|---|---|---|
| Can I trust you? What do I get? | `page` | nothing: it always works |
| What will it cost me? Do you come to us? | `answer`, `cases` | a rule or range the owner stands behind; true jobs with figures |
| Which one is right for me? | `guide`, `index` | many similar things and what suits whom; names that already mean something |
| Can I have it my way? | `build` | a price table, and rules for what fits together |
| Are you open? What is on now? | `today`, `screen` | someone who changes it, or a fixed programme; everything said in 80 words |
| How is it made? What will happen to me? | `story` | one thing that changes in three or more true stages |
| What is in it? Why does it cost more? | `object` | a thing with a real inside: four to seven parts |
| What is it like there? | `inside` | a place that is itself what is sold or feared, and someone who knows it |
| Where does it go? | `route` | four or more true stops with a time or distance |

- **The clear page is always one of them,** in a look as strong as the others. It is a full answer, not the cheap one.
- **The second is the most useful one:** it answers the question the client hears all day. Usually it is your suggestion and stands first.
- **The third is bolder than they would dare to ask for,** and still true. A fourth only if it is really different.
- **At most one with a 3D picture** (`object`, `inside`, `build` with a model). At most one of `story`, `route`, `inside`, and one of `answer`, `guide`.
- **In a hurry or worried?** For a plumber, a clinic, a funeral, offer only calm ways: `page`, `answer`, `today`, `screen`, and `inside` for a first visit.
- **If its fact is missing, a way is out,** however fine it would look. The best shop for a guide is a poor place for one with four products.
- **Deciding alone:** the most useful way if you are sure of its fact, otherwise the clear page.

## The picture

Without one, the previews differ only in letters and color, and the choice is hard. The same one in every preview is hardly better: then the client compares colors.

- **Two or three different ones among four pairs.** Beside `look`, a pair may name its own `picture`, `title`, `text`, `action`, `menu`, `items` and `facts`; the rest is shared. The bread for one, the hands in the dough for another, the sign over the door for the clear page. A 3D model counts as a picture of its own.
- **A quick drawing of the idea** as SVG, `viewBox="0 0 400 400"`, plain shapes, no background. Paint with four variables, and every look recolors it: `var(--p1)` main shape, `var(--p2)` second shape, `var(--p3)` light parts, `var(--p4)` dark lines and details. Fifteen lines are enough. What has one color in life, such as an olive or a lemon, gets that color directly; let the bed, the plate or the box around it change with the look. Or set `p1` to `p4` for one look.
- **Parts in named groups** (`<g id="lid">`): `story`, `build`, `inside` and others move, show or recolor them, so one good drawing can do several jobs.
- **Photos the client has** are better, if they are good. The look *Cinema* needs one.
- Never a gray box and never a stock photo of someone else's place.

## After the choice

- **`design-craft styles take <number> choice.json --to <folder>`** writes the page they chose as files: words, look, picture, and a way that already works, on phones, by keyboard and without a script. Grow the site from it as [ways.md](ways.md) says. Without `--to` it prints only the look as CSS, for a tool or a project that has its own pages.
- **Keep what they chose recognizable.** Someone who picked the yellow poster and the mill they could open must find both on the finished page. Change them only for a reason you can say in one sentence.
- **But the preview is not the finished layout.** Build the real first screen as [direction.md](direction.md) says, with the real picture and facts.
- **A mix is an answer too:** "how 1 works, in the colors of 3". Put both into one entry, run the previews again if you are unsure, and go on.
- **"None of them":** ask what is wrong with the closest one, then show three new ones. Not a third round: build the best guess and adjust it on the page.
- For a site that will grow, write look and way into `DESIGN.md` ([what goes in](direction.md#10-record-what-was-decided)). Then nobody has to ask again. Delete the temporary folder.
