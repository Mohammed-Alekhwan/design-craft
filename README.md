# Design Craft

A design skill for [Claude Code](https://claude.com/claude-code). It helps Claude design and build anything people see on a screen: websites, stores, dashboards, apps and forms, in any language, including Arabic and other right-to-left pages.

![A piano tuner's page: finger marks in the dust on a closed piano lid, and the headline "It is probably not dead."](docs/piano.png)

*Built by Claude with this skill from one ordinary request: a piano tuner without photos, whose customers think their old piano is dead. The piano is computed, and the lid opens.*

![A choir website: a crowd of singing fish and six dashed outlines for the missing bass singers](docs/choir.png)

*A choir that is short of basses.*

![A German firewood seller's page: a loose heap and a neat stack of the same logs, with the words "ALLES DA" in pink across the stack](docs/firewood.png)

*Two brothers sell firewood by the loose heap, and customers think some is missing. Pink marks on the heap read "ALLES DA", "it's all here", once it is stacked.*

## Install

In Claude Code:

```
/plugin install design-craft --marketplace Mohammed-Alekhwan/design-craft
```

Or in a terminal:

```
claude plugin install design-craft --marketplace Mohammed-Alekhwan/design-craft
```

Then start a new session. You do not have to call the skill: ask for a page, a screen or a fix in your own words, and Claude loads it. `/design-craft` loads it by hand.

## Choose how it looks, and how it works

![Four choices for one maker of coffee mills, each on a computer and a phone: a gray page with the mill in 3D that comes apart, a loud yellow poster with a drawing that changes step by step, a dark green page with an order slip that writes the price, and a white catalogue](docs/styles.png)

*One question, four answers: a look together with a way to work. This is the picture Claude shows a maker of coffee mills (made up), with their own words. Numbers 1 and 3 are real 3D.*

There are 16 looks, and 12 ways a site can work. Claude picks three or four pairs that suit the business, and one of them is always the clear page.

| A visitor asks | So the site can |
|---|---|
| Can I trust you? What do I get? | be **the clear page:** everything in order, nothing to learn |
| What will it cost me? | **give the answer first:** a sentence with blanks, and the price in large letters. Or show **jobs like theirs**, with what each one cost |
| What do you have, and what does it cost? | list **everything by name** |
| Which one is right for me? | **ask a few questions** and leave one name standing |
| Can I have it my way? | let them **build theirs** and watch the price write itself |
| Are you open? What is on? | show **today**, hour by hour. Or put **all on one screen**, like a good sign |
| How is it made? | keep **one picture that changes** while they read |
| What is in it? | put the product there in 3D: **turn it, open it** |
| What is it like there? | let them **look inside** before they come |
| Where does it go? | let them **follow the route** down the page |

Each preview can be tried in the browser. You pick one, mix two, or say "you choose", and Claude designs the page around what you picked. Small fixes and existing designs skip this step. All ways work on a phone, with the keyboard and in Arabic, and where 3D cannot be drawn a flat picture stands in.

![The finished guesthouse website: two olives asleep in a bed with a millstone as headboard, then seven rooms shown as seven beds](docs/guesthouse.png)

*Another job: the finished page of a guesthouse, before there was a single photo. It has a real map with the way from the airport, and guests make their own bed to ask for dates. This was a test: the guesthouse is made up, and Claude also played the client.*

## What it does

- **Finds a point of view first.** One idea that only this subject could use, then the page around it.
- **Brings its own kit.** Icons and brand marks, photos, street maps, charts, moving app screens, page sections, scroll scenes and 3D objects from taste-skill. Claude takes a part when the page needs it and gives it the colors and letters of the page. You do not have to ask.
- **Makes pictures without photos.** Lit, engraved or moving objects and whole landscapes, drawn from their measurements.
- **Uses the page like a visitor.** It clicks, types, drags, prints and enlarges the text in a hidden browser before calling the work done. Nothing in there can open an app, send a form to another site or save a file.
- **Has a second Claude use it first.** It knows only your request and tries a new page before you see it, and what it stumbles over gets repaired. In a blind test of four pages, judges preferred the repaired one 7 of 8 times. This takes about 5 to 25 minutes more, only for new pages.
- **Checks automatically.** After each change it reads the code for known design faults. At the end of a turn it also opens the changed pages in a hidden browser and looks for what only shows there, such as sideways scroll on a phone. To pause this in a project, ask Claude to turn the checks off.
- **Edits live** when you ask for it: pick an element on the running page, compare versions, keep one.
- **Knows the details that are easy to get wrong:** Arabic type and numbers, forms, long and missing data, keyboard use, contrast, motion, stores, phones, native apps.

![Four phones lending costumes from one cellar: free hooks on eight rails, a fox in size 134 on hook B 20, two costumes in one hand, and all 320 costumes](docs/costumes.png)

*A carnival club lends 320 costumes with four phones in a dark cellar. All names and numbers are made up.*

![A music school's morning: seven children without a teacher, with one proposed answer circled for each](docs/music-school.png)

*A music school's morning with a sick teacher. One answer is already circled for each child.*

![The first screens of eight pages, each on a computer and a phone: a dentist's pink slip with the price, an agricultural show's gate with a red bar for Wednesday, a truck with its price painted on the container, firefighters with a woman and her coffee mug among them, a village hall whose windows are the week, a night board for clearing snow, a booking book for three planes, and an envelope with five questions and five answers](docs/eight-pages.jpg)

*The first screens of eight pages built with version 5.0. Clients, names, prices and phone numbers are made up.*

## How it compares

**In blind tests, Design Craft's pages usually ranked higher.** The skills got the same requests. Claude built the pages, and other Claudes judged them without knowing which was which.

| Design Craft ranked above | Times |
|---|---|
| [impeccable](https://github.com/pbakaus/impeccable) 4.13.16 | **30 of 40** |
| [taste-skill](https://github.com/Leonxlnx/taste-skill) 2.6 | **11 of 12** |

*Tested with versions 3 and 4.0, today's is 5.0. 20 jobs against impeccable, 6 of them also against taste-skill. [All rounds, the lost ones too](docs/results.md)*

| | Design Craft | impeccable 4.13 | taste-skill 2.6 | [Emil Kowalski's skills](https://github.com/emilkowalski/skills) |
|---|---|---|---|---|
| Shows previews of your own page to choose from, on a computer **and** a phone | ✅ | one of the two | only if asked | single parts only |
| You can try the previews, and each works in another way | ✅ 12 ways | pictures | pictures | single parts only |
| Uses the page with its own tool: clicks, types, drags, prints | ✅ | typing is paid, no print | no print | no such tool |
| A second Claude tries every new page first | ✅ | from screenshots, trying it is paid | reads only the text | ❌ |
| Opens changed HTML pages in a hidden browser to check them, unasked | ✅ | free version reads the code only | in one workflow | ❌ |
| A guide of its own for Arabic and right-to-left | ✅ | parts of two guides | no guide, a few checks | a few lines |
| Live editing and ready parts in one skill | ✅ | live editing | ready parts | ❌ |
| Published tests in Safari and with screen readers | ✅ | ❌ | ❌ | ❌ |

*From each project's public pages, 24 December 2026. The table shows only points where Design Craft is ahead. Emil Kowalski's skills are mostly for motion and single parts, not whole pages. Live editing comes from impeccable, most ready parts from taste-skill.*

## What it needs

| Part | Needs |
|---|---|
| Guides | nothing |
| Choosing look and way, the kit | Node 22. Pictures of the previews also need Edge, Chrome or Chromium |
| Using a page like a visitor, opening the changed pages at the end of a turn | Node 22 and Edge, Chrome or Chromium. The first opens the page in Firefox too, if it is installed |
| Reminders, color tools | a shell (`sh`). On Windows, Git for Windows |
| Checking the code by about 60 rules, live editing, `detect`, `shot` | Windows: nothing more. macOS and Linux: one more file, see below |

**On a Mac or Linux, Claude asks you once** whether it may fetch the design engine: the unchanged official file of impeccable 0.1.51 for your computer, 24 to 30 MB, from [its releases on GitHub](https://github.com/pbakaus/impeccable/releases/tag/engine-v0.1.51). It is kept only if its fingerprint is the one written in this skill, and it lies in `~/.design-craft`. Without it everything else works. After a no, Claude does not bring it up again.

**Tested on** Windows, macOS (Intel and Apple chips) and Linux: every tool, check and reminder, and live editing. Finished pages were also opened in Chrome, Firefox, Safari on a Mac and Safari on a simulated iPhone, and the kit in Chrome, Firefox and Safari's engine. The examples of the twelve ways were opened in all of them. Their 3D was seen in Chrome, in Safari's engine and on the simulated iPhone; the test computers for Firefox and for Safari on a Mac could only show the still pictures. The screen reader NVDA read about 160 pages aloud, VoiceOver about 40, TalkBack about 50 on a simulated Android phone, and Orca a few. The Chrome app was tried on that simulated phone too. All this turned up faults that nobody sees in Chrome, so the skill now looks for them itself. What was found [in the browsers](docs/results.md#version-43-other-systems-and-browsers) and [by the screen readers](docs/results.md#version-431-read-aloud-by-a-screen-reader), [on the simulated phone](docs/results.md#version-46-a-simulated-android-phone-and-talkback), [in its Chrome app](docs/results.md#version-47-the-chrome-app-on-a-simulated-android-phone), and [how the checks do on Mac and Linux](docs/results.md#version-45-both-checks-on-every-system).

**Not tested yet:** real phones, so nobody knows how smoothly the 3D runs there, and the screen reader JAWS. No screen reader has read the twelve ways aloud. Claude wrote the words the skill brings in Arabic, German, French and Spanish: have a native speaker read them. The advice for native apps and for some web frameworks was checked against their documentation, not by building with them.

## Privacy

Everything runs on your computer, with no usage reporting and no update checks. A few things go online, and only when they are used:

- **Street maps** send the place's coordinates once to OpenStreetMap servers. The finished map loads nothing.
- **Photo search** sends the search words to Wikimedia Commons or loads pictures from picsum.photos. The photos in the kit work offline.
- **Searching for further icons** asks cdn.jsdelivr.net. More than 900 icons work offline.
- **Arabic pages and typeface tests** load typefaces from Google Fonts, as do other letters that the bundled ones lack.
- **Scroll stories, routes** and some scenes of the kit load the animation library GSAP from cdn.jsdelivr.net, in previews when you play them. They also work without it, and your site can serve it itself.
- **The design engine** for a Mac or Linux comes from GitHub, once, after you said yes.
- **The voice button** in live editing may send sound out, through your browser.

Pages you build may load fonts, pictures or scripts from other sites, as any page can.

The skill adds small hooks to Claude Code: they remind Claude to load the skill for design work, and run the design checks. You can read them in [`hooks/hooks.json`](hooks/hooks.json) and [`scripts/turn`](scripts/turn).

## Sources and license

Design Craft combines and rewrites guidance from [impeccable](https://github.com/pbakaus/impeccable) by Paul Bakaus, [taste-skill](https://github.com/Leonxlnx/taste-skill) by Leonxlnx and [skills](https://github.com/emilkowalski/skills) by Emil Kowalski, and adds its own guides and tools. It includes the unchanged impeccable engine for Windows, can fetch the same one for macOS and Linux, and includes the parts and tools of taste-skill 2.6 in the folder `kit`. It is not affiliated with or endorsed by any of them.

Released under the [Apache License 2.0](LICENSE). Details and the licenses of the included parts are in [NOTICE.md](NOTICE.md).
