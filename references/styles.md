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
- **A logo and two colors, but no rules for more** (most small shops) is not a fixed look: logo and colors stay in every pair; letters, ground, picture and way are open.
- **Only the way was named** ("a page that tells it while you scroll"): only the looks differ, whatever the rules [below](#which-way-fits) say. If its fact is doubtful, put the clear page beside it. "Something in 3D" can be `object`, `inside` or `build`: take the one whose fact is true. If none is, say so in one sentence and offer the usual pairs.
- **An app, dashboard or form** gets looks only: how it works follows from the task.
- **A shop with hundreds of products** [works like a shop](store.md#home-page), so its home page gets looks only too. A way such as `set` or `guide` is a part further down, or a page for one collection.

Whenever you choose alone for something new, end the report with one line: which look and way it is, and that you can show others.

## How

1. **Do the thinking first.** Facts, headline and main picture come from [direction.md](direction.md), steps 1 to 3. Look and way dress that idea; they do not replace it. For a tool, take the next job from the [five answers](product-ui.md#five-answers-before-the-layout).
2. **See what there is:** `design-craft styles --for site`, or `shop`, `place`, `work`, `software`, `event`, `tool`. It lists the ways that suit, with the question each one answers and what it needs; the looks, in another order each time, so that you do not always take the same ones; and an example of `choice.json`.
3. **Pick three or four pairs,** as [below](#which-way-fits). They differ in what the visitor does, and in ground (light, dark, colored), letters and way of showing the picture. Two quiet white pages are one choice.
4. **Make them theirs.** `design-craft styles --way <way>` says what to write for that way. Keep it short and true, and put in what only this business has: the closed day, the number people call, the owner's own tool or sign. That is where a client recognizes the page as theirs, and what they miss first. A figure the client has not confirmed gets `"example": true` and carries that word, also in the page you take. Put the brand's color in as `accent` or `paper`. Give each pair, in the client's language, a `name` from the subject ("Night shift", not "Night"), one sentence `why` (what it does for their visitors, what it asks of them), and `needs`, what the client has to give.
5. **Make the previews:** `design-craft styles choice.json --out <a temporary folder>`. This writes `choice.html`, where each one can be watched and tried, and one picture of all of them with a computer, a phone and three moments of use. **Look at the picture yourself first.** Settle the lines that begin with `!`, such as words still to be translated. If a headline breaks badly, letters are hard to read or two options are alike, change that and run it again.
6. **Show it, then ask.** Send the picture into the chat if you can send files, and give the path of `choice.html`: "See how it works" plays each one. Then ask, with the question tool if there is one: one option per pair, your suggestion first, each with what the visitor can do there and what you would need from the client. Speak of what people do ("turn the mill and take it apart"), never of 3D, scrolling, WebGL or configurators. Everything else you need goes into the same round: at most two more questions, first of all what the button should open. Then stop and wait. Do not build a favorite in the meantime.

## Which way fits

Start from the question the visitor brings, not from the effect you would like to build. The list of step 2 says which way answers it.

- **What a way needs decides,** however fine it would look. The point is whether something exists: a real place, a thing with parts, a price table. If you know or can safely assume that, the way is in; its details (times, figures, names) may be typical ones, marked as examples and asked for on the card. If you cannot tell, ask first or leave it out. A shop with four products needs no guide: show all four side by side.
- **The clear page is always one of them,** in a look as strong as the others. It is a full answer, not the cheap one.
- **One is the most useful:** it answers the question the client hears all day. Usually it is your suggestion and stands first.
- **One is bolder than they would dare to ask for,** and still true. A fourth only if it is really different.
- **At most one with a 3D picture** (`object`, `inside`, `build` with a model), or two if one model serves both and the visitor does something different with it. At most one of `story`, `route`, `inside`, one of `answer`, `guide`, and one of `build` (one thing, many versions) and `set` (many things, one total).
- **In a hurry or worried?** For a plumber, a clinic, a funeral, offer only calm ways (`page`, `answer`, `today`, `inside` for a first visit, `screen` where nobody needs convincing) and calm looks, even if they are then closer to each other. For a clinic `answer` gives a price, the hours or the way there, never whether something is serious.
- **Deciding alone:** the most useful way if you are sure of its fact, otherwise the clear page.

## The picture

Without one, or with the same one everywhere, the client compares only letters and colors, and the choice is hard.

- **Two or three different ones among four pairs.** Beside `look` a pair may name its own `picture`, `title`, `text` and more. The bread for one, the hands in the dough for another, the sign over the door for the clear page. A 3D model counts as one.
- **A quick drawing of the idea** as SVG, `viewBox="0 0 400 400"`, plain shapes, no background, painted with the four variables that `design-craft styles` explains, so that every look recolors it. Fifteen lines are enough. Parts in named groups (`<g id="lid">`) can be moved, shown and recolored by `story`, `build`, `inside` and others, so one good drawing does several jobs.
- **Photos the client has** are better, if they are good. Those in their shop or site can stay there: `"picture"` takes the `https://` address too. Then the previews need the internet, and the finished page depends on that address. Ask before you save them beside the page. The look *Cinema* needs one.
- **What people choose by eye** (clothes, flowers, tiles) shows itself in photos. `page` and `story` carry them large, `guide` asks for whom and for what and answers with a photo, and `set` stands pieces that are bought together side by side, each with its photo and price, under one total. `index` lives from names, and `build` from a drawing or a 3D model. If the best idea is none of the thirteen ways, build that one preview by hand, with the same photos and prices, and show it beside the others.
- Never a gray box and never a stock photo of someone else's place.

## After the choice

**They chose what the page does and how it feels, not its layout.** Eight clients out of eight liked such an offer better than four looks of one page. Yet the pages built from it lost 12 of 16 blind judgments to pages without a way. Their builders had grown the preview: a sentence with blanks, a colored box with the answer under it, the same scheme for very different trades. The pages that won had made the thing itself the control.

So before you take a file, design the first screen, with [direction.md](direction.md#4-build-the-first-screen) and [compositions.md](compositions.md) open:

1. **Let the thing do the asking.** Which part of the subject can carry the choice? A worn shoe with a price at the heel, the sole and the seam. A shelf where every jar is a size. The week as seven hooks, with a coat on the days that are taken. The blanks and boxes of the preview are only for a subject that has no such part.
2. **It serves two people.** One followed a link and has never heard of this: they read what it is and see it finished before they are asked anything. The other has a case: they see the usual answer whole (what, how much, when, until when) without touching anything. If the client needs something from people (helpers, bookings before a date), that is on this screen too, even when the chosen way tells another story.
3. **What can be chosen lies open,** each with its price or result. Menus are for dates and for lists of more than about seven. What changes most ("with fitting?", "or a used one?") never hides as a line in a menu.
4. **The button names what is still open** ("Next: choose the handle") and sends only when nothing is. What was preset and never touched follows [the rule for messages](product-ui.md#forms). What stands beside it: [section 6](direction.md#6-the-rest-of-the-page).
5. **The page stays whole for the curious.** The other stages, the other season, who does the work: an answer for today must not make them disappear. What is over stays, marked as over.

Then:

- **`design-craft styles take <number> choice.json`** prints the look as CSS: colors and letters. That is all most builders kept, so start there when the first screen is your own from top to bottom. With **`--to <folder>`** it writes the whole preview as files. Take that when the way brings a working part you would otherwise build again: a turning 3D object, a story that follows the scroll, a price that adds up, a board that knows today. [ways.md](ways.md) says what each one holds.
- **Keep what they chose recognizable:** its question, its colors and letters, and the thing they could try. Someone who picked the yellow poster and the mill they could open must find both. Change them only for a reason you can say in one sentence.
- **A mix is an answer too,** and the most frequent one. "How 1 works, in the colors of 3": put both into one entry. "1, with the drawing of 2 further down": 1 gives the first screen, and the drawing gets a section of its own in the colors of 1, standing still or with one simple control. Only one of them leads.
- **"None of them":** ask what is wrong with the closest one, then show three new ones. Not a third round: build the best guess and adjust it on the page.
- For a site that will grow, write look and way into `DESIGN.md` ([what goes in](direction.md#10-record-what-was-decided)). Then nobody has to ask again. Delete the temporary folder. If you took the files, keep `choice.json` with its drawings and model in the project: steps, options and the prices a page calculates with are changed there.
