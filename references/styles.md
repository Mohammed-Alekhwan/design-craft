# Let the client choose: how it looks, and how it works

People can rarely say what they want, but they know it when they see it. So before something new is built, show three or four first impressions, made with **their** headline, picture and prices. Each is a pair: a **look** (colors, letters, picture) and a **way** (what the visitor does there: read one clear page, get a price at once, watch a picture change while scrolling, turn the product and open it). Then one question.

**Contents:** [When](#when) · [How](#how) · [Which way fits](#which-way-fits) · [The picture](#the-picture) · [After the choice](#after-the-choice)

## When

**Offer it** for a new page, site, store or app, and for a redesign that replaces the look.

**Do not offer it,** and just build, when:

- the user named both how it looks and how it works, or gave a page or a finished design to follow;
- it is a fix, a refinement, a new section or a new screen of something that has a look;
- the user said to decide yourself, not to ask, or to finish in one go;
- nobody can answer: you are a helper agent without a line to the user, or this runs on a schedule.

**Half decided?**

- **Only the look is fixed** (a brand, tokens, a `DESIGN.md`): the ways differ. Every pair wears the look that comes closest, in the brand's colors, with a headline or picture of its own to tell them apart.
- **Only the way was named** ("a page that tells it while you scroll"): only the looks differ, whatever the rules [below](#which-way-fits) say. If its fact is doubtful, put the clear page beside it. "Something in 3D" can be `object`, `inside` or `build`: take the one whose fact is true. If none is, say so in one sentence and offer the usual pairs.
- **An app, dashboard or form** gets looks only: how it works follows from the task.

Whenever you choose alone for something new, end the report with one line: which look and way it is, and that you can show others.

## How

1. **Do the thinking first.** Facts, headline and main picture come from [direction.md](direction.md), steps 1 to 3. Look and way dress that idea; they do not replace it. For a tool, take the next job from the [five answers](product-ui.md#five-answers-before-the-layout).
2. **See what there is:** `design-craft styles --for site`, or `shop`, `place`, `work`, `software`, `event`, `tool`. It lists the ways that suit, with what each one needs, the looks in a different order each time, so that you do not always take the same ones, and an example of `choice.json`.
3. **Pick three or four pairs,** as [below](#which-way-fits). They differ in what the visitor does, and in ground (light, dark, colored), letters and way of showing the picture. Two quiet white pages are one choice.
4. **Make them theirs.** `design-craft styles --way <way>` says what to write for that way. Keep it short and true, and put in what only this business has: the closed day, the number people call, the owner's own tool or sign. That is where a client recognizes the page as theirs, and what they miss first. Ask what the button should open: `link` or `whatsapp`. A figure the client has not confirmed gets `"example": true` and carries that word, also in the page you take. Put the brand's color in as `accent` or `paper`. Give each pair a `name` from the subject ("Night shift", not "Night") and, in the client's language, one sentence `why`: what it does for their visitors and what it asks of them. `needs` says in your own words what the client has to give.
5. **Make the previews:** `design-craft styles choice.json --out <a temporary folder>`. This writes `choice.html`, where each one can be watched and tried, and one picture of all of them with a computer, a phone and three moments of use. **Look at the picture yourself first.** Settle the lines that begin with `!`, such as words still to be translated. If a headline breaks badly, letters are hard to read or two options are alike, change that and run it again.
6. **Show it, then ask.** Send the picture into the chat if you can send files, and give the path of `choice.html`: "See how it works" plays each one. Then ask, with the question tool if there is one: one option per pair, your suggestion first, each with what the visitor can do there and what you would need from the client. Speak of what people do ("turn the mill and take it apart"), never of 3D, scrolling, WebGL or configurators. Everything else you need goes into the same round: at most two more questions. Then stop and wait. Do not build a favorite in the meantime.

## Which way fits

Start from the question the visitor brings, not from the effect you would like to build:

| The visitor asks | Ways | Only if this is true |
|---|---|---|
| Can I trust you? What do I get? | `page` | nothing: it always works |
| What will it cost me? Do you come to us? | `answer`, `cases` | a rule or range the owner stands behind; true jobs with figures |
| What do you have, and what does it cost? | `index` | twelve or more things whose names already mean something |
| Which one is right for me? | `guide` | many similar things, and someone who knows what suits whom |
| Can I have it my way? | `build` | a price table, and rules for what fits together |
| Are you open? What is on now? | `today`, `screen` | someone who changes it, or a fixed programme; everything said in 80 words |
| How is it made? What will happen to me? | `story` | one thing that changes in three or more true stages |
| What is in it? Why does it cost more? | `object` | a thing with a real inside: four to seven parts |
| What is it like there? | `inside` | a place that is itself what is sold or feared, and someone who knows it |
| Where does it go? | `route` | four or more true stops with a time or distance |

- **The last column decides,** however fine a way would look. It asks whether something exists: a real place, a thing with parts, a price table. If you know or can safely assume that, the way is in; its details (times, figures, names) may be typical ones, marked as examples and asked for on the card. If you cannot tell, that is one of your two questions. A shop with four products needs no guide: show all four side by side.
- **The clear page is always one of them,** in a look as strong as the others. It is a full answer, not the cheap one.
- **One is the most useful:** it answers the question the client hears all day. Usually it is your suggestion and stands first.
- **One is bolder than they would dare to ask for,** and still true. A fourth only if it is really different.
- **At most one with a 3D picture** (`object`, `inside`, `build` with a model), or two if one model serves both and the visitor does something different with it. At most one of `story`, `route`, `inside`, and one of `answer`, `guide`.
- **In a hurry or worried?** For a plumber, a clinic, a funeral, offer only calm ways (`page`, `answer`, `today`, `inside` for a first visit, `screen` where nobody needs convincing) and calm looks, even if they are then closer to each other. For a clinic `answer` gives a price, the hours or the way there, never whether something is serious.
- **Deciding alone:** the most useful way if you are sure of its fact, otherwise the clear page.

## The picture

Without one, or with the same one everywhere, the client compares only letters and colors, and the choice is hard.

- **Two or three different ones among four pairs.** Beside `look` a pair may name its own `picture`, `title`, `text` and more. The bread for one, the hands in the dough for another, the sign over the door for the clear page. A 3D model counts as one.
- **A quick drawing of the idea** as SVG, `viewBox="0 0 400 400"`, plain shapes, no background, painted with the four variables that `design-craft styles` explains, so that every look recolors it. Fifteen lines are enough. Parts in named groups (`<g id="lid">`) can be moved, shown and recolored by `story`, `build`, `inside` and others, so one good drawing does several jobs.
- **Photos the client has** are better, if they are good. The look *Cinema* needs one.
- Never a gray box and never a stock photo of someone else's place.

## After the choice

- **`design-craft styles take <number> choice.json --to <folder>`** writes the page they chose as files: words, look, picture, and a way that already works. Grow the site from it as [ways.md](ways.md) says. Without `--to` it prints only the look as CSS, for a tool or a project that has its own pages.
- **Keep what they chose recognizable.** Someone who picked the yellow poster and the mill they could open must find both on the finished page. Change them only for a reason you can say in one sentence.
- **The preview is not the finished layout.** Build the real first screen as [direction.md](direction.md) says, with the real picture and facts.
- **A mix is an answer too:** "how 1 works, in the colors of 3". Put both into one entry, run the previews again if you are unsure, and go on.
- **"None of them":** ask what is wrong with the closest one, then show three new ones. Not a third round: build the best guess and adjust it on the page.
- For a site that will grow, write look and way into `DESIGN.md` ([what goes in](direction.md#10-record-what-was-decided)). Then nobody has to ask again. Delete the temporary folder.
