# The kit: parts that are already made

`kit/` holds taste-skill 2.6: photos, icons, a street map, charts, moving interface views, page sections, effects, scenes, 3D and the tools that make them. Each was tried in a browser before it was listed. Nobody has to ask for it. When a page needs one of these things, take it from here instead of drawing a weaker one by hand.

**Contents:** [Which need](#which-need-which-command) · [Taking a part](#taking-a-part) · [Making it fit](#making-it-fit) · [Going online](#going-online) · [Licenses](#licenses)

## Which need, which command

Search as soon as one of these comes up. It takes a second: `design-craft kit find "opening hours and map"`.

| The page needs | Command |
|---|---|
| Icons, or the marks of WhatsApp, Instagram, Visa and others | `kit icons truck whatsapp --to icons`. Never emoji, never a mark drawn from memory |
| Photos, and the client has none | `kit find photos`. Good for mood and material, labeled as stand-ins. Never shown as the client's own shop, staff or goods |
| Icon for the browser tab, picture for shared links | `kit share index.html --drawing subject.svg`, at the end of every new public page. The picture stays for months: the command names words that are true only today; `--without ".today"` keeps them out, and `--now 2027-02-20T10:30 --zone Europe/London` takes the picture at a better moment, such as when the place is open |
| Where to find us | `kit map --lat 24.71 --lon 46.67 --name "Shop" --html map.html` with the real place: a street map in the page's own colors, one piece of HTML to paste. `--dark` for a dark page, `--pin head.svg` for a drawing of your own on the place, `--zoom`, `--names`; `kit map --help`. It names the streets beside the pin: compare them with the address |
| Figures as a picture | `kit chart --help`. Charts people work with every day follow [product-ui.md](product-ui.md) |
| The product's screen, moving: a chat, calendar, search, checklist | `kit find --type ui`. Replace every sample name and figure |
| How things connect or follow each other | `kit find --type diagram` |
| A phone or laptop around a screenshot | `kit device --help` |
| Hand-drawn circles, arrows, underlines | `kit scribble --help` |
| A drawn thing: chair, bottle, house, street | `kit draw --help`. For the main picture, [imagery.md](imagery.md) goes further |
| A name as lettering | `kit sign --help` (Latin letters only) |
| A ground with light, texture or pattern | `kit find "background"` |
| A scroll story, a product in 3D, a configurator, a route, a guided choice | [ways.md](ways.md), chosen with [styles.md](styles.md). Then `kit find 3d` for other objects |
| Something else that moves | [effects.md](effects.md) first, then `kit find "<what it does>"` |
| An ordinary section: prices, questions, booking, opening hours, gallery | `kit find --type section "prices"`. 386 of them, taken out whole: see below. Menus and footers: `--type nav`, `--type footer` |

**Leave it alone when** the project has its own library or icons (use those), the need is one plain element you write faster yourself, or you are only fixing something.

## Taking a part

1. `design-craft kit find "<need>"` lists the closest parts with their traps. `kit show <part>` explains one.
2. `design-craft kit take <part> --to <folder of the page>` copies it with everything it loads into `design-kit/` beside the page, with a small running example to copy the markup from. Link `design-kit/page.css` first: it hands the part the colors and letters of your page, if they have the names that `styles take` prints. It never overwrites a file you have changed. In a project with a build, take the markup and the CSS over into the project's own way of working and leave the rest.
3. **Page sections, menus, footers and first screens** are cut out of their sample page: `kit take section:<name> --to <folder> --width 1080px` writes one file to paste where the section belongs, and a `sample-` page to look at first. The piece reads `--paper`, `--ink`, `--accent`, `--on`, `--display` and `--text` of your page and changes nothing outside itself. Never link the kit's own `system.css`: it restyles the whole page. A first screen from the kit is a layout to learn from; the real one follows [direction.md](direction.md).
4. Tools run directly: `design-craft kit chart --preset bars --values "120,95,140" ... --out chart.svg`. `--help` lists the options.
5. Most other parts load modules, so open the page over http, not as a file. For a page that must work by double-click, choose a tool that writes SVG or CSS and paste the result, or pack scenes and movement into one plain script: `kit pack page-motion.js motion scene:<id>`.
6. Scenes, openings and `motion.js` move in `try` and `walk` as they do for a visitor, so put `"wait 1500"` before a picture, or `--reduced` for the finished state. `shot` and `detect` show them finished and still.

## Making it fit

A page put together from parts looks like one. So:

- **The idea comes first.** Decide the headline and the main picture before you search. A part may carry the idea, but it does not replace it. If a section would fit a competitor unchanged, it is only filling.
- **One remarkable part per page.** One effect, one scene or one 3D object. Icons, a map and a link picture do not count.
- **Give it the page's own colors, letters, corners and words.** Nothing from the sample stays: no invented names, figures, dates or logos of companies that are not customers.
- **[The floor](../SKILL.md#the-floor) and the [defaults to refuse](../SKILL.md#defaults-to-refuse) hold for parts too.** The kit was made with a different taste. Where it and this skill disagree, this skill wins: a small label over every heading, three equal cards or a wall of logos goes out, also when it came with the part. The files under `kit/subskills` and `kit/references` are material to look things up in, not a workflow to follow.
- **Arabic:** the `Watch` line says which sections break from right to left. Look at the others at `dir="rtl"` too, and translate the words a script writes, such as "Open now" or an error. Charts and maps keep `direction: ltr` inside. Letters are never spaced out, and `sign` refuses Arabic.
- **Then use it** with `try` and `walk` like anything else, on a phone too. A part that is only a picture of an interface gets `inert` and one sentence for screen readers.

## Going online

Icons, the bundled photos, typefaces and all generators work offline. Typefaces as files, Latin letters only, each without some of the letters of Polish, Romanian, Turkish or other languages (the kit names them when you take one): Familjen Grotesk, Figtree, Instrument Sans and Public Sans in `kit/assets/fonts`; Anton, Bricolage Grotesque, Jost, Newsreader and Tenor Sans in `kit/assets/lettering`; Anybody in `kit/assets/poster`. Copy the folder with its `OFL.txt`. These send something out, so use them only when needed and say so in your report:

- `kit photos search`: your search words go to Wikimedia Commons, and pictures are loaded from there or from picsum.photos. Never put the client's name in the search.
- `kit icons online` fetches an icon that is not among the 900 in the kit from cdn.jsdelivr.net.
- `kit map` sends the coordinates once to OpenStreetMap servers. The answer is kept for a month in the temporary folder, so another try sends nothing. Fine for a shop open to the public, or when the client asks for a map of the place. Ask first for a home or an address nobody meant to publish. The finished map loads nothing.
- `kit type --family`: the name of a typeface goes to Google Fonts.

## Licenses

`kit take` puts a `LICENSE.txt` beside the parts; it stays there. The kit is MIT. Photos are Unsplash, CC0 or public domain: `kit photos credits` writes the list. Fonts are OFL, and their `OFL.txt` goes along. A map must show "© OpenStreetMap contributors". Company marks belong to the companies: only services the client really uses, unchanged.
