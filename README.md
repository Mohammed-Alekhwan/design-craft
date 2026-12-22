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

## What it does

- **Finds a point of view first.** One idea that only this subject could use, then the page around it.
- **Makes pictures without photos.** Lit, engraved or moving objects and whole landscapes, drawn from their measurements.
- **Uses the page like a visitor.** It clicks, types, drags, prints and enlarges the text in a hidden browser before calling the work done. Nothing in there can open an app, send a form to another site or save a file.
- **Checks automatically** after each change to a page, and once at the end of a turn. To pause this in a project, ask Claude to turn the checks off.
- **Edits live** when you ask for it: pick an element on the running page, compare versions, keep one.
- **Knows the details that are easy to get wrong:** Arabic type and numbers, forms, long and missing data, keyboard use, contrast, motion, stores, phones, native apps.

![Four phones lending costumes from one cellar: free hooks on eight rails, a fox in size 134 on hook B 20, two costumes in one hand, and all 320 costumes](docs/costumes.png)

*A carnival club lends 320 costumes with four phones in a dark cellar. All names and numbers are made up.*

![A music school's morning: seven children without a teacher, with one proposed answer circled for each](docs/music-school.png)

*A music school's morning with a sick teacher. One answer is already circled for each child.*

## Does it help?

More often than not, but not always. The same jobs were built with and without the skill, and with two other design skills. Judges who did not know which page was which used them like visitors and ranked them.

| Version 3 against | Judgments won |
|---|---|
| Claude without a skill | 34 of 52 |
| [impeccable](https://github.com/pbakaus/impeccable) 4.13.16 | 21 of 28 |
| [taste-skill](https://github.com/Leonxlnx/taste-skill) 2.6 | 5 of 6 |

**The strictest test was the last one.** Helpers who knew nothing about the skill wrote three jobs and the judges' tasks, and the judges chose their own criteria. Version 3.5 won 4 of 6 against no skill, 5 of 6 against impeccable and 5 of 6 against taste-skill. It was ranked first four times, second once and last once, for a boatyard planner that did not notice whom a change affects.

Version 3.5.1, published here, is version 3.5 with ten short rules added from the faults the judges found. The additions were not compared again.

This is a good sign, not proof. Few jobs were tested, many results were close, and the judges were Claude, not real clients. [All results, the lost ones too](docs/results.md)

## What it needs

| Part | Needs |
|---|---|
| Guides | nothing |
| Using a page like a visitor | Node 22 and Edge, Chrome or Chromium |
| Reminders, color tools | a shell (`sh`). On Windows, Git for Windows |
| Automatic checks and live editing | Windows for now |

**Not tested yet:** macOS and Linux, Safari and Firefox, real phones and screen readers. The advice for native apps and for some web frameworks was checked against their documentation, not by building with them.

## Privacy

Everything runs on your computer. The tools have no usage reporting, update checks or downloads. Only the voice button in live editing may send sound out, through your browser. Pages you build may load fonts or pictures from other sites, as any page can.

The skill adds small hooks to Claude Code: they remind Claude to load the skill for design work, and run the design checks. You can read them in [`hooks/hooks.json`](hooks/hooks.json) and [`scripts/turn`](scripts/turn).

## Sources and license

Design Craft combines and rewrites guidance from [impeccable](https://github.com/pbakaus/impeccable) by Paul Bakaus, [taste-skill](https://github.com/Leonxlnx/taste-skill) by Leonxlnx and [skills](https://github.com/emilkowalski/skills) by Emil Kowalski, and adds its own guides and tools. It includes the unchanged impeccable engine for Windows. It is not affiliated with or endorsed by any of them.

Released under the [Apache License 2.0](LICENSE). Details and the licenses of the included parts are in [NOTICE.md](NOTICE.md).
