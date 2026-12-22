# Test results

The question: do people get a better page when Claude has this skill?

## How it was tested

- Each job is a request in a client's own words, new to the skill. From version 3.0 on, the builder with the skill gets only that request and practical limits; the skill has to load by itself. Before that, builders were told to use it.
- Other builders do the same job without any skill, or with another design skill.
- Two judges per job use every page as visitors, on the sizes people would use, and rank them. They do not know which page is which, and the order changes.
- Builders and judges are all Claude.
- From version 3.5's second round on ("jobs written by others"), helpers who knew nothing about the skill wrote the jobs and the judges' tasks. The judges chose their own criteria, and letters and order were drawn by lot.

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
| 3.5 | music school office, costume cellar, roadside help (Arabic) | 6 of 6 | 6 of 6 | |
| **3.5, jobs written by others** | sheep shearing, boatyard planner (French), firewood (German) | **4 of 6** | **5 of 6** | **5 of 6** |
| **All fair tests of version 3** | | **34 of 52** | **21 of 28** | **5 of 6** |
| **4.0, jobs written by others** | mushroom adviser (German), tailor (Arabic), excavation finds tool (Spanish) | **2 of 6** | **3 of 6** | **6 of 6** |
| **4.0, jobs written by others** | reading old handwriting (German), flea market (French), Umrah trips (Arabic) | **6 of 6** | **6 of 6** | |
| **All tests of version 4.0** | | **8 of 12** | **9 of 12** | **6 of 6** |
| 4.1, first draft | the same three | 5 of 6 | 6 of 6 | |

Against no skill, version 3 won 23 of 32 on websites and 11 of 20 on work tools (fleet, kitchen screen, food bank, home care app, radio schedule, bike workshop, dog shelter, music school, costume cellar, boatyard planner). Before version 3.5 it was 6 of 14 on work tools.

Version 3.5 has a reworked guide for work tools. It was finished first and then compared on six jobs without a change. Version 3.5.1 adds ten short rules from the faults found in those tests. Version 3.4 was never compared either.

One comparison is left out: a second pottery page, which lost slightly to no skill. The guide already used pottery as an example, so that test was not fair. After every round the reasons for lost judgments went into the guides, so later versions were tested on new jobs, never on the same ones.

## Version 4.2: the same page before and after a review

Version 4.2 adds one step. When a new page is done, a helper who knows only the client's request uses it like a visitor and reports what misleads or stops people. Then the builder repairs it.

This was tested on the same pages, so luck in building does not count. Version 4.1 built four pages. A helper reviewed each one, its builder repaired it, and two judges per page compared "before" and "after" without knowing that one came from the other. Helpers who knew nothing about the skill had written the jobs and the judges' tasks. The review text was fixed before that.

| Page | Judge | Before | After | How sure |
|---|---|---|---|---|
| Watering turns in a Spanish village | grower, 2:35 at night | 7 | **8** | clear |
| Watering turns in a Spanish village | heir, a week before the fee is due | 6.5 | **7.5** | clear |
| Tool for the keepers of a swing bridge | new keeper | 7.5 | **8.5** | clear |
| Tool for the keepers of a swing bridge | crew leader, an ambulance calls | 7.5 | **8.5** | clear |
| Palm care in Al-Ahsa (Arabic) | her palm has just flowered | **8.5** | 7 | clear |
| Palm care in Al-Ahsa (Arabic) | his mother's three palms, from afar | 6.5 | **7.5** | clear |
| Hatching eggs | teacher with a school holiday | 7.5 | **8.5** | clear |
| Hatching eggs | old hand with a hen on an empty nest | 6.5 | **7** | slight |

**After the review won 7 of 8,** 7.8 against 7.2 on average.

**What the helpers found:** 24 faults in pages that had passed all of their builders' checks, and the builders could confirm every one. A second delay notice erased the first. The question that keeps chicks from hatching in a locked school could be skipped. With a late ambulance, the tool had the keeper promise four skippers a new wrong time every five minutes.

**What the repairs broke:** the lost judgment came from a repair. On 30 March it is too late for three visits to a palm, and the repaired page said "maybe too late" from 15 March on, a date the client never gave. Other repairs put a reminder for heirs on the first screen of growers at night, took out a plain sentence that explained the eggs, or hid the ambulance buttons behind a new question.

Version 4.2 has a rule against each of these. **Those rules came out of this test and were not compared again.** The step takes time: a few minutes for the review and 8 to 21 minutes for the repair. It is only for new pages, redesigns and new tools, not for small changes. In a trial with two everyday requests, a fresh Claude started the helper by itself for a new website, where review and repair took about five minutes, and left it out for a small fix. It would help other skills as well.

## Version 4.0 against version 3.5.1

Version 4.0 brings the choice of styles and the kit. To see whether that changes the pages, both versions built the same two websites, and two judges per site compared them without knowing which was which.

| Site | Judge 1 | Judge 2 |
|---|---|---|
| Climbing gym in Porto | **3.5.1** 8, 4.0 7 | **3.5.1** 8.5, 4.0 8 |
| Coffee roaster in Abha (Arabic) | **4.0** 8.5, 3.5.1 8 | **4.0** 8.5, 3.5.1 8 |

**A tie: 2 of 4, every time by a small margin.** The kit saves work and adds real maps, icons and photos. It did not make the pages better or worse in this small test. Nobody could choose a style here, because the builders had no client to ask. In practice conversations the choice was offered when it should be, and left out when the client wanted no questions.

The judges found faults in the pages of 4.0: a map pin on another street than the address, day buttons that broke at large text, a delivery order that could be sent without an address. The published version has rules or tools against each of them. Those additions were not compared again.

## Version 4.0 against the others: good at the tool, weak at the websites

Best first, with the judges' grades from 1 to 10.

| Job and judge | 1st | 2nd | 3rd | 4th |
|---|---|---|---|---|
| Mushroom adviser, hungry family at the stove | impeccable 9 | no skill 8 | **Design Craft 7** | taste-skill 5 |
| Mushroom adviser, newcomer before a walk | no skill 8.5 | **Design Craft 8** | impeccable 7.5 | taste-skill 6 |
| Tailor before the feast, judge 1 | no skill 9 | impeccable 8 | **Design Craft 7** | taste-skill 6 |
| Tailor before the feast, judge 2 | no skill 9 | impeccable 8 | **Design Craft 7** | taste-skill 6 |
| Excavation finds, four bags in wet gloves | **Design Craft 8.5** | no skill 7 | impeccable 6.5 | taste-skill 5 |
| Excavation finds, morning briefing | **Design Craft 9** | no skill 7.5 | impeccable 6.5 | taste-skill 5 |

On both websites the pages of 4.0 opened with a clever reason or a fine drawing, and what the visitor had to do or pay came further down. On the mushroom page the largest words said why a photo is not enough. The page that won said "only what I held in my hand gets eaten". The tailor's page had eight phone screens, the winner five. The guide itself asked for both, so version 4.1 changes the guide.

## Version 4.1 against version 4.0: a tie

**First draft.** Three new websites, each built once by both versions, without a skill and with impeccable.

| Job and judge | 1st | 2nd | 3rd | 4th |
|---|---|---|---|---|
| Handwriting, judge 1 | **4.1 draft 8.5** | **4.0** 8 | no skill 7 | impeccable 5.5 |
| Handwriting, judge 2 | **4.1 draft 8.5** | **4.0** 8 | no skill 7 | impeccable 6 |
| Flea market, judge 1 | **4.0** 8 | **4.1 draft** 7 | impeccable 6 | no skill 5 |
| Flea market, judge 2 | **4.1 draft** 8 | **4.0** 7.5 | impeccable 6.5 | no skill 4.5 |
| Umrah trips, judge 1 | **4.0** 9 | **4.1 draft** 8 | no skill 7 | impeccable 5 |
| Umrah trips, judge 2 | **4.0** 8 | no skill 7.5 | **4.1 draft** 7 | impeccable 5 |

The draft had gone too far. On the Umrah page the client's greatest worry, passports that run out, filled the first screen, and dates and prices stood in small print. That was corrected.

**Corrected version.** Three more new websites, only 4.1 against 4.0, and this time each version built every page twice.

| Job and judge | 1st | 2nd | 3rd | 4th |
|---|---|---|---|---|
| Nursery in Mansoura (Arabic), mother at night | **4.1** 8.5 | 4.0 8 | **4.1** 7.5 | 4.0 6.5 |
| Nursery in Mansoura (Arabic), wary grandfather | **4.1** 8.5 | **4.1** 7.5 | 4.0 7 | 4.0 6 |
| Skating on a flooded field, father at 7:15 | 4.0 9 | 4.0 8 | **4.1** 7 | **4.1** 6 |
| Skating on a flooded field, planning ahead | 4.0 8.5 | **4.1** 8 | **4.1** 7 | 4.0 6 |
| Bouncy castles, mother with a narrow gate | **4.1** 9 | **4.1** 8 | 4.0 7 | 4.0 6 |
| Bouncy castles, school fair | 4.0 8.5 | **4.1** 8 | 4.0 7.5 | **4.1** 6.5 |

Three first places each. Page against page, 4.1 won 14 of 24. Two pages by the same version were as far apart as the two versions were (1.2 grades on average), so this is a tie, not progress that can be shown.

The skating page also showed a new rule doing harm. The guide said to put the date of the last change beside such answers, and "No, that is how it was on 22 December" made a father with frost on his car doubt it. The rule is now split: a count carries its date, an answer for today names today.

**What version 4.1 as published holds:** the corrected guides, the rules that came out of these last pages (what the owner has to change themselves, conditions beside an invitation, extras nobody can price yet), and repairs to the checking tool. The last rules and repairs were not compared again.

## Version 3.5 in full

Best first, with the judges' grades from 1 to 10.

| Job and judge | 1st | 2nd | 3rd | 4th |
|---|---|---|---|---|
| Sheep shearing, first-time keeper | no skill 8.5 | **Design Craft 8** | impeccable 7 | taste-skill 5.5 |
| Sheep shearing, smallholder | **Design Craft 9** | impeccable 8 | no skill 7 | taste-skill 6 |
| Firewood, widow with an old notebook | **Design Craft 9** | impeccable 8 | taste-skill 7 | no skill 6 |
| Firewood, first wood stove | **Design Craft 8.5** | no skill 8 | impeccable 6.5 | taste-skill 6 |
| Boatyard, planner in the office | no skill 8.5 | impeccable 8 | taste-skill 7.5 | **Design Craft 6.5** |
| Boatyard, lift driver on a phone | **Design Craft 9** | no skill 8 | taste-skill 7 | impeccable 6 |

## What the judges liked and did not like

**Liked:** one idea that carries the whole page, pictures that look made for this subject, things to touch that mean something, honest forms, plain writing.

**Did not like:** computed people, who look like mannequins; pictures that cover labels at larger text sizes; in work tools, small text on a screen read from a distance and entries hidden behind "+2 more"; in version 3.1, facts left in a paragraph instead of the picture; first screens that put a riddle before the answer.

**Faults they found in the pages of version 3.5:** the boatyard planner dropped a boat from the list when another one's change blocked it, and showed one day where a planner needs the week; on phones, important instructions came after a long form; customers could not type the amount in the unit they know; choices that were not sent yet were lost on reload; a teacher sick for two days was not handled in one place; the cellar app named a hook but not the way to it, and did nothing without a signal; prices on the car drawing did not look like buttons.

## How far to trust this

- These are few judgments, and many were close. Two judges share each page, so 52 judgments are not 52 separate tests. Version 3.5 was compared on six jobs only, version 4.0 on nine, version 4.1 on six, the review in version 4.2 on four pages. Take it as a sign, not proof.
- Except in the rounds with jobs written by others, the jobs and the judges' tasks were written by the same Claude that wrote the guides. In the first round of version 3.5, one judge of the music school and one of the costume cellar were told to find out how the client's own data gets in, which the new guide teaches. Both named it as a deciding point. The other two judges of these jobs were not told that and also put version 3.5 first.
- Each page was built once, except in the last round. There, the same version made pages that a judge graded 8.5 and 6. So a single result says little.
- The judges are Claude, not real visitors or clients.
- Builders could see folder names that hint at a comparison. Judges were not told which page came from where.
- impeccable asks about usage data before one of its design steps. Nobody could answer that during the test, so its builders did that step by hand.
- An earlier version of this page reported 2 of 2 against taste-skill. Its builder had been given an incomplete copy, without the skill's scripts and components, so that result was removed. Since then the complete skill was used.
