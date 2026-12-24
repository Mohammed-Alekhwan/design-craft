# Design Craft

**A free design skill for [Claude Code](https://claude.com/claude-code).** Ask for a website, a store, an app screen or a dashboard in your own words. Claude shows you three or four versions made for your subject, builds the one you pick, and has a second Claude try it before you see it.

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

1. **You choose how it looks and how it works.** Claude finds one idea that fits only your subject and shows it in three or four versions, with your own name, headline and prices, on a computer and a phone. You can try each one.
2. **Claude builds the page** from the version you picked.
3. **A second Claude tries it like a visitor.** What stops or misleads it is repaired before you get the page.

Small fixes skip steps 1 and 3. If your look is already fixed, the versions differ only in how the page works.

![Four choices for one maker of coffee mills, each on a computer and a phone: a gray page with the mill in 3D that comes apart, a loud yellow poster with a drawing that changes step by step, a dark green page with an order slip that writes the price, and a white catalogue](docs/styles.png)

*Four versions for a maker of coffee mills: a mill you can take apart in 3D, a story in one changing picture, an order slip that adds up the price, and a clear page.*

<details>
<summary><b>The 13 ways a site can work</b></summary>

| A visitor asks | So the site can |
|---|---|
| Can I trust you? What do I get? | be **the clear page:** everything in order, nothing to learn |
| What will it cost me? | **give the answer first:** a sentence with blanks, and the price in large letters. Or show **jobs like theirs**, with what each one cost |
| What do you have, and what does it cost? | list **everything by name** |
| Which one is right for me? | **ask a few questions** and leave one name standing |
| Can I have it my way? | let them **build theirs** and watch the price write itself |
| What goes together, and what does all of it cost? | let them **put a set together** from your products on a shelf, with one total |
| Are you open? What is on? | show **today**, hour by hour. Or put **all on one screen**, like a good sign |
| How is it made? | keep **one picture that changes** while they read |
| What is in it? | put the product there in 3D: **turn it, open it** |
| What is it like there? | let them **look inside** before they come |
| Where does it go? | let them **follow the route** down the page |

All of them fit a phone screen, and work with the keyboard and in Arabic. Where 3D cannot be drawn, a still picture stands in.

</details>

## Made with it

![The first screens of eight pages, each on a computer and a phone: a dentist's pink slip with the price, an agricultural show's gate with a red bar for Wednesday, a truck with its price painted on the container, firefighters with a woman and her coffee mug among them, a village hall whose windows are the week, a night board for clearing snow, a booking book for three planes, and an envelope with five questions and five answers](docs/eight-pages.jpg)

*A dentist, a country show, a haulage company, a fire brigade, a village hall, a plan for clearing snow at night, family lawyers and a flying club.*

*Every client on this page is made up, the piano tuner too, with all names, prices and phone numbers.*

## What is inside

- **16 looks**, from a quiet magazine to a loud poster, and **13 ways a site can work**.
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
| Previews you can try, not only look at | ✅ | still pictures | still pictures | single parts only |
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
