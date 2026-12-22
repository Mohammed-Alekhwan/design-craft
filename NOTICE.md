# Sources and licenses

This skill combines and rewrites guidance from three open-source projects. Overlapping rules were merged, conflicts were settled, and the wording is new. It is not affiliated with or endorsed by any of the authors.

| Project | Author | License | Version used |
|---|---|---|---|
| [impeccable](https://github.com/pbakaus/impeccable) | Paul Bakaus | [Apache 2.0](licenses/impeccable-APACHE-2.0.txt) | 4.13.16 (`cd6468b`) |
| [taste-skill](https://github.com/Leonxlnx/taste-skill) | Leonxlnx | [MIT](licenses/taste-skill-MIT.txt) | `bada7b7` |
| [skills](https://github.com/emilkowalski/skills) | Emil Kowalski | [MIT](licenses/emilkowalski-skills-MIT.txt) | `82d613b` |

The native app rules trace back, through impeccable, to [platform-design-skills](https://github.com/ehmo/platform-design-skills) by ehmo ([MIT](licenses/platform-design-skills-MIT.txt)).

Merged on 2026-12-21. Changes from the originals: rewritten, shortened, reorganized by task, and conflicting values reconciled. Written for this skill and not taken from the three projects: most Arabic and right-to-left rules, and the guides on compositions, typefaces, imagery, effects, stores and web stacks. The native motion guide started from Emil Kowalski's `animate-expo`. Version 3 was shaped by building the same pages with and without the skill and having them judged without knowing which was which.

## Included programs

| File | What it is | Changed? |
|---|---|---|
| `scripts/bin/windows-x64/impeccable.exe` | The impeccable engine 0.1.51 for Windows, from its official release. Checksum in `scripts/engine-checksum.txt` | No |
| `scripts/design-craft`, `scripts/design-craft.cmd` | Launchers written for this skill. They allow only the design commands and switch off usage reporting, update checks and downloads | New |
| `scripts/turn`, `hooks/reminder.txt` | Written for this skill. They remind Claude and its helper agents to load it, run the checks at the right moments, and find pages that commands wrote | New |
| `scripts/browser.mjs` | Written for this skill. Uses a page step by step in a hidden Edge or Chrome that is already installed. Needs Node 22 | New |
| `scripts/palette.awk`, `scripts/spark`, `scripts/spark.txt`, `scripts/materials.txt` | Written for this skill. Color roles with measured contrast, and unexpected starting points. Drawing starting points at random follows an idea from impeccable | New |
| `assets/solid.js`, `assets/scene.js`, `assets/scene-demo.html`, `assets/ink.js`, `assets/material.js` | Written for this skill. Objects and landscapes rendered from their measurements, print-style treatment of pictures, and live material grounds | New |
| `hooks/hooks.json` | Tells Claude Code when to run `scripts/turn`. Based on impeccable's version | Yes: rewritten for this skill |
| `references/live.md`, `live-setup.md`, `checks.md` | Instructions for the engine, based on impeccable's live, setup and hook guides | Yes: rewritten and shortened |

The engine contains [modern-screenshot](https://github.com/qq15725/modern-screenshot) by wxm ([MIT](licenses/modern-screenshot-MIT.txt)). Impeccable's own notices are in [impeccable-NOTICE.md](licenses/impeccable-NOTICE.md). The engine keeps its name in the browser bar, in messages and in the `.impeccable` project folder, because it is the original program.

To update the engine, replace the file and its checksum with a newer official release, then test the checks and a live session again.

Not included: impeccable's sign-in, paid and image generation features, its catalog of looks, its separate review agents, engines for macOS and Linux, templates, fonts, Swift language guidance, and documentation for individual libraries.

