# Sources and licenses

This skill combines and rewrites guidance from three open-source projects, and includes the parts and tools of one of them, taste-skill, in the folder `kit`. Overlapping rules were merged, conflicts were settled, and the wording is new. It is not affiliated with or endorsed by any of the authors.

| Project | Author | License | Version used |
|---|---|---|---|
| [impeccable](https://github.com/pbakaus/impeccable) | Paul Bakaus | [Apache 2.0](licenses/impeccable-APACHE-2.0.txt) | 4.13.16 (`cd6468b`) |
| [taste-skill](https://github.com/Leonxlnx/taste-skill) | Leonxlnx | [MIT](licenses/taste-skill-MIT.txt) | `bada7b7` |
| [skills](https://github.com/emilkowalski/skills) | Emil Kowalski | [MIT](licenses/emilkowalski-skills-MIT.txt) | `82d613b` |

The native app rules trace back, through impeccable, to [platform-design-skills](https://github.com/ehmo/platform-design-skills) by ehmo ([MIT](licenses/platform-design-skills-MIT.txt)).

Merged on 2026-12-21. Changes from the originals: rewritten, shortened, reorganized by task, and conflicting values reconciled. Written for this skill and not taken from the three projects: most Arabic and right-to-left rules, and the guides on compositions, typefaces, imagery, effects, stores and web stacks. The native motion guide started from Emil Kowalski's `animate-expo`. The style chooser and its sixteen looks were made for version 4, the twelve ways a site can work for version 5. Version 3 was shaped by building the same pages with and without the skill and having them judged without knowing which was which.

## Included programs

| File | What it is | Changed? |
|---|---|---|
| `scripts/bin/windows-x64/impeccable.exe` | The impeccable engine 0.1.51 for Windows, from its official release. Checksum in `scripts/engine-checksum.txt`. The same version for macOS and Linux is not included: `scripts/engine` fetches it from [the official release](https://github.com/pbakaus/impeccable/releases/tag/engine-v0.1.51) when the user agrees, and compares its checksum | No |
| `scripts/design-craft`, `scripts/design-craft.cmd` | Launchers written for this skill. They allow only the design commands and switch off usage reporting, update checks and the engine's own downloads | New |
| `scripts/turn`, `hooks/reminder.txt` | Written for this skill. They remind Claude and its helper agents to load it, run the checks at the right moments, and find pages that commands wrote | New |
| `scripts/browser.mjs`, `scripts/firefox.mjs`, `scripts/safari.mjs` | Written for this skill. They use a page step by step in a hidden Edge or Chrome that is already installed, open it in Firefox too, and check it for plain faults, also at the end of a turn. They need Node 22 | New |
| `scripts/palette.awk`, `scripts/spark`, `scripts/spark.txt`, `scripts/materials.txt` | Written for this skill. Color roles with measured contrast, and unexpected starting points. Drawing starting points at random follows an idea from impeccable | New |
| `assets/solid.js`, `assets/scene.js`, `assets/scene-demo.html`, `assets/ink.js`, `assets/material.js` | Written for this skill. Objects and landscapes rendered from their measurements, print-style treatment of pictures, and live material grounds | New |
| `scripts/styles.mjs`, `assets/looks/`, `assets/ways/` | Written for this skill: the looks, the ways, the previews and the pages to start from. The businesses in the examples are made up | New |
| `kit/assets/three/parts-model/`, `kit/assets/three/paper-stage/` | Written for this skill, with their sections in `kit/references/three.md` and their entries in `kit/assets/three/index.json`: two 3D parts, on top of the kit's `kit.js` | New |
| `scripts/kit.mjs`, `kit/parts.json`, `kit/page.css`, `kit/assets/fan/fan.css`, `kit/tools/section/`, `kit/tools/pack.mjs`, `kit/tools/map-html.mjs` | Written for this skill. They search, show, copy and run the parts of the kit, cut single sections out of its pages, make a street map as one piece of HTML, and give everything the page's colors | New |
| everything else in `kit/` | The parts and tools of [taste-skill](https://github.com/Leonxlnx/taste-skill) 2.6 (`bada7b7`) by Leonxlnx, [MIT](licenses/taste-skill-MIT.txt) | Little: the fifteen inner `SKILL.md` files are called `GUIDE.md`, so that they do not count as skills of their own, and five guides, `scripts/photos.mjs` and `assets/layout/heroes.json` point to the new names. `references/kit.md` points to this skill's own guide. The map tool `assets/components/fx-map/bake.mjs` asks two servers in turn and names the streets beside the pin. For Safari, 582 sample pages have a line that lets scripts wait for the stylesheets, 19 rules for pictures have `min-width: 0`, and `motion.js`, `print3d.js` and `scripts/start.mjs` know about it too. In `assets/three/kit.js` people can move a piece by hand, also with reduced motion, a piece at rest is not drawn again, the page does not stand still while the shaders are prepared, and without a graphics card the still picture stays. In `motion.js`, `scene.js` and `type.js` the last lines of a page appear too, the openings, scroll scenes and 3D captions keep their text within reach of the Tab key and screen readers, about 130 files give words that only the layout keeps apart a space for screen readers, eight scripts that split text for an animation leave the sentence readable, and a rule for drawings no longer enlarges the icons in buttons (25 files). About 30 files have stronger text colors, fit a 320 px wide phone or keep the hand cursor off drawn buttons, five comparison tables say "not included" to screen readers, in `system.js` the header stays readable over a dark ground, and five scroll scenes measure again when letters come late in Safari. One company mark had commas for decimal points. Left out: its main `SKILL.md`, and with it its workflow and its end-of-turn check |
| `hooks/hooks.json` | Tells Claude Code when to run `scripts/turn`. Based on impeccable's version | Yes: rewritten for this skill |
| `references/live.md`, `live-setup.md`, `checks.md` | Instructions for the engine, based on impeccable's live, setup and hook guides | Yes: rewritten and shortened |

The engine contains [modern-screenshot](https://github.com/qq15725/modern-screenshot) by wxm ([MIT](licenses/modern-screenshot-MIT.txt)). Impeccable's own notices are in [impeccable-NOTICE.md](licenses/impeccable-NOTICE.md). The engine keeps its name in the browser bar, in messages and in the `.impeccable` project folder, because it is the original program.

## Photos, typefaces, icons and maps in the kit

| What | License | Where it is written |
|---|---|---|
| 570 listed photos, 246 of them included | Unsplash License, CC0 or public domain. Photographers are named one by one. Unsplash photos may not be sold unchanged or collected into a rival service | `kit/assets/photos/photos.json` and the `credits*.json` files. `design-craft kit photos credits` writes the list for a site |
| Typefaces | SIL Open Font License | `OFL.txt` beside each one |
| Icons and company marks | Company marks: CC0 (Gil Barbara's logos, Simple Icons). Line icons: Lucide, [ISC](licenses/lucide-ISC.txt). File types: vscode-icons, [MIT](licenses/vscode-icons-MIT.txt). The marks stay trademarks of their owners: only for services a client really uses, unchanged | `kit/assets/icons/index.json` |
| three.js | MIT | `kit/assets/three/vendor/LICENSE` |
| GSAP | **Not included.** Some scroll scenes, and the ways "One picture that changes" and "Follow the route", load it from cdn.jsdelivr.net when they run. It is free, also for paid work, under [its own licence](https://gsap.com/community/standard-license/), which is not an open-source licence | |
| Street map sample, and every map you make | © OpenStreetMap contributors, [ODbL](https://www.openstreetmap.org/copyright). The credit must stand on the page | |

What goes on the internet is listed in [references/kit.md](references/kit.md#going-online).

To update the engine, replace the file and its checksum with a newer official release, write the version and the four checksums for macOS and Linux into `scripts/engine` and the version into `scripts/design-craft` and `scripts/turn`, then test the checks and a live session again.

Not included: impeccable's sign-in, paid and image generation features, its catalog of looks, its separate review agents, Swift language guidance, and documentation for individual libraries.

