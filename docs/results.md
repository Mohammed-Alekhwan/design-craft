# Test results

The question: do people get a better page when Claude has this skill?

## How it was tested

- Each job is a request in a client's own words, new to the skill. From version 3.0 on, the builder with the skill gets only that request and practical limits; the skill has to load by itself. Before that, builders were told to use it.
- Other builders do the same job without any skill, or with another design skill.
- Two judges per job use every page as visitors, on the sizes people would use, and rank them. They do not know which page is which, and the order changes.
- Builders and judges are all Claude.

## Judgments won by Design Craft

| Version | Jobs | Against no skill | Against impeccable 4.13.16 | Against taste-skill |
|---|---|---|---|---|
| 2.1 | crew landing page, Arabic store, orders tool | 0 of 6 | | |
| 3 drafts | fleet, clinic, pottery class, tutor, software, stargazing | 7 of 12 | | |
| 3.0 | watch repair (Arabic), kitchen screen, driving school, honey | 5 of 8 | | |
| 3.1 | choir, food bank | 4 of 4 | | |
| 3.1 | library van (Arabic), home care app, radio schedule | 1 of 6 | 3 of 6 | not counted |
| 3.2 | village bus, piano tuner, bike workshop | 5 of 6 | 4 of 6 | |
| 3.3 | swimming lessons, dog shelter | 2 of 4 | 3 of 4 | |
| **3.5, published here** | music school office, costume cellar, roadside help (Arabic) | **6 of 6** | **6 of 6** | |
| **All fair tests of version 3** | | **30 of 46** | **16 of 22** | |

Against no skill that is 20 of 28 on websites and 10 of 18 on work tools (fleet, kitchen screen, food bank, home care app, radio schedule, bike workshop, dog shelter, music school, costume cellar). Before version 3.5 it was 6 of 14 on work tools.

Version 3.5 has a reworked guide for work tools. It was finished first, then compared, and published without a change. That is why the guide still quotes the older count, "8 of 14" lost. Version 3.4 was tested for faults but never compared.

One comparison is left out: a second pottery page, which lost slightly to no skill. The guide already used pottery as an example, so that test was not fair. After every round the reasons for lost judgments went into the guides, so later versions were tested on new jobs, never on the same ones.

## What the judges liked and did not like

**Liked:** one idea that carries the whole page, pictures that look made for this subject, things to touch that mean something, honest forms, plain writing.

**Did not like:** computed people, who look like mannequins; pictures that cover labels at larger text sizes; in work tools, small text on a screen read from a distance and entries hidden behind "+2 more"; in version 3.1, facts left in a paragraph instead of the picture; first screens that put a riddle before the answer.

**Faults they found in the three winning pages of version 3.5:** choices that were not sent yet were lost on reload; a teacher sick for two days was not handled in one place; the cellar app named a hook but not the way to it, and did nothing without a signal; prices on the car drawing did not look like buttons.

## How far to trust this

- These are few judgments, and many were close. Two judges share each page, so 46 judgments are not 46 separate tests, and version 3.5 was compared on three jobs only. Take it as a sign, not proof.
- The jobs and the judges' tasks were written by the same Claude that wrote the guides. In the last round, one judge of the music school and one of the costume cellar were told to find out how the client's own data gets in, which the new guide teaches. Both named it as a deciding point. The other two judges of these jobs were not told that and also put version 3.5 first.
- Each page was built once. A second try could turn out differently.
- The judges are Claude, not real visitors or clients.
- Builders could see folder names that hint at a comparison. Judges were not told which page came from where.
- impeccable asks about usage data before one of its design steps. Nobody could answer that during the test, so its builders did that step by hand.
- taste-skill has no fair result yet. It was compared on one job, and this page first reported 2 of 2 against it. Then it turned out that its builder had been given an incomplete copy, without the skill's scripts and components, so that result does not count.
