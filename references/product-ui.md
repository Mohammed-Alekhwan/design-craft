# Product UI: work tools, forms, states, onboarding

For apps, dashboards, admin and settings.

## Five answers before the layout

Work tools made with earlier versions of these guides lost most of their blind tests, 8 of 14, and nearly always the same way: the first screen showed everything the tool can do, where the winner said what to do now. They won when the tool could really be put to work. So write these answers down first, in this order, and hold the finished screens against them.

1. **What does someone do in the first three seconds?** One thing is the largest on the screen: the next job, already open, with for whom, what, what to be careful about, and one button. Trouble has its own quieter place, one line per case with its reason. The rest is a number that opens. If a newcomer has to choose before they can act, take something away.
2. **What shows the state of the work?** The place itself, such as racks, kennels, doors or tables, where the look *is* the status: lit while something is open, dark when done, one color for trouble. "Just started", "half done" and "all done" must be three different pictures even at a third of their size. A lovely drawing that does not change with the work is decoration, and here it costs room.
3. **Where does each trouble the client named stop?** For every complaint in the request: the step that makes it impossible, how someone reports it early, in the middle and late (a part is missing *after* the customer said yes, without asking for that yes again), and who sees it next.
4. **How many presses does a whole day take?** Count the frequent task, times a day. Take away every press that asks what the tool knows, and every "Are you sure?" that undo can replace.
5. **Can they start on Monday?** Their own people, items and prices entered on the screen itself, an empty start, a saved copy, everything the old paper or whiteboard could do, undo that stays, and all of it still there after a reload, also what is chosen but not sent yet. The trial opens on today's weekday and hour, and the client's hardest day (the last Saturday before the holidays) is one press away. Two judges put a page first mainly for this.

**The last walk,** with the finished page, as three people: someone on their first day with full hands, the one in charge who comes in at the end and has a minute, and someone interrupted in the middle by a phone or a colleague. Then the three most frequent tasks by mouse and by keyboard.

## Start from the work

Who looks at this screen, what does each of them need to know, and which order must the work follow? The layout answers those three.

| Work | Layout | Opens on |
|---|---|---|
| **Queue:** clear items one by one | list with the open item beside it | what needs someone now, first item open |
| **Table:** find, compare, change many | full-width table | the view used last |
| **Board:** move items through stages | columns, for about 50 items at most, then a grouped table; every drag also works from a menu (WCAG 2.5.7) | the stage that is stuck |
| **Record:** understand one thing | page with its own address | state and next step; history last |
| **Monitor:** notice trouble | one figure against its target, then exceptions | what is wrong, or "nothing is" |
| **Shared screen:** several people work from one display (kitchen, warehouse, clinic) | one row per job, one fixed column per station, what is left to do above each, counting jobs that do not fit on the screen | the most urgent job on top |
| **Editor:** make one thing | the work fills the screen | where they stopped |
| **Settings:** change rarely | one searchable column | current values, readable at once |

- **Order a queue by urgency across all stages:** late, due today, later. Grouping by stage scatters the late items.
- **Whoever moves dates sees the whole week and the place at once.** One day at a time hides the free slot they need while the phone is at their ear.
- **Every question people open the screen for is answered in the first view** on desktop. A tab that shows only a count hides the answer; give the second list a narrow column.
- **Every name in a summary opens its story:** why, since when, who did what. Never keep that behind a button that sounds like signing off, such as "I looked".
- **Never break the order to fill gaps.** Cards of different heights packed like bricks put an 11-minute order above a 2-minute one, and a kitchen screen lost a blind test over it, twice. Rows keep the order.
- **What is done goes dark or leaves.** Struck-out text still has to be read.
- **Put the next step on the row,** named for what it does, even while the item is open beside it.
- **Everything agrees after a change:** row, panel, counts, totals, printed page. Partial actions (3 of 10 returned) are where this fails.
- The heading answers the question: "2 rooms short for Monday", not "Dashboard".

**When people cannot learn the tool first** (volunteers, new staff, a counter with a queue):

- **Answers are pictures** where words can be missed: a full, a half and an empty bowl.
- **The answer is an instruction,** full width, in words and color: "Let them in", "Already used today". Add the sentence to say to the person in front of them, and likely matches for an entry that does not exist.
- **Ask at the moment the known mistake happens.** If something is often forgotten, the button that closes the job asks for it. This decided a blind test.
- **Nothing unfinished disappears.** If someone starts the next entry before sending the last one, keep it and say so in large words next to the keys. With only a small line, the keys look broken.
- **Follow the job to its real end,** such as "handed over", and let someone mark it. A full list says "+2 more"; it never drops the oldest, and never hides something somebody must act on. Try it with a third more items than the example day has.
- **A place comes with the way to it.** "B 20" helps those who know the cellar; a newcomer needs "left of the stairs, second rail".
- "Not connected" is for a connection that was lost, not for a second screen nobody has opened yet.

## How it looks

**Design the most used screen first, and best.** Count how often each screen opens in a day. A home care app lost a blind test twice with a lovely front door on its first screen, and behind it, where carers spend the visit, white boxes in white boxes on gray.

- **One world, on every screen.** Name in one line what this workplace looks like (the tiles and doors of Porto, the flags of a harbor) and take the ground, one strong color and the header from it. It returns on each screen, smaller where the work needs the room.
- **Each item has its own face,** drawn from its data: every visit its street door with color and number, every boat its flag. People find a thing by its look before they read its name, and the small version comes along to the next screen.
- **Facts stand in the picture, with words:** the code on the key box, the lit bell on a panel labeled by floor. Give screen readers the same as text, and do not print it a second time below.
- **Lines, not boxes.** Full-width rows with a line between them. A box is for something that can be picked up or moved.
- **Three strengths of button:** the next step filled with the strong color, a warning in its own color, the rest quiet. If all of them are white with an outline, nobody sees the next step.
- **Show that you know the job.** "Pads running out" and "Food running out" among the worries, signal flags that spell SENT when a harbor radio's times have gone out. Three such details, never in the way.
- **Mark what matters inside the text,** as with a highlighter: "She ate **only half**". A note from yesterday stands on the task it is about.
- **The whole frequent task and its way out fit on one screen** without scrolling. Count the taps for a whole day. On a laptop take 1280×720: a list of problems must not push the choices for the open one out of view.

## Think ahead for them

- **Every change names who else it hits.** Moving or canceling one thing can block, delay or free another. Say so before the change, in the confirmation and in the list of things to solve, with the fix beside it. A boatyard planner said "nothing in front" about the boat that stayed, dropped the one now stuck behind it from the list, and came last in a blind test. Test it by looking at the others, not at the thing you moved. Also bring back something that was canceled, refused or already finished: it must not start again as new.
- **Trouble that lasts several days is solved in one place,** with everyone it touches and the count still open. A stop, such as wind or a power cut, keeps the waiting jobs in view for the person outside too.
- **Never ask what the tool can know.** If the clock says 15 minutes late, the next person is told, and the screen says so: "He knows, and expects you about 10:35", with a way to change it.
- **Writing pays at once.** Show live what the other person will read ("Rui reads: ..."), growing with every tap. Both judges named this as the best reason to keep using it.
- **A serious answer changes what follows.** After "Stay until someone comes", leaving asks first, the next appointment hears about it, and the main button is no longer "Done". After a call, ask what was agreed.
- **A suggested fix cures the cause.** Put first the one that solves two problems, and offer the lasting change ("let these two shows take turns from now on") beside the one for this week. Show why it fits: the person's own words, their free days, their number.
- **Say what happens if they stop here:** "If you send now, 5 hours will be silent". When everything is right, say so with the checks that prove it: nothing open, no clashes, everyone rested.
- **"One button" means one press.** Then a few seconds to stop it, not a dialog and a second button. Label a trial once, quietly; a finish that ends in "now copy these yourself" takes the relief away.
- **A failed try goes along with the job.** After "she spat the pill out", the job says so the next time it is opened, by whom and when, and what not to do: "Do not give a second one". A blind test found a double dose waiting in two of three pages that brought it back as a plain "Next".
- **People who must agree are asked first.** The place waits, marked "Asked Hamish", with the message ready and two buttons for the reply: "said yes", "said no". One judge ranked a page first for this.
- **Words for a customer in another language** also stand there in the language of the person who sends them.
- **When the record is wrong, ask where the thing really is.** "It is somewhere else" → pick the place, and the open steps follow from there. Walking a status back one step at a time, or offering only "change box", left the record wrong in two of four tools in a blind test.
- **A doubt is kept as a doubt.** An unreadable label is stored as "301?" with the person who can clear it, and comes back as a question with answer buttons: "Ask Ramón about 1400". Never fill the gap with a likely name, and list every candidate, not only the first three.
- **A tap that saves at once** ignores a second tap in the same half second. With wet gloves that makes two records.
- **What cannot be chosen looks it and says why,** right on it: "Tray 6, full".
- **Several things at once** can be ticked together and go out as one message. The words to read out on the phone name all of them.
- **The situation changes the main action.** Without signal, "Call" is not the big button. The way that works there is. Say what still works without it, and what is sent later.
- **A follow-up question opens where the eye is,** never under a fixed bar at the bottom. There it looks as if nothing happened. The same goes for the answer to a tap: scroll the control to the middle of a phone and look whether its result is still visible above the fixed button.

## Density

- **Mouse:** text 14 to 15 px, controls 32 to 36, rows 40, or 56 with a second line (680 px holds 17 or 12). **Touch** (`pointer: coarse`): 16, 44, and 60 or more. On work screens this replaces the general 16 px body size.
- **A shared screen is read from farther away** (counter, kitchen, workshop, wall). For a tablet at arm's length or more: what people look for 20 px or larger, nothing under 18, buttons 64 or more. A blind test was lost with a lovely picture of all 40 bikes and 14 to 17 px labels, against three plain columns that a new mechanic understood at once. A line of trouble reads "Order brake cable. Van der Linden said yes yesterday". A half-finished job waits behind one button, "Go on: Bos". If everything does not fit at that size, show **what somebody must do now** in full, and the rest as one number per group that opens.
- **Budget the columns.** The main text gets what navigation, panel and fixed columns leave: 240, 420 and 560 px leave it 220 at 1440 and 60 at 1280. Guarantee it 200 px, fold minor columns into it with a container query, and look at 1280 and 1100 with the panel open.
- `table-layout: fixed` with a `<colgroup>` stops columns shifting at every filter. End-align numbers with `tabular-nums` and equal decimals ([not every font has them](visual-system.md)).
- Alarm color on more than one row in five is no alarm. Make it a view.
- **Phones:** a row button doubles the row height, so keep it only if people act without opening. To compare, scroll the table sideways with its first column fixed. Without a header row the unit moves into the cell: "1.5 h". Never give a single heading cell `display: none`: a screen reader then names every value after the next column.

## Filters, selection, undo

- Filters apply at once and live in the address. A saved view names filters, sort and columns together.
- Search covers every view and says so: "None here, 3 in Closed".
- Filtering never drops picks silently: "5 picked, 3 not in this list".
- The bulk bar replaces the toolbar in place, so rows stay still. Include status changes, and count on the button: "Archive 5". Keep failed items selected and say why.
- **Undo beats confirmation,** except for what cannot be taken back. The message says what it takes back ("Price for 18 sent") and never lies on a button, a count or an answer: on a screen shared by several people, undo has a fixed place in the header and stays there. The message can be dozens of Tab presses away, so give it Ctrl+Z, which keeps working after the message has gone.
- **Money:** show how much can still be returned and where it goes, with the amount on the button. Confirm once, send a request key so a repeat cannot pay twice, and if no answer comes say "not confirmed yet", never "failed".

## Panel, page or dialog

- **Panel** for one item after another. Opening it must not move the list or hide the columns people choose by. If the window cannot hold both, open a page.
- **Page** for long tasks and links. **In place** for one value. **Dialog** for one short decision.
- **Show messages inside an open dialog.** Everything outside a modal is inert: an undo button there cannot be pressed, and a live region is not announced.
- **Focus returns only to an element that still exists.** If the action removed or redrew the opener, focus the next row yourself.

## Keyboard

- Shortcuts work from first load, before anything has focus: `/` search, arrows move, Enter opens, Escape goes back. With a panel open, arrows change its content and Enter moves into it.
- Give the two or three most common acts single keys that act on the open item, with undo and an off switch (WCAG 2.1.4). Never for sending, paying or deleting.
- **A long header or sidebar gets a skip link** to `<main tabindex="-1">`.
- **A grid, map or toolbar is one Tab stop.** Arrows move inside it (`tabindex="0"` on the current item, `-1` on the rest). Sixty tiles as sixty stops put everything after them 60 Tabs away.
- A closed native select on Windows fires `change` at every arrow press. Fine for a filter; for a status, use a menu.
- On an Arabic keyboard `e.key` is ئ for Z and ظ for `/`. When it is not Latin, compare `e.code` (`KeyZ`, `Slash`). Not `e.code` alone, which moves letters on French and German keyboards. Ignore shortcuts while someone types in a field.

## Forms

- Check what was typed when the person leaves the field; an empty required field waits for submit. Clear a message as soon as the value is right. In a short form mark the minority, usually "(optional)"; in a long one or a checkout mark both kinds.
- Make the gap between fields the message line (`min-block-size: 1.25rem`), so nothing moves. Link it with `aria-describedby`.
- A failed submit focuses the first problem. Past one screen, list the problems on top as links. **Then the next press on the button must count.** If a message disappears as the field is left, the button moves from under the finger and the press is lost. Test it: submit empty, fill in, press once.
- **Long forms:** titled sections on one page, drafts saved, so a reload loses nothing. Steps only when later questions depend on earlier answers.
- **People enter the number they know, in their own unit,** and the page converts it where they type: "5 stacked is 7 loose". If two units are easily confused, theirs comes first, and both go into the order.
- **An answer that rules the order out changes the order,** beside the field where it was typed and on every choice it rules out, not only at the bottom: the send button becomes "Take the smaller one instead". A warning beside a button that still sends gets sent. A measurement someone skips gets one line back with the limit: "Measure it before we ring. This one needs 90 cm." After "the gate is too narrow", the summary no longer shows a delivery as if nothing happened; it says what happens instead.
- **Dates:** public holidays and closed days look different and say what happens then. Preselect a day only when nearly everyone wants it.
- **Booking and ordering:** taps first, typing last. One question per screen, or, for a short choice (date, people, total, button), everything on one phone screen; earlier answers stay visible and changeable. A choice that rules out an earlier one changes it and says why; where all options stay in view, as on a price slip, the impossible one is switched off with its reason beside it. Above the button stands the request in words: "2-hour manual lesson, Saturday, with Janet, £74". End on something to keep: a card with date, place and price, "Add to calendar", "Send to family".
- **Older or worried visitors:** 18 px text, a visible "Larger text" button, one plain line on what each choice means, and what happens next before it happens.
- Fields about the person carry `autocomplete` tokens (WCAG 1.3.5), codes get `one-time-code`, and paste is never blocked (3.3.8).
- **Amounts:** in an English browser `type="number"` drops ٣٥ without an error. Use `type="text" inputmode="decimal"` and convert the digits.
- **The finished message says what the visitor chose.** A preset nobody touched is asked first, or stands in it as "not chosen yet". What the page tells people to ask ("ask me about the joining fee") stands in it already, and it fits whoever sends it: a grandfather too, not only a mother. What is not settled stands in it as well: "I know it isn't booked till you have rung me back."
- **An extra nobody can price yet stands at the field where it arises:** "Further out costs a bit more, we'll tell you how much" under the place, not only in a paragraph further up. Otherwise people pass on the bare price.
- **No server yet:** give the visitor a way that works today, such as a prepared email or saving on this device. **A button that opens another app says so before the press:** "Email my request", not "Book now". Many computers have no email app set up, so also leave the finished message on the page with a "Copy" button. **If the visitor has to ring,** write out what to say: "Hello, I'd like the bus on Thursday to the clinic. I use a wheelchair." Do not ask for a name or number that goes nowhere. Every way out of the form checks it first, the call button too. What someone has picked goes along with every button on the page that sends, also the ones further up. **A missing number or address** goes in one named setting at the top of the file, and first in your report: the page must not go live without it.

## Something the owner changes

Open or shut, places left, today's dish. The owner does it standing outside, in the dark, with one hand, so plan their side as carefully as the visitor's.

- **An answer for today names today,** says what to do now ("Don't set off until this page says yes. We decide by 7"), and shows the last change small on the same screen. "No, that is how it was on 22 December" makes someone with frost on the car doubt it; "Shut today, Saturday 2 January" does not. A count carries its own date instead: "6 places left, as of 22 December".
- **It runs out by itself, to the answer that does the least harm.** A Yes holds for its day and ends when the thing ends. No signal, an error or no news never shows Yes.
- **The owner has a screen of their own,** reached by a small link at the foot of the page: a few large buttons in their words, and one question about the danger before the risky answer.
- **One HTML file cannot change itself for everyone.** Say so on that screen and in your report, with the quickest way to connect it, step by step. Until then the buttons do something useful: they write the finished message to whoever looks after the page.

## Waiting, empty, not allowed

- Under 300 ms show nothing, then mark the pressed control busy. After 1 s keep old results visible, or show a skeleton. After 10 s explain and let people leave.
- New items never push rows under the pointer. Offer "Show 4 new".
- **A row that leaves or re-sorts after a change puts another one under the pointer,** and the next click lands on the wrong item. Keep the row where it is until the pointer leaves the list or the view changes.
- Besides first use, no results and failed, design "all done" (what is next) and "not allowed" (who can grant it).
- Hide what a role never uses. Lock, with the reason, what the person could get. Show read-only values as text, not disabled fields.

## Dashboards

- **Are we all right?** The figure, its target and the gap in words. No gauge.
- **Is it improving?** A line, target dashed, last point labeled.
- **Which is largest?** Sorted horizontal bars from zero.
- **What is it made of?** One stacked bar, four parts at most.
- **Is anyone far off?** Dots or a histogram; an average hides them.
- **Exact values, or fewer than five?** A table or a sentence.

The chart title is the finding: "Short on 7 of 14 nights". Compare like with like: today until 14:00 with yesterday until 14:00. Color means good or bad, not up or down. Show when the data was read; a frozen dashboard looks like a quiet day. Draw at the real width: a 760 px `viewBox` on a phone turns 12 px labels into 6.

## Notifications, surroundings, onboarding

- Tell people beside the thing itself. A banner only while something blocks work, push only when waiting costs something. Badges count things to do. A message that disappears is never the only copy of an error.
- **Used outdoors or in the dark:** in sun, dark text on white with heavier weights; in a dark yard or room, dark theme by default. Offer the switch on the screen itself, and make targets 56 px or more for gloves.
- Lead new people to a first real result in the real product, and let them skip.

## Code that is often wrong

**Sticky header.** A wrapper with only `overflow-x: auto` scrolls in both directions, so the header no longer sticks to the page. Give it a height, or use `overflow: auto clip` (works in Edge 159; Firefox has not shipped it). `overflow-x: clip` keeps the header too, but cuts off what does not fit.

```css
.rows { overflow: auto; max-block-size: 75dvh; scroll-padding-block-start: 2.5rem; } /* or focus hides under the header */
.rows table { inline-size: 100%; table-layout: fixed; border-collapse: separate; border-spacing: 0; } /* collapsed borders scroll away */
.rows th { position: sticky; inset-block-start: 0; z-index: 1; background: var(--surface); border-block-end: 1px solid var(--edge); }
```

**Shift selection,** by mouse and Shift+Space. `change` does not know about Shift, so listen for `click`.

```js
let last;
table.addEventListener('click', e => {
  const box = e.target.closest('input[data-row]'); if (!box) return;
  const all = [...table.querySelectorAll('input[data-row]')];
  const from = all.findIndex(b => b.dataset.row === last), to = all.indexOf(box);
  if (e.shiftKey && from >= 0) for (const b of all.slice(Math.min(from, to), Math.max(from, to) + 1)) b.checked = box.checked;
  last = box.dataset.row; updateBulkBar();
});
```

**Undo** that is announced, works above a dialog, and stays when that dialog closes.

```html
<div id="undo" popover="manual"><span></span> <button type="button">Undo</button></div>
<div id="say" role="status" class="visually-hidden"></div>
```

```js
const bar = document.querySelector('#undo'), say = document.querySelector('#say');
let revert, timer;
const hide = () => bar.matches(':popover-open') && bar.hidePopover();
const show = () => { hide(); ([...document.querySelectorAll('dialog:modal')].at(-1) ?? document.body).append(bar, say); bar.showPopover(); };
document.addEventListener('close', () => bar.matches(':popover-open') && show(), true);  // or it vanishes with the dialog
function offerUndo(text, putBack) {
  revert = putBack; bar.firstElementChild.textContent = text; show();
  say.textContent = '';  // the same words twice are not announced
  setTimeout(() => { say.textContent = `${text}. Ctrl Z undoes it.`; }, 100);
  clearTimeout(timer); timer = setTimeout(hide, 10000);
}
function undo() { hide(); revert?.(); revert = null; }
bar.querySelector('button').addEventListener('click', undo);
document.addEventListener('keydown', e => {
  const z = e.key?.toLowerCase() === 'z' || (e.code === 'KeyZ' && !/^[a-z]$/i.test(e.key));  // Chromium's autofill sends keydown without a key
  if (z && (e.ctrlKey || e.metaKey) && !e.shiftKey && revert && !e.target.matches('textarea, input:not([type=checkbox], [type=radio]), [contenteditable]')) { e.preventDefault(); undo(); }
});
```

## Side panel without a library

For carts, filters and menus.

```html
<dialog class="drawer" id="cart" aria-labelledby="cart-title">
  <div>
    <h2 id="cart-title">Cart</h2>
    <button type="button" data-close>Close</button>
  </div>
</dialog>
```

```css
.drawer {
  --hidden: translateX(calc(100% * var(--dir, 1)));  /* --dir: see rtl-arabic.md */
  position: fixed; z-index: 100; inset-block: 0; inset-inline: auto 0; margin: 0; border: 0; padding: 0;  /* z-index: Firefox and Safari have no `overlay`, so while closing it is back among the page's layers */
  box-sizing: border-box; inline-size: min(26rem, 100%); max-inline-size: none;
  block-size: 100dvh; max-block-size: none; overflow-y: auto; overscroll-behavior: contain;
  transform: var(--hidden);
  transition: transform 300ms var(--ease-drawer, cubic-bezier(0.32, 0.72, 0, 1)), opacity 200ms ease,
    display 300ms allow-discrete, overlay 300ms allow-discrete;
}
.drawer > div { box-sizing: border-box; min-block-size: 100%; padding: 1.25rem; }
.drawer[open] { transform: none; @starting-style { transform: var(--hidden); } }
.drawer:not([open]) { pointer-events: none; }
.drawer::backdrop {
  background: rgb(0 0 0 / 0.45); opacity: 0;
  transition: opacity 300ms ease, display 300ms allow-discrete, overlay 300ms allow-discrete;
}
.drawer[open]::backdrop { opacity: 1; @starting-style { opacity: 0; } }
/* Not scrollbar-gutter: stable, which leaves a bright strip beside the dimmed page. */
html:has(.drawer[open]) { overflow: hidden; padding-right: var(--bar, 0px); }  /* right in Arabic too */
@media (prefers-reduced-motion: reduce) {
  .drawer { --hidden: none; opacity: 0; }
  .drawer[open] { opacity: 1; @starting-style { opacity: 0; } }
}
```

```js
const cart = document.getElementById('cart'), root = document.documentElement;
openButton.addEventListener('click', () => {
  root.style.setProperty('--bar', `${innerWidth - root.clientWidth}px`);  // or the page jumps when the scrollbar goes
  cart.showModal();
});
cart.addEventListener('click', e => { if (e.target === cart || e.target.closest('[data-close]')) cart.close(); });
```

- A tap on the backdrop reaches the dialog itself. The inner element holds the padding and fills the height, or taps on empty parts of the panel close it.

## Picking a library

Keep what is installed; suggest, do not force. For React: Base UI (dialogs, menus, selects, drawers), cmdk (command menu), Sonner (toasts), input-otp, NumberFlow, Recharts, Liveline (live charts, still 0.0.x), dnd kit, Virtuoso (long lists), next-themes. Elsewhere start from `<dialog>` and the popover API. Check that a package is still maintained.
