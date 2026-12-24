# Ways: building a site that does something

For after the choice in [styles.md](styles.md), and for any request such as "show it in 3D", "tell it while people scroll" or "let them put it together and see the price".

**Contents:** [What the files hold](#what-the-files-hold) · [Each way](#what-makes-each-one-good) · [3D](#3d-things) · [GSAP](#gsap) · [Before it goes out](#before-it-goes-out)

## What the files hold

`design-craft styles take <number> choice.json --to <folder>` writes a page that already works. It is the preview as files, not the finished design: read [After the choice](styles.md#after-the-choice) first. `design-craft styles --way <way>` tells what a way needs and costs, and explains its part of `choice.json`.

- **`index.html` is a whole page without a script.** Keep it so, for search engines, listeners and slow phones. Change a sentence right there. The spaces inside a price are no-break ones, so look for one group of its digits. What the way counts, sorts or places (a job, a step, an option, a price it calculates with) is changed in `choice.json`, unless its row below says otherwise. Take the page once before that change and once after it, each into a new folder, and carry over only what differs between the two, `still.webp` too: `git merge-file index.html before/index.html after/index.html` keeps what you changed by hand, and puts `<<<<<<<` where both changed one line. Opening hours stand in `#way-info`, one line a day, and every clock and week table follows them; hours written out in words are changed by hand, also the week that stands in the HTML of `screen` for people without scripts.
- **`style.css`** has three parts: the look, the frame, the way. Colors, letters and corners are variables at the top; use those names, never a color of your own in the middle.
- **`way.js`** has a small helper, `Way`, and the way itself. `Way.order(text)` shows what the visitor chose in the contact part, and every link with `data-order` takes it along into WhatsApp or an e-mail. `Way.money(18.5)` writes a price with as many decimals as `"cents"` in `#way-info` says, so at 0 it is £19; `Way.money(18.5, 2)` always keeps the pence. `Way.read(text)` reads a typed number. `Way.clock().text` says what is open now ("Open until 4 pm"), by the clock of the client's town and from `"hours"`, whose form is in `design-craft styles --help`. `Way.calm` is true when someone wants no motion, `Way.say(text)` tells listeners what changed, `Way.whole([el])` fits a heading after you changed its words. `Way.show(0)` to `Way.show(3)` put the page into its moments: `try index.html "js await Way.show(2)" "shot two"`.
- **The owner's rule needs more than the way knows:** a season, a deadline, a size people type, one choice that forces another. Write that one function yourself, from the day or the choices to the answer, and keep the rest. Test it without a browser against the owner's own examples, then on the page with `--now` on the days when the answer changes. A sentence that is only true in one season needs its counterpart for the others.
- **In a project with a build** take over markup, CSS, what it uses of `Way`, and the one function in `Way.define(...)`. It gets the element and the data, and returns its controls: in React that is one effect with a cleanup.
- **The way is one part of the site, not all of it.** Prices, address, questions and proof still stand in plain text, for those who do not want to play. One way leads per page ([a mix](styles.md#after-the-choice)).

## What makes each one good

| Way | Get this right |
|---|---|
| `page` | The headings alone tell the whole story, as questions or answers. The first part after the first screen answers the question asked most. One of the parts has something to see. |
| `answer` | [Let the thing do the asking](styles.md#after-the-choice) before you keep the sentence with blanks. It opens with a common case already worked out, and gives a range where the owner cannot hold a single number. Test the smallest, the largest and an impossible case with the owner's own examples. Its message lists untouched presets like choices, as in `build`: mark them, or ask first ([the rule](product-ui.md#forms)). |
| `cases` | Real jobs, with what made each dearer or cheaper. Ask the client for the most ordinary one, not only the finest. |
| `guide` | Ask what people know about themselves ("How many are you?"), not about the goods ("Which grade?"). Every answer must change the result. The tool names the paths on which nothing fits: close them, or read what those pages say. A name comes or goes with its entry in the list (`.all li`), where `data-for` says whom it suits. |
| `index` | Names in the words customers use. The one line under a name says what sets it apart. A picture for every item, all made alike, or for none. Sold or new: take its `<li>` out of `index.html`, or copy one to its place in the alphabet and change its words, `id` and `data-sort` (its kind, for the filter); letters and counts follow, a number in the headline does not. |
| `today` | One person changes the list at the top of `index.html`, or the `"file"`, and you show them how; the comment above it explains a line. Hours behind its date win over `"hours"`. A part may have the day's own dish or hours: `Midday: crab soup`, `Midday 10:00-15:00`. Tomorrow's list can stand there tonight. A day line that cannot be read, or a day with two lists, is told only when the file is opened on a computer, or with `?check` behind the address. The parts of the day are in `#way-info`. Say what the page tells when they forget. Check a normal hour, the last minutes, a closed day and a holiday with `--now` and `--zone`. |
| `screen` | One fact is huge: the one that decides. Everything else can be touched and does something: map, call, calendar. If a sixth fact will not fit, it was not the right way. It has no footer: a legal line or a privacy link goes into one after `</main>`. |
| `story` | The first screen shows the end and says what this is; the first step comes after it. One change per step, and it can be seen without reading. The text says what the picture cannot. Real times and figures. Look at every step where a reader would stop, not only while it moves: each shows one whole state, never two at once, and on a phone no empty half screen between them. Scroll backwards too. `sheet` catches it in mid-change: take that with `--reduced`, single steps with `wait 2500` before `shot`. |
| `route` | Distances on the page follow the real ones. Every stop has a reason to stop. Change a clock time at its stop in `index.html`, written `13:50`, `1:50 pm` or `1:50 م`; milestones and the sum follow, and are left out after one that cannot be read. The minutes between two stops stand twice: in the words, and in `data-far`, which sets the length of the road. |
| `object` | [Below](#3d-things). A note says why a part matters to the buyer, not what it is called. |
| `build` | The rules matter more than the picture: what does not fit together cannot be chosen, and says why. Check ten combinations against the owner's price list by hand. On a phone its pinned drawing and price bar take almost half the screen: shrink the drawing to a strip, down to [a quarter for both](direction.md#6-the-rest-of-the-page). |
| `set` | It opens with the set the owner would put together, and that one is in stock. Cut every picture close to the thing and give its real height: the shelf convinces because the sizes are true. Take photos with one plain ground for all, and give its color as `"ground"`; a dark green jug on a dark green look needs another ground too. A photo often shows more than the price buys (three cups of six, a bowl with dates in it): `note` says so. Somebody has to look after it: a piece that sells out gets `"gone": true`, and the page is taken again. |
| `inside` | Every stop takes away one worry, in the order people walk. Nothing may be shown that is not there. A stop is an `<li>` in `.stops` and its entry in `#way-info`; the numbers follow. |

## 3D things

- **Show the thing itself or nothing.** `three:parts-model` builds it from simple shapes, `three:paper-stage` makes a small theatre out of a drawing, and the [kit](kit.md) has a bottle, can, jar and vase (`three:product-turn`), a thrown bowl (`three:thrown-piece`) and a route over hills. Food, plants, cloth and faces need photographs.
- **Building a model** takes five or six rounds of looking: rules in [three.md](../kit/references/three.md#a-thing-made-of-parts). Ask the client to compare it with the real thing once.
- **It loads last.** Headline, price and button stand first; about 200 KB follow when the thing comes near the screen. Until then, and without a graphics card, `still.webp` or the drawing stands there. `try` and `walk` always show the 3D; `?three=fallback` in the address shows what those visitors get. After a change to the model take the page again, as above.
- **A finger that moves up or down always scrolls the page.** Only sideways turns the thing. Every drag has a button or a slider too.
- **The 3D picture is drawn only while something changes.** If you add a movement of your own, stop it when it is out of sight.
- **Do not promise speed you did not measure.** Ask someone to open the page on an ordinary phone.

## GSAP

`story` and `route` use GSAP to tie a movement to the reading. `Way.gsap('MotionPathPlugin')` fetches version 3.15.0 and the plugins you name from cdn.jsdelivr.net, never for people who want no motion. Call it in `Way.near(el, ...)`, as both do: then it comes only when the part does. It is not part of this skill, but free with all its plugins, also for paid work, under [its own licence](https://gsap.com/community/standard-license/).

- **To serve it yourself,** put the files into a folder of the site and set `<html data-gsap="gsap/">`; in a project with a build, `npm install gsap`. Say in the client's privacy text what is loaded from elsewhere.
- **The page must work without it.** Test that once with `data-gsap="nowhere/"`.
- **One timeline, driven by the reading position.** Add your own movement to it at the step where it belongs. No smooth-scroll plugin, no section that holds the page still while people scroll, no second library beside it.
- **Good uses:** a shape becomes another (`MorphSVGPlugin`), a line is drawn, a thing travels along a path (`MotionPathPlugin`), pieces change places (`Flip`). Not for: headlines that fly in letter by letter, sections that fade up, a pointer with a tail.

## Before it goes out

Besides [the checks for every page](../SKILL.md#before-saying-it-is-done):

- [ ] Used from start to finish on a phone with `try`, then with the keyboard alone, and `--reduced`
- [ ] The first screen says the main thing and offers the action before anything moves or loads
- [ ] All its edges: first and last step, the empty and the impossible answer, closed days, the longest name
- [ ] The request that arrives at the client holds everything the visitor chose, in words the client understands
