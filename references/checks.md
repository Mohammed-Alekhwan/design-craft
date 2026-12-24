# Checks

`design-craft` stands for the command in [SKILL.md](../SKILL.md#the-tool). `detect` reads a page and reports known faults by 63 rules. `check` opens it and looks for plain faults, in a second or two. `try` and `walk` use the page. A clean result from any of them does not mean the design is good.

## Give detect an address, not a file

```bash
design-craft detect "file:///C:/full/path/page.html"                      # no server needed
design-craft detect --viewport 390x844 "http://localhost:5173/pricing?plan=team"
```

With an address, `detect` opens the page in a hidden browser and measures what is there. With a plain path or a folder it only reads the code, guesses the layout and misses overflowing text. Known false findings from a plain path, all gone at the address:

- `cramped-padding` on bars centered with flex or grid, full-width tables, and rows with a line above
- `buried-raster` on pictures stacked for a swap, where one waits at opacity 0
- `low-contrast`, such as 1.2:1, on colors written with `light-dark()`

The automatic checks read files too, so confirm these at the address before you change anything. One false finding stays even there: `gradient-text` fires on any gradient clipped to text, also a headline split into two flat colors. If that is the design, record it. `overused-font` also names Instrument Sans, which three looks of this skill use: if the client chose such a look, or the face has a reason in the subject, it stays.

For sideways scroll on phones and content hidden until scrolled to, use `walk`. `detect` missed both.

`file:///` is enough for most plain pages. Pages that fetch data, load scripts with `type="module"` or use paths starting with `/` need a server. Use the project's own, or run this in the folder, in the background, and stop it by its process id afterwards:

```bash
node -e "const f=require('fs');require('http').createServer((q,s)=>{let p='.'+decodeURI(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';f.readFile(p,(e,d)=>{s.writeHead(e?404:200,{'content-type':{html:'text/html',css:'text/css',js:'text/javascript',mjs:'text/javascript',svg:'image/svg+xml'}[p.split('.').pop()]||''});s.end(d)})}).listen(4173,'127.0.0.1')"
```

**`check` needs neither a server nor `file:///`:** `design-craft check page.html about.html`. It hands the page its own files, so `type="module"` and paths starting with `/` work. It opens the page at phone width and names plain faults: sideways scroll, a line cut off at the edge of the screen, pale text on a plain ground (measured on a wide screen too), content that never appears, clicks without a keyboard way, words a screen reader runs together or labels it leaves out, scripts and files that fail. It says nothing about taste and skips templates and parts of pages. Pages that a framework builds need its server: give the address.

Other uses: `detect --changed` for files changed in git, `--json` for scripts, `--list-rules` for every rule. Exit code 0 means clean, 2 means findings, 1 means it could not read the page.

## Using the page: try, walk, shot

`try` and `walk` need Node 22 and Edge, Chrome or Chromium.

```bash
design-craft try page.html --at 390x844 --out shots "click Add to basket" "see 1 item" "shot basket"
design-craft try page.html "js window.fetch=async()=>new Response('',{status:500}); 1" "type #email = a@b.co" "click Send" "shot failed"
design-craft walk page.html
design-craft walk app.html "click Start visit" "click Something is wrong"
```

- **Put every step in quotes.** PowerShell drops double quotes inside a step, so write single ones there: `"js document.title + 'x'"`. Pictures land in the current folder unless you give `--out`.
- **`click` ends with `(nothing on the page changed)`** when the button is dead, or when the page ignored a press that came too soon after the last one. Both are worth a look.
- **An app has more than one screen, and `walk` sees one at a time.** Give it the steps to each main screen, form and dialog. It does them at every size, then checks the screen it has reached. A clean first screen says nothing about the others.
- **A whole page at a readable size:** `"sheet page"` puts all its screens side by side in one picture. Take one at 390 and one at 1440 before you call a page finished.
- **Rough treatment:** `"text 2"` enlarges the text as a phone setting does and lists what no longer fits; repeat it after each step that brings new content, `"stress long"` lengthens words of four letters or more, `"print paper"` saves the PDF. Take a picture after each. After `stress`, name controls by selector, because their text has changed.
- **Nothing outside the page opens or is saved.** Email, phone and app links, other websites and forms sent to them only print `would open: ...`, and below it `it says: ...` with a prepared message in plain letters. Read that line: it is what the visitor would send. If you may not press such a button, read its address instead: `js decodeURIComponent(document.querySelector('a[href^="sms:"]').href)`. Downloads are only named. In your own browser scripts, block all of these yourself, or a window appears in front of the user.
- `walk` also enlarges the text to 200% on phones and shortens the window (390×660, 1440×640) to see whether the main button stays in view. At 200% it reports text that is newly cut off, runs out of its box, lies over other text or covers more of a picture, and bars that take more than a fifth of the screen. Letters already larger than 48 px keep their size, since phones enlarge them least.
- **Inside another app (Instagram, a mail app) Android enlarges every letter,** big headlines too, so `walk` tries that at 130% as well. Look at it with `"text 1.3 app"`. The cure for a word as wide as the screen is in [responsive.md](responsive.md#structure).
- **"no section lies over the next one", "nothing slides over other text on a short screen":** a section with a fixed `height` or `max-height` of one screen holds more than that, so its last words or its button stand on the next heading. Phones show about 660 px between their bars, small laptops 640. Write `min-height`.
- **"a finger can scroll past everything"** names an area that fills a phone's screen and has `touch-action: none`, or a script that stops the swipe. Nobody gets past it.
- **"a pinned screen still fills the window once the browser's bar is gone"** names a pinned part of `100svh`. On a phone it ends above the lower edge as soon as the bar has slid away. The cure is in [responsive.md](responsive.md#it-feels-wrong-on-my-phone).
- **Other browsers:** when Firefox is installed, `walk` opens the page there too and says what comes out different, with a picture. It cannot open Safari, so it looks for four things that Safari is known to show differently ([responsive.md](responsive.md)). Say that Safari itself was not tried.
- **"Stays invisible, even after scrolling to it" is a fault:** often the last line of a page, which a fade-in never reaches. "Invisible until someone scrolls to it" is a choice. One or two planned moments are fine. When most sections are on that list, take the fades out.
- **"is switched off ... while the visitor is elsewhere"** names words that a scroll scene hides with `visibility: hidden` or `inert`. Nobody sees a difference, but a screen reader skips them and Tab passes their links by. The cure is in [effects.md](effects.md#a-picture-that-stays-while-the-text-passes).
- **"is read as ..."** names two words that only the layout keeps apart: two `<span>`s stacked as blocks or side by side in a flex row, or a visually hidden `<span>` beside visible text. The screen reader NVDA runs them together, "On Saturday we're shutand the sander's gone". A `div` around a span does not help when it holds only blocks or is a flex or grid box: the browser leaves it out. `b`, `em`, `small`, `li` and a `div` or `p` with the text directly in it stay apart, so use those where they fit. Otherwise give the second span `::before { content: " " }`, or `::before { content: "\a0"; position: absolute }` when it is a flex or grid box itself. Neither moves anything. A table heading is repeated before every cell as one string, whatever its tags are ("SmallFree, column 2"), so there give the first part `::after { content: " " }`, and put price and button in a row of their own.
- **"is read as "blank""** comes from animated text: its pieces are `aria-hidden` and the sentence stands only in an `aria-label`. That works on a heading, link or button. On a `p`, `li`, `label`, `td` or `article` NVDA ignores the label and says "blank". GSAP's SplitText does the same by itself. Put the sentence in once more as visually hidden text.
- **"is read under ... instead of ..."**: a heading cell has `display: none` (often the empty corner on a phone), so NVDA and TalkBack move the other headings up one column. Hide it from sight only, with `clip-path: inset(50%)` and `position: absolute`.
- **"is meant to be read as ..."**: a sign or number in a plain `span` keeps its label to itself, as NVDA reads the "24" or the dash and not the label. Write `<span aria-hidden="true">–</span>` and the words beside it as visually hidden text, or give a picture-like sign `role="img"`.
- **"div labeled ... around ..."**: an `aria-label` on a box without a role. NVDA leaves the label out, TalkBack may say the label and leave out all the text in the box. `role="group"` makes both say both. For a drawn app window use `role="img"`: both say only the label.
- **"is a group name inside a table"**: a heading cell across all columns, such as "Security", counts for every value below it: "Team Usage Working together Security, 10". Write `<th scope="rowgroup" colspan="4">`.
- **Contrast** is measured for text on a plain ground, at every size, since some text only shows on a wide screen. A "Skip to content" link is given the focus first. Text on a photo, a gradient or a drawn layer is not judged: look at a picture of it. Hover colors are not measured either: use `design-craft contrast`.
- `walk` lists a button that waits for the mouse as "stays invisible". It cannot see that a date breaks across two lines, so look at a 320 px picture too.
- `shot` pictures the top of the page, or all of it with `--full`. For a lower part use `try` with `"scroll #prices" "shot prices"`.

## When checks run by themselves

| Moment | What it looks for |
|---|---|
| After an edit to a UI file | The engine reads the file for clear defects: broken images, contrast, gradient text, glow, fonts missing from `DESIGN.md`. After six edits with findings, a file waits for the end of the turn |
| At the end of a turn | The engine's other rules, once, including taste. Files written by commands get their full check here, the eight newest at most |
| Then, at the end of a turn | `check` opens the pages that changed and names what only shows on the screen: sideways scroll, a line cut off at the edge, pale text as measured, content that never appears, clicks without a keyboard way, what a screen reader loses, scripts that fail |

On a Mac or Linux the first two need [one file](#on-a-mac-or-linux-one-file-first). The third works everywhere with Node 22 and Edge, Chrome or Chromium.

**The engine** covers `.html`, `.css`, `.scss`, `.sass`, `.less`, `.jsx`, `.tsx`, `.vue`, `.svelte` and `.astro`, plus `.js` and `.ts` in projects with a `DESIGN.md`, `PRODUCT.md` or `.impeccable` folder. It never shows overflow or advisory rules, such as colors outside `DESIGN.md`: run `detect` at the address for those. Its messages start with `[impeccable@1]`. "Impeccable skill guidance" means this skill, and `/impeccable audit` means [review.md](review.md).

**The opened pages** are whole `.html` files only: those you wrote, those that name a changed `.css` or `.js` file beside them or one folder up, and those that commands wrote, which are cut off from the network. It opens four at most, starts none after 12 seconds, and names each fault once. If no browser starts or the time runs out, it says so once per session and names the pages: nobody has looked at those, so do not call them checked. It cannot open `.jsx`, `.vue`, `.svelte` and the like: run `design-craft check http://localhost:...` on those yourself, and `walk` before you call a page finished.

Both never edit a file and stay silent when there is nothing to report. Files that commands write outside the project and the current folder are not found. Cloned projects, build and report folders are skipped, and so is a folder that twice takes over 3 seconds to search.

## What to do with a finding

1. **Real, in code you touched:** fix the cause.
2. **Real, not yours:** mention it in one line.
3. **Intentional or false:** keep it and record why:
   `design-craft hooks ignore-value <rule> '<value>' --reason '<why>'`. When the finding shows no value, use `'*'` with `--file <path>`.
4. **Unsure:** leave it, and say so.

The check that opens pages follows `ignore-file`, and `low-contrast` with `'*'`. Its other findings have no such record: it names them once per session, so say why you leave one.

Never bend a good design to silence a rule: a project built on Inter keeps Inter. Advisory rules are prompts to look, not faults. `ignore-rule` and `ignore-file` hide future problems too, so ask the user first.

## Turning it off or down

- `design-craft hooks off` stops the checks in this project, `hooks on` brings them back, `hooks status` shows the state (ignore its "wiring" lines). `hooks reset` deletes the exceptions and turns the checks back on, so confirm first.
- For every project, after asking: `"IMPECCABLE_HOOK_DISABLED": "1"` under `env` in the user's Claude Code settings. The reminders to load this skill stop with `"DESIGN_CRAFT_REMINDER": "0"` in the same place. Switching off `design-craft@skills-dir` in the plugin list removes the whole skill.
- Keep `.impeccable/config.json` in git; it holds the team's exceptions. `hooks off` is saved there too, so a commit turns the checks off for everyone. The rest is local, except `live/config.json`, the live editing setup.

"Not saved to Impeccable" is expected, because reporting is switched off.

## On a Mac or Linux: one file first

`detect`, `shot`, live editing and the checks that read the code share one engine. For Windows it is part of this skill. On a Mac or Linux it is one file that has to be fetched once, and only the user can decide that:

1. `design-craft engine` says what would be fetched for this computer, from where, and how large it is: the unchanged official file of impeccable 0.1.51, 24 to 30 MB. It fetches nothing.
2. Tell the user that and ask. Silence or "later" is not a yes.
3. After a yes: `design-craft engine get`. It keeps the file only if its fingerprint is the one written in this skill. If that fails, do not fetch the file in another way. After a no: `design-craft engine no`, and it is not brought up again.

The file lies in `~/.design-craft`, so a new version of this skill finds it again, and deleting that folder removes it. Without it everything else works: the check of the opened pages at the end of a turn, `check`, `try`, `walk`, `styles`, `kit`, the color tools and the reminders. In place of `shot`, use `try <page> --at 390x844,1440x900 "sheet page"`. In place of live editing, show two or three versions with `styles` or as pictures side by side.

In a container `shot` and `detect` may stop with "No usable sandbox", engine or not. `try`, `walk` and `check` work there.
