# Checks

`design-craft` stands for the command in [SKILL.md](../SKILL.md#the-tool). `detect` reads a page and reports known faults by 63 rules. `try` and `walk` use the page. A clean result from any of them does not mean the design is good.

## Give detect an address, not a file

```bash
design-craft detect "file:///C:/full/path/page.html"                      # no server needed
design-craft detect --viewport 390x844 "http://localhost:5173/pricing?plan=team"
```

With an address, `detect` opens the page in a hidden browser and measures what is there. With a plain path or a folder it only reads the code, guesses the layout and misses overflowing text. Known false findings from a plain path, all gone at the address:

- `cramped-padding` on bars centered with flex or grid, full-width tables, and rows with a line above
- `buried-raster` on pictures stacked for a swap, where one waits at opacity 0
- `low-contrast`, such as 1.2:1, on colors written with `light-dark()`

The automatic checks read files too, so confirm these at the address before you change anything. One false finding stays even there: `gradient-text` fires on any gradient clipped to text, also a headline split into two flat colors. If that is the design, record it.

For sideways scroll on phones and content hidden until scrolled to, use `walk`. `detect` missed both.

`file:///` is enough for most plain pages. Pages that fetch data, load scripts with `type="module"` or use paths starting with `/` need a server. Use the project's own, or run this in the folder, in the background, and stop it by its process id afterwards:

```bash
node -e "const f=require('fs');require('http').createServer((q,s)=>{let p='.'+decodeURI(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';f.readFile(p,(e,d)=>{s.writeHead(e?404:200,{'content-type':{html:'text/html',css:'text/css',js:'text/javascript',mjs:'text/javascript',svg:'image/svg+xml'}[p.split('.').pop()]||''});s.end(d)})}).listen(4173,'127.0.0.1')"
```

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
- **Other browsers:** when Firefox is installed, `walk` opens the page there too and says what comes out different, with a picture. It cannot open Safari, so it looks for four things that Safari is known to show differently ([responsive.md](responsive.md)). Say that Safari itself was not tried.
- **"Stays invisible, even after scrolling to it" is a fault:** often the last line of a page, which a fade-in never reaches. "Invisible until someone scrolls to it" is a choice. One or two planned moments are fine. When most sections are on that list, take the fades out.
- **"is switched off ... while the visitor is elsewhere"** names words that a scroll scene hides with `visibility: hidden` or `inert`. Nobody sees a difference, but a screen reader skips them and Tab passes their links by. The cure is in [effects.md](effects.md#pinned-story).
- **"is read as ..."** names two words that only the layout keeps apart: two `<span>`s stacked as blocks or side by side in a flex row, or a visually hidden `<span>` beside visible text. The screen reader NVDA runs them together, "On Saturday we're shutand the sander's gone". A `div` around a span does not help when it holds only blocks or is a flex or grid box: the browser leaves it out. `b`, `em`, `small`, `li` and a `div` or `p` with the text directly in it stay apart, so use those where they fit. Otherwise give the second span `::before { content: " " }`, or `::before { content: "\a0"; position: absolute }` when it is a flex or grid box itself. Neither moves anything. A table heading is repeated before every cell as one string, whatever its tags are ("SmallFree, column 2"), so there give the first part `::after { content: " " }`.
- **"is read as "blank""** comes from animated text: its pieces are `aria-hidden` and the sentence stands only in an `aria-label`. That works on a heading, link or button. On a `p`, `li`, `label`, `td` or `article` NVDA ignores the label and says "blank". GSAP's SplitText does the same by itself. Put the sentence in once more as visually hidden text.
- `walk` lists a button that waits for the mouse as "stays invisible". It cannot see that a date breaks across two lines, so look at a 320 px picture too.
- `shot` pictures the top of the page, or all of it with `--full`. For a lower part use `try` with `"scroll #prices" "shot prices"`.

## When checks run by themselves

| Moment | What it looks for |
|---|---|
| After an edit to a UI file | Clear defects: broken images, contrast, gradient text, glow, fonts missing from `DESIGN.md`. After six edits with findings, a file waits for the end of the turn |
| At the end of a turn | The other rules, once, including taste. Files written by commands get their full check here, the eight newest at most |

They cover `.html`, `.css`, `.scss`, `.sass`, `.less`, `.jsx`, `.tsx`, `.vue`, `.svelte` and `.astro`, plus `.js` and `.ts` in projects with a `DESIGN.md`, `PRODUCT.md` or `.impeccable` folder. Files that commands write outside the project and the current folder are not found. Cloned projects, build and report folders are skipped, and so is a folder that twice takes over 3 seconds to search. They never edit a file and stay silent when there is nothing to report. They never show overflow or advisory rules, such as colors outside `DESIGN.md`: run `detect` at the address for those.

Messages start with `[impeccable@1]`, the engine underneath. "Impeccable skill guidance" means this skill, and `/impeccable audit` means [review.md](review.md).

## What to do with a finding

1. **Real, in code you touched:** fix the cause.
2. **Real, not yours:** mention it in one line.
3. **Intentional or false:** keep it and record why:
   `design-craft hooks ignore-value <rule> '<value>' --reason '<why>'`. When the finding shows no value, use `'*'` with `--file <path>`.
4. **Unsure:** leave it, and say so.

Never bend a good design to silence a rule: a project built on Inter keeps Inter. Advisory rules are prompts to look, not faults. `ignore-rule` and `ignore-file` hide future problems too, so ask the user first.

## Turning it off or down

- `design-craft hooks off` stops the checks in this project, `hooks on` brings them back, `hooks status` shows the state (ignore its "wiring" lines). `hooks reset` deletes the exceptions and turns the checks back on, so confirm first.
- For every project, after asking: `"IMPECCABLE_HOOK_DISABLED": "1"` under `env` in the user's Claude Code settings. The reminders to load this skill stop with `"DESIGN_CRAFT_REMINDER": "0"` in the same place. Switching off `design-craft@skills-dir` in the plugin list removes the whole skill.
- Keep `.impeccable/config.json` in git; it holds the team's exceptions. `hooks off` is saved there too, so a commit turns the checks off for everyone. The rest is local, except `live/config.json`, the live editing setup.

"Not saved to Impeccable" is expected, because reporting is switched off. The engine behind `detect`, `shot` and the automatic checks is the Windows version; elsewhere they stay quiet or say they cannot run.
