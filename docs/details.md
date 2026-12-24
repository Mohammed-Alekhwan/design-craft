# Design Craft in detail

The short version is the [README](../README.md). How it was tested, with every round won and lost: [test results](results.md).

## Install, pause and remove

- **In Claude Code,** in a terminal: `/plugin install design-craft --marketplace Mohammed-Alekhwan/design-craft`. Needs Claude Code 2.1.275 or newer.
- **From the command line:** `claude plugin install design-craft --marketplace Mohammed-Alekhwan/design-craft`. Needs Claude Code 2.1.292 or newer.

If it does not work, update Claude Code first. Then start a new session. Claude loads the skill for any design work, and `/design-craft` loads it by hand.

To pause the automatic checks in a project, ask Claude to turn them off. To remove the skill, type `/plugin` and uninstall it there, or use `claude plugin uninstall design-craft` on the command line.

## What it needs

| Part | Needs |
|---|---|
| Guides | nothing |
| Choosing a style, the kit | Node 22 or newer. Pictures of the looks also need Edge, Chrome or Chromium |
| Using a page like a visitor | Node 22 or newer and Edge, Chrome or Chromium. Opens the page in Firefox too, if it is installed |
| Reminders, color tools | a shell (`sh`). On Windows, Git for Windows |
| Opening the changed pages at the end of a turn | Node 22 or newer and Edge, Chrome or Chromium |
| Checking the code, live editing, `detect`, `shot` | Windows: Git for Windows for the checks that run by themselves, nothing for the rest. macOS and Linux: one more file, see below |

**On a Mac or Linux, Claude asks you once** whether it may fetch the design engine: the unchanged official file of impeccable 0.1.51 for your computer, 24 to 30 MB, from [its releases on GitHub](https://github.com/pbakaus/impeccable/releases/tag/engine-v0.1.51). It is kept only if its fingerprint is the one written in this skill, and it lies in `~/.design-craft`. Without it everything else works. After a no, Claude does not bring it up again.

**Tested on** Windows, macOS and Linux: every tool, check and reminder. On Macs with an Apple chip the last test was version 4.6.1. Live editing was tried on all three systems with version 4.5. Finished pages were also opened in Chrome, Firefox, Safari on a Mac and Safari on a simulated iPhone, and the kit in Chrome, Firefox and Safari's engine. The screen reader NVDA read about 160 pages aloud, VoiceOver about 40, TalkBack about 50 on a simulated Android phone, and Orca a few. The Chrome app was tried on that simulated phone too. All this turned up faults that nobody sees in Chrome on a computer, so the skill now looks for them itself. Read more about [the browsers](results.md#version-43-other-systems-and-browsers), [the screen readers](results.md#version-431-read-aloud-by-a-screen-reader), [the simulated phone](results.md#version-46-a-simulated-android-phone-and-talkback), [its Chrome app](results.md#version-47-the-chrome-app-on-a-simulated-android-phone) and [the checks on Mac and Linux](results.md#version-45-both-checks-on-every-system).

**Not tested yet:** real phones and the screen reader JAWS. The advice for native apps and for some web frameworks was checked against their documentation, not by building with them.

## Privacy

Everything runs on your computer, with no usage reporting and no update checks. A few things go online, and only when they are used:

- **Street maps** send the place's coordinates once to OpenStreetMap servers. The finished map loads nothing.
- **Photo search** sends the search words to Wikimedia Commons or loads pictures from picsum.photos. The photos in the kit work offline.
- **Searching for further icons** asks cdn.jsdelivr.net. More than 900 icons work offline.
- **Arabic looks and typeface tests** load typefaces from Google Fonts, as do other letters that the bundled ones lack.
- **The design engine** for a Mac or Linux comes from GitHub, once, after you said yes.
- **The voice button** in live editing may send sound out, through your browser.

Pages you build may load fonts, pictures or scripts from other sites, as any page can. Some scroll scenes load the animation library GSAP from cdn.jsdelivr.net.

The skill adds small hooks to Claude Code: they remind Claude to load the skill for design work, and run the design checks. You can read them in [`hooks/hooks.json`](../hooks/hooks.json) and [`scripts/turn`](../scripts/turn).

## What it does

- **Finds a point of view first.** One idea that only this subject could use, then the page around it.
- **Lets you choose the style.** For a new page, Claude shows three or four looks with your own name, headline and prices, on a computer and a phone. You pick one, mix them, or say "you choose". Small fixes and existing designs skip this step.
- **Brings its own kit.** Icons and brand marks, photos, street maps, charts, moving app screens, page sections, scroll scenes and 3D objects from taste-skill. Claude takes a part when the page needs it and gives it the colors and letters of the page. You do not have to ask.
- **Makes pictures without photos.** Lit, engraved or moving objects and whole landscapes, drawn from their measurements.
- **Uses the page like a visitor.** It clicks, types, drags, prints and enlarges the text in a hidden browser before calling the work done. Nothing in there can open an app, send a form to another site or save a file.
- **Has a second Claude use it first.** It knows only your request and tries a new page before you see it, and what it stumbles over gets repaired. In a blind test of four pages, judges preferred the repaired one 7 of 8 times. This takes about 5 to 25 minutes more, only for new pages, redesigns and new tools.
- **Checks automatically.** After each change it reads the code for known design faults. At the end of a turn it also opens the changed pages in a hidden browser and looks for what only shows there, such as sideways scroll on a phone. To pause this in a project, ask Claude to turn the checks off.
- **Edits live** when you ask for it: pick an element on the running page, compare versions, keep one.
- **Knows the details that are easy to get wrong:** Arabic type and numbers, forms, long and missing data, keyboard use, contrast, motion, stores, phones, native apps.

## Sources and license

Design Craft combines and rewrites guidance from [impeccable](https://github.com/pbakaus/impeccable) by Paul Bakaus, [taste-skill](https://github.com/Leonxlnx/taste-skill) by Leonxlnx and [skills](https://github.com/emilkowalski/skills) by Emil Kowalski, and adds its own guides and tools. It includes the unchanged impeccable engine for Windows, can fetch the same one for macOS and Linux, and includes the parts and tools of taste-skill 2.6 in the folder `kit`. It is not affiliated with or endorsed by any of them.

Released under the [Apache License 2.0](../LICENSE). Details and the licenses of the included parts are in [NOTICE.md](../NOTICE.md).
