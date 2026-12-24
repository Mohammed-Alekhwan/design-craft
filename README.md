# Design Craft

**A free design skill for [Claude Code](https://claude.com/claude-code).** Ask for a website, a store, an app screen or a dashboard in your own words. Claude shows you three or four looks made for your subject, builds the one you pick, and has a second Claude try it before you see it.

![A piano tuner's page: finger marks in the dust on a piano lid above the keys, and the headline "It is probably not dead."](docs/piano.png)

*Built with this skill from one ordinary request. There were no photos: the piano is drawn by code, and its lid opens.*

## Install

You need [Node.js](https://nodejs.org) 22 or newer, and Edge, Chrome or Chromium. On Windows also [Git for Windows](https://git-scm.com/downloads/win).

Open Claude Code in a terminal, type this, then start a new session:

```
/plugin install design-craft --marketplace Mohammed-Alekhwan/design-craft
```

From then on it also works in the Claude desktop app and VS Code on the same computer. Just ask, in any language:

- "Make a website for my bakery. We open at 6 and sell out by noon."
- "Our booking form is hard to use on a phone. Fix it."
- "صمّم لي صفحة لمتجر تمور" (a page for a shop that sells dates)

## How it works

1. **You choose a look.** Claude finds one idea that fits only your subject and shows it in three or four looks, with your own name, headline and prices, on a computer and a phone.
2. **Claude builds the page** in the look you picked.
3. **A second Claude tries it like a visitor.** What stops or misleads it is repaired before you get the page.

Small fixes skip steps 1 and 3. A page that keeps its look skips step 1.

![Four looks for the same guesthouse page, each on a computer and a phone: a holiday poster in orange and dark green, a dark page with a warm lamp, a white magazine, and a loud yellow-green poster](docs/styles.png)

*Four looks for a guesthouse in an old olive press.*

![The finished guesthouse website: two olives asleep in a bed with a millstone as headboard, then seven rooms shown as seven beds](docs/guesthouse.png)

*The finished page, built from look 1.*

## Made with it

<p>
<img src="docs/choir.png" width="400" alt="A choir website: a crowd of singing fish and six dashed outlines for the missing bass singers">
<img src="docs/firewood.png" width="400" alt="A German firewood seller's page: a loose heap and a neat stack of the same logs, with the words &quot;ALLES DA&quot; in pink across the stack">
<img src="docs/costumes.png" width="400" alt="Four phones lending costumes from one cellar: free hooks on eight rails, a fox in size 134 on hook B 20, two costumes in one hand, and all 320 costumes">
<img src="docs/music-school.png" width="400" alt="A music school's morning: seven children without a teacher, with one proposed answer circled for each">
</p>

*A choir looking for basses, firewood sold by the heap, a cellar of 320 costumes run from four phones, and a music school whose teacher is sick.*

*Every client on this page is made up, the piano tuner too, with all names, prices and phone numbers.*

## What is inside

- **16 looks**, from a quiet magazine to a loud poster.
- **Ready parts:** icons, photos, street maps, charts, scroll animations and 3D objects.
- **Pictures without photos:** objects and whole landscapes, drawn by code.
- **Arabic and other right-to-left languages:** letters, numbers and direction done right.
- **Live editing:** ask for it, click a part of your page, compare new versions, keep one.
- **Automatic checks:** the code is read for known design faults after each edit, and changed HTML pages are opened at phone size when Claude finishes.

## How it compares

The skills got the same requests. Claude built the pages, and other Claudes ranked them without knowing which was which.

| Blind test against | Design Craft ranked higher |
|---|---|
| [impeccable](https://github.com/pbakaus/impeccable) 4.13.16 | **30 of 40 times** |
| [taste-skill](https://github.com/Leonxlnx/taste-skill) 2.6 | **11 of 12 times** |

*20 requests with two judges each, taste-skill took part in 6 of them. Tested with versions 3 and 4.0 of Design Craft. [Every round](docs/results.md)*

| | Design Craft | impeccable | taste-skill | [Emil Kowalski's skills](https://github.com/emilkowalski/skills) |
|---|---|---|---|---|
| Previews of your own page, on computer **and** phone | ✅ | computer or phone | only if asked | single parts only |
| Own tool that clicks, types, drags and prints to test | ✅ | costs extra, no printing | no printing | ❌ |
| Second Claude tries every new page | ✅ | looks at screenshots, trying costs extra | reads only the text | ❌ |
| Opens changed pages by itself to check | ✅ | free version reads only their code | in one of its workflows | ❌ |
| Own guide for Arabic and right-to-left | ✅ | parts of two guides | a few checks | a few lines |
| Live editing **and** ready parts | ✅ | only live editing | only ready parts | only motion recipes |
| Published tests in Safari and with screen readers | ✅ | ❌ | ❌ | ❌ |

*Points where Design Craft is ahead, from each project's public pages on 24 December 2026. Emil Kowalski's skills are mostly for motion and single parts.*

## Good to know

- **Time:** the second Claude's visit and the repairs after it add about 5 to 25 minutes to a new page, and use more of your Claude plan.
- **Privacy:** the skill runs on your computer and sends no usage data. Maps, photo search, some typefaces and a few other things go online only when they are used: [the full list](docs/details.md#privacy).
- **Mac and Linux:** Claude asks once whether it may fetch one extra file, for the code checks and live editing. Everything else works without it.
- **Tested** on Windows, Mac and Linux, in Chrome, Firefox and Safari, and with screen readers.
- **Pause or remove:** ask Claude to turn the checks off in a project. To remove the skill, type `/plugin` and uninstall it there.

**More:** [everything in detail](docs/details.md)

## License

[Apache License 2.0](LICENSE). Design Craft builds on impeccable by Paul Bakaus (live editing and the code checks), taste-skill by Leonxlnx (most ready parts) and the skills of Emil Kowalski. It is not affiliated with or endorsed by any of them. The included parts keep their own licenses: [who made what](NOTICE.md).
