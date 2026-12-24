# Test results

The question: do people get a better page when Claude has this skill?

## How it was tested

- Each job is a request in a client's own words, new to the skill. From version 3.0 on, the builder with the skill gets only that request and practical limits; the skill has to load by itself. Before that, builders were told to use it.
- Other builders do the same job without any skill, or with another design skill.
- Two judges per job use every page as visitors, on the sizes people would use, and rank them. They do not know which page is which, and the order changes.
- Builders and judges are all Claude.
- From version 3.5's second round on ("jobs written by others"), helpers who knew nothing about the skill wrote the jobs and the judges' tasks. The judges chose their own criteria, and letters and order were drawn by lot.

## Judgments won by Design Craft

| Version | Jobs | Against no skill | Against impeccable 4.13.16 | Against taste-skill 2.6 |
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

## Version 5.1.0: a way for things that are bought together

The first real shop taught two things. Of four versions the client chose the one in which visitors put clothes for a whole family together and see one price. The builder had to write it by hand, because no way fitted: `build` changes one thing part by part, from a drawing. And when that page was finished, the client turned it down as not practical. The shop has hundreds of products, and people come to find a size at a price. The page that was accepted has sections, sizes, prices and rows of products.

So there is a new way for things that belong together, and the guides say where it does not fit.

- A thirteenth way, `set`: three to six real products stand on a shelf, each with its price on the edge. People swap one, or leave it out, and the total follows. If the real heights are known, the pieces stand to scale. A list leads to each piece in the shop
- `check` and `walk` name a line of text that its own section cuts off at the edge of the screen. Nothing scrolls there, so neither tool saw it before
- words that are kept only for listeners no longer count as text that runs out of the screen
- the guide for shops has more rules from that job. With hundreds of products the home page is the shop itself, products named on a page sell out, "from 20" has to be true, a photo often shows more than the price buys, and a link into a filtered list may filter nothing
- hidden words in a row that scrolls sideways made a phone page as wide as the row: the code in the guide now says what prevents it

Two helpers then tried to break it. Of what they found, 14 faults in the new way were repaired before it went out, among them pieces out of scale on a phone held sideways, and a sold-out piece that counted in the total. In the new check they found false alarms, a page on which it took 39 seconds, and cut lines that it missed: these are repaired as well, but it still names 16 of their 24 faulty pages, not all.

The new way was looked at in all 16 looks and tried with photos on a white ground, long names, large letters and without a script. Whether shops sell more with it was not measured.

## Version 5.0.3: what the first real shop showed

Until now every client in these tests was made up. The first real one, an online shop for clothes, found in its first hour what no test had: the previews took photos only as files, and a shop has its photos on a server. The builder had to make the four previews by hand.

- `"picture"` in a choice file now takes the `https://` address of a photo, in every way that shows photos, and a photo that does not load is named
- the guide says what suits things people choose by eye, such as clothes, and that a logo with two colors is no fixed look
- `try` names the button inside a box that has no size of its own

A helper then tried to break the change and found six small faults, all repaired before 5.0.3 went out. This is one shop, and its page is not finished yet: it says what was in the way, not how good the result is.

## Version 5.0.2: a faster way of working that was not faster

Where does the time go when somebody has a site built? The records of 16 builds with version 5.0 were counted. In the middle a build took 51 pictures and 16 rounds of repair. More pictures or more rounds did not go with a better grade, and more reading in the guides went with a slightly better one, so the guides stayed as they are.

A new step told the builder to work in three rounds and not in single repairs. The rule was set before the test: it goes out only if the work gets at least 15 percent less. Eight sites were built, four jobs with each version.

| In the middle, per site | 5.0.1 | with the new step |
|---|---|---|
| Text written, in tokens | 133,500 | 136,500 |
| Rounds of repair | 10.5 | 11 |
| Pictures | 56 | 59 |
| Minutes | 23.5 | 22.5 |

No real difference. The pages were no better either: two judges per job, who did not know which page came from which version, chose the new one in 3 of 8 judgments, with 7.4 points on average against 7.6. So the step was taken out again. Four builds on a side are few: a small effect could hide in them.

What went out are the faults of the tools that these builders named and that could be shown again:

- `try --now` takes several times at once, so one call shows the evening before, the closed day and the season
- `walk` names an open menu once instead of every control under it
- a font that is loaded early fails on a page opened by double click: the message now says so, and what to do

A helper then tried to refute the finished change. In their first form these repairs also silenced real faults, so they were narrowed. One was taken out again: `walk` was to press the arrow keys in tables with one Tab stop, but on some pages that changed what the later checks saw. Such a table can still bring warnings that are not faults.

## Version 5.0.1: the twelve ways, read aloud

NVDA, a screen reader for Windows, read all 24 example pages of the twelve ways in Chrome, from top to bottom and with the Tab key, and used the main controls of each. What it said was written down. Six helpers listened as blind visitors with only these texts, then compared them with the page. Two more tried to refute every finding. Of 37 findings 27 were real, 10 were not.

**Nearly every change was announced from the start:** a new total, a new price, the next question. The order and the names of things were not always right:

| What a listener met | Now |
|---|---|
| **Two Arabic examples gave no phone, chat or e-mail.** The order button led to a part where nobody can order. The tool only said that the button leads there | They have a number, and the tool says when nothing there can be pressed to call or write |
| **A figure was heard before its name:** "£240, two of us and the van, £100, Shrewsbury to Chester". So it seemed to belong to the line before. The same in the scroll story, where the figure of step 3 sounded like the end of step 2 | First the name, then the figure. The page looks the same |
| Prices of choices not taken were told apart only by small grey letters | "Other choices:" is said before them |
| "£1,700. Nearest job: Living room with a bay", without saying that this job had cost £1,480. Which jobs belong to the chosen kind was shown only by color and by the length of the marks | The job's own price is said with it, and every job says its kind |
| In the index a name said "collapsed" although it was open, and Enter was answered with silence | On a wide screen no name opens or closes, so nothing is said about it. Enter says what stands beside the picture |
| The Arabic example of "today" offered a dish every day that only Wednesday has. Two examples named other opening hours in words than the page counts with. In another the price for a single unit looked like a second total. A button promised to send a slip and only led to the phone number | Repaired. Sighted visitors met these too. When only one day's list has a thing that every day offers, the tool says so |
| Sixteen small things: the slider was silent for its first four steps, an amount was said twice, "Turn it" did not say what, the same sentence twice was said once | Repaired |

NVDA read and used all 24 pages again after the repair, and each of these places sounds right. Then three reviewers looked for what the repairs had made worse. They found a new rule that could take a price off the page, so it was taken back before publishing, and a call button that could say another number than its own. Of 48 pictures of the pages before and after, only those changed whose words changed, apart from single pixels that differ by one step of brightness in 255.

**Left as it is:** NVDA spells the Arabic short form of the riyal, ر.س. It is the usual way to write it, and "80 ريال" in its place would be wrong Arabic.

**Not tried:** the ways with a screen reader other than NVDA, and with a person who relies on one.

## Version 5.0: ways a site can work

Until now the skill offered looks. Now it also offers how a site can work: a scroll story, a 3D product that comes apart, a room to look around in, a price list you fill in, a page that lives by today's opening hours, and seven more, up to a plain quiet page. Each choice is a look and a way that fit each other, shown with the client's own words.

### Is it better than the version before?

Both versions got the same request from the same made-up client. The client chose from the offer and got the finished page. Then two judges per client used both pages like visitors, without knowing which was which. Eight clients also compared the two offers blind. Builders, clients and judges are all Claude.

| Round | Clients | Offer: clients who preferred 5.0 | Finished pages: judgments won by 5.0 | Average grade: 5.0, version before |
|---|---|---|---|---|
| 1. First draft against 4.6.1 | eight, their kinds chosen by us | 8 of 8 | **4 of 16** | 7.3, 7.9 |
| 2. The same jobs, only the pages of 5.0 built again, with a reworked guide | the same | not repeated | **7 of 16** | 7.6, 7.8 |
| 3. Version 5.0 against 4.7.1 | eight new ones, drawn by lot from 40 kinds that a helper without knowledge of the skill had listed | 8 of 8 | **10 of 16** | 7.8, 7.6 |

**Before round 3 began, we fixed the rule:** 5.0 is published only with at least 8 of 16. That is a low bar: it means "not worse than before". A tie would have been enough, and a tossed coin gets there six times in ten.

**The offers differ clearly only side by side.** There the average grades were 8.3 against 6.3 in round 1 and 8.3 against 6.1 in round 3. Clients who saw just one offer, as real clients do, were about equally glad with both: 8.0 against 7.6 in round 1, 7.9 against 8.0 in round 3.

**Round 3 is a small lead, not proof.** A tossed coin gives 10 or more of 16 about once in four tries. Both judges preferred 5.0 for three clients (a fire brigade, a haulage company, a tool for clearing snow at night), both preferred 4.7.1 for one (an agricultural show), and they disagreed on four (a dentist, a village hall, family lawyers, a booking tool for a flying club). Of its 10 wins 5 were clear and 5 slight, of its 6 losses 4 clear and 2 slight. On websites it won 7 of 12, on work tools 3 of 4.

**What was not fair, or not equal:**

- In round 1 the builders of 5.0 had been told to save browser runs, those of 4.6.1 had not.
- Round 2 used the jobs whose verdicts had led to the repairs. Only the pages of 5.0 were built again, and their builders were told not to save browser runs. It counts as a sign, no more.
- In no round could a builder start a helper to use the page first, on either side. Normally one does.
- Five builders of 4.7.1 had deleted the pictures of their offers. The clients who compared got copies from the record.
- The published version is not letter for letter the one that was judged. After round 3 four checkers who had not worked on it read the whole guide, counted the judgments again, looked through what gets published, and used it once from start to finish. What they found wrong was repaired in about thirty lines of the guide: places that contradicted each other, wrong statements about the tools, and rules that stood twice. No new design rule came in, except that the picture of a scroll story may take more of a phone than a picture above a form. The tools got repairs too; the lists below include them.

**Why the drafts lost although every client liked the offer better:** the finished page had grown out of the preview. It looked like the preview with more text, and what people need in order to decide was missing at the send button: the last day, the whole bill, how to pay, who answers. Now the first screen is designed again once the client has chosen, and the choice counts for how the page works and feels.

**What the judges still disliked in round 3:** a loud promise whose exception stands far below ("Kitchen included", and no oven), a detail nobody had supplied (on two pages), one long page for three groups of people where 4.7.1 had made three pages, and a message that is lost when its box is closed. These will go into the next version. They are not in this one, because then it would no longer be the version that was judged.

### Where it was tried

**Tried on every system.** Each of the twelve ways has an English and an Arabic example. All 24 were opened at a phone's and a computer's size and taken through their four moments. The pictures were looked at side by side in small size, not each one in full.

| Where | Result |
|---|---|
| All tools, on GitHub's computers | Every test passes: Windows 392, Linux 400, macOS 400 with an Intel and with an Apple chip. On slow computers a page sometimes needs a second try with more time |
| Chrome, Firefox and Safari's engine | Nothing scrolls sideways. The scroll story was also opened with every script taken out: each step shows its own picture in all three. The only errors are those of three.js in Firefox, which had no 3D on GitHub's computers, so only the still pictures were seen there |
| Safari 27 on a Mac | The same. GitHub's Macs have no graphics card, so only the still pictures of the 3D ways could be judged there |
| Safari on a simulated iPhone | Nothing scrolls sideways. The 3D product and the room run. The table's 3D came in only two of fourteen full runs. In the others its still picture stayed, with a line that says so. It is the first 3D page in the row, and the simulator is slow |

### What turned up

**What the four checkers found just before publishing, and every test had missed:**

| Found | Now |
|---|---|
| **The preview crashed as soon as one part of a page had a drawing of its own**, in five of the twelve ways: `page`, `story`, `cases`, `guide` and `index`. The version that was judged had this fault too | Repaired. A test puts such a drawing into each of the five |
| `Way.money(18.5)` wrote £19 in "Today", beside prices such as £16.50 | It keeps the pence where the price list has them and the page does not calculate |
| A drawing that would run a script or load something from elsewhere could get into a preview in three spellings that the check did not know | Refused |
| `kit share` found the words that are true only today, but suggested leaving out only the first four places where they stand | It suggests all of them |
| The hint for a language the skill does not bring repeated keys that the file already had. Pasted as printed, they replaced the client's words | It says where they belong |

**What helpers found who brought their own business, in two rounds, after every test had passed.** They wrote their own words, prices and hours in English, Spanish and Arabic instead of using the examples. The first round led to 34 repairs, the second to 15 more:

| Found | Now |
|---|---|
| **A price written as text ("€289.50") counted as 0 in a calculated total:** €72.70 instead of €362.20 | Read as a number, or refused with a sentence that says how to write it |
| **Prices with three decimals were rounded:** 16.125 dinars became 16.13, and £0.045 became £0.05 | A price keeps the decimals it has. Dinars have three as soon as there are any |
| **"Today" left things out without a word:** a second list for the same weekday, and courses outside the opening hours of their day | The first is refused, the second is told, each with the day and the list |
| A route whose last time was changed by hand to "noon" still showed the old sum | "Noon" is read. If a time cannot be read, the sum goes away and the owner sees which stop it is |
| A value in the wrong place, such as two pictures for one part or a list instead of a text, stopped the tool with a page of program code | A sentence that names the place |
| A misspelled field was dropped silently, also inside a 3D model: a seat lay on the floor under its stool | The tool names it and lists the fields there are |
| The guide's own advice for changing a price later put old opening hours back | Rewritten: what else to change, and where |
| **Our own first repairs refused correct files.** They looked for a field by its name, and a client had named a part of the body "leg", like the leg of a journey | A name counts as a field only where a field can stand. A test gives the clients' own names in the examples the names of fields: 312 files, 93 of them failed before |

**After that, helpers attacked only dates, prices and phone numbers, in several rounds.** We first taught the pages more ways of writing them. That repaired some and broke others, each time. So the tool now also says how it read them, and a wrong reading can be corrected before the page goes out:

| Found | Now |
|---|---|
| Phone numbers with a (0), a bracket, a slash or opening hours beside them were dialled wrong | Of 600,000 numbers a script made up in the spellings of 60 countries, 99.2% are dialled right, 92.4% before. The tool lists the numbers a finished page calls |
| A note such as "Closed on Wednesday" closed the whole week, or a day it did not mean | Where the note leaves open which day it means, it closes nothing and the tool says so |
| The repair of that left a shop open at Christmas: "Closed until 6 January. On 7 January we are back." | Only the sentence with "closed" says for which days. More than 3,000 pairs of a note and a date, in 20 languages, were compared with the state before all these repairs |
| The price filter took one of two numbers ("£90, 5 days") without a word | The tool names the number that counts. `"cost"` beside the price settles it |
| A day the tool wrote for the owner could be read back as another day in some languages | Every such line is read back. If it does not come out right, the date is written as 2026-12-24 |

**What the other browsers and slow computers found, and Chrome on a fast computer did not:**

| Found | Now |
|---|---|
| **Letters came out tiny or giant for people who asked for less motion**, in four of the twelve ways and in every browser. The common rule `transition-duration: .01ms` keeps the old size for one more frame, and the script that fits the letters measured that | Repaired. The rule stands in very many websites, so `walk` now looks for it |
| **3D held up the page on computers without a graphics card:** about 2 seconds on GitHub's Windows and Linux computers, up to 17 on its Intel Macs | There the still picture stays. The page knows it after 0.5 to 2 seconds (measured on one computer with drawing in software, 10 openings) |
| **Safari never says that letters have arrived late.** It does not send the signal `loadingdone` that other browsers send. The size of big letters was then fitted to the wrong letters: a price was cut off, a wall of names was torn, a headline stayed at 86 px where 78 fit | Repaired in the ways and in the big headline. It was rare: we saw it in one run of pictures, and 80 openings of the old state in Safari's engine did not bring it back. The proof is a test that keeps the signal away. In Safari 27 the Arabic wall of names still came out smaller than it could be, before and after the repair (4 of 4 openings); we do not know why |
| On a very slow Mac the tool waited only 20 seconds for the still picture of a 3D thing, and the page came without it. The tool said so, but visitors without a graphics card see nothing else | It waits up to 90 seconds |
| A closed 3D product turned at 6 pictures a second, on a computer with a graphics card: it looked for covered parts all the time, although no names were shown | Looked for only while the names show: 145 a second closed, 125 while it opens |
| The room of "inside" went pale for 0.6 seconds when 3D took over from the drawing, in every browser | The drawing stays until the 3D is there |
| "Today": the note whose time it is went away for up to 15 seconds each minute for visitors in another time zone, if the page was drawn again in that moment | It stays |
| "Cases": the slide on the ruler left half a number, already in the first view | A number the slide touches goes away as a whole |
| 3D at rest turned blank when a slow computer lowered its sharpness | Drawn again at once |
| 3D that arrived after the page had given up on it would have shown an old choice | Thrown away, the still stays |
| A button in Safari was as high as two lines and lay under a slider | Repaired |

**What the builders of the trial sites found in the tools:**

| Found | Now |
|---|---|
| The picture for shared links, made once and used for months, showed "closed until 3 January" or today's date (three builders) | `kit share` looks at the page on three other days and hours, names the words that are gone then, and can leave them out (`--without`) or take another moment (`--now`). It takes a few seconds longer. What changes only once a year between those days can slip through |
| The icon was drawn inside the page, and the page's own rules spoiled it; on an empty page it came out tiny | Drawn apart from them. It fills its square on every page |
| The scroll story held its drawing once for every step: 554 KB with a large drawing (two builders) | It stands there once: 167 KB, and 42 instead of 134 KB over the network. A change in the drawing is now a change in every step |
| There was no way to see a page without its scripts | `try --no-scripts` |
| Nobody knew whether the clock of `--now` stands still | It runs on. The help says so |
| `text 2` called pages broken that fit their lines themselves | They get the chance to do so, except while a menu or a dialog is open |
| `walk` named links behind an open dialog, and labels that only screen readers get | Left out |
| `walk` missed a picture for shared links on a tool for staff | It says how such a page tells that it needs none |
| Nobody said that the bundled typefaces lack letters of Polish, Romanian, Turkish and other languages | The kit names them, measured from the files |

**Not repaired:** `detect` calls a blank in the middle of a sentence "cramped". That is decided inside the design engine, which is somebody else's program and is used unchanged. A note in the page silences one place: `<!-- impeccable-disable-next-line cramped-padding -->`.

**Five older scroll scenes of the kit** also waited only for `loadingdone` (instrument-dial-stage, scroll-turned-drum, through-the-openings, warp-jump, wordmark-under-strain). Their scroll positions could be a little off after late letters in Safari. They now listen for the start of the loading and wait for its end. In Safari's engine none of the five measured again before, and four do now. In warp-jump the engine gave no signal in three tries, although it does on a plain page; we do not know why. In Chrome and Firefox it measures again.

**Not tried:** a real phone. GitHub's computers draw 3D without a graphics card, so nothing here says how smooth it is on a phone. A screen reader read the pages only after 5.0.0 was out, see version 5.0.1 above. No native speaker has read the Arabic, German, French and Spanish words.

## Version 4.7.1: a check that could not look says so

At the end of a turn the skill opens the pages that changed. If no browser started or the time ran out, it said nothing, and that read like "no faults". It came out when the tests for version 4.6.1 were repeated on other computers: on Linux with an ARM chip 5 of 35 failed because the test computer did not let the browser start, and on a slow Mac 1 of 35, probably because the time was up.

- **Now it says so, once per session,** and names the pages nobody looked at and the reason. Findings on the other pages are still told.
- **Tried with** no browser, a browser that the system blocks, a page that never finishes loading, and a check that breaks off at once.
- **Once the test computer let the browser start,** all 35 passed on Linux with an ARM chip. It had no other fault there.
- **Where 4.7.1 was tested:** every test passes on Windows, on Linux with an Intel or AMD chip and on a Mac with an Intel chip. On Linux with an ARM chip the engine and all checks and reminders pass. On Macs with an Apple chip this version was not run, because GitHub had none free in two tries. The last tests there are those of 4.6.1.

## Version 4.7: the Chrome app on a simulated Android phone

Chrome 149 itself, on a simulated phone on GitHub's computers (Android 17, 412 px wide). The owner of this project agreed to Chrome's terms for this throwaway phone. No account was used. **It is still not a real phone.**

**What the address bar does.** With the bar the window is 782 px high here. Once someone scrolls down and it slides away, 862. CSS keeps two fixed sizes for this: `100svh` is always the small window, `100vh` and `100lvh` always the large one. Only `100dvh` and parts fixed to all four edges grow with the window. A page hears about it (`resize`) only when the bar is fully gone or fully back.

| Found | How many | Now |
|---|---|---|
| **A strip of the page under a pinned screen.** Scroll scenes were `100svh` high, so once the bar was gone they ended 80 px above the lower edge, and another colour or the next section showed there | 16 pages of the kit, and 17 more where the ground has the same colour, so nobody sees it | None. The pinned screens are as high as the large window |
| **The page template kept the small window.** Its script measures the height once, with the bar, and pinned parts took that value | 7 layouts of `architecture` when a phone is held sideways, and 1 section upright | The template also stores the large window (`--lvh100`), and pinned parts use it. On the phone all ten pages tried ended too early before, and all ten fill the window now |

**Two side effects of the repair were caught before publishing:** with taller screens, words at the foot of about 15 scenes would have slipped under the bar, and motions would have ended up to 80 px of scrolling after their scene lets go. The words keep the height of the bar as extra distance and stand where they stood, and the motion ends where the scene lets go.

**Tried again on the phone:** 65 pages with every scroll scene, each read at the same place with the bar and without it. None of the 32 pinned screens leaves a strip. On 53 pages nothing moves when the bar goes, on ten a motion was still finishing or a page header slid in as planned, and on one page the bar did not go away. Once, in one scene, Chrome itself took the large window for 942 px, more than the whole screen has. In about 270 further changes of the bar that did not happen again.

**On a computer nothing changed:** every scroll scene was compared with version 4.6 at eight moments of its scroll, and all 696 pages at three sizes. The only differences are motions that never stand still and the three captions of 4.6.1. On phones, the scan line of `twin-image-scanner` now waits a little higher, so that the bar does not cover it.

**Larger letters in Chrome:** the phone's own setting for larger text (tried up to 2 times) did not change these pages at all, unlike in the apps of version 4.6. Chrome has a text setting of its own, which was not tried.

**New in the checks:** `walk` now puts the bar away on phones and names every pinned screen that ends too early. It also finds pages whose script stores the small window. On 95 old pages it named 14 of the 16 with a strip, and on the repaired ones it gave no false alarm.

## Version 4.6: a simulated Android phone, and TalkBack

The finished pages and samples of the kit were opened on a simulated phone on GitHub's computers: Android 17, with the screen reader TalkBack 17. The page was shown in a small app of our own, with the part of Android that draws web pages inside apps. **This was not the Chrome app and not a real phone.** Chrome asks for its own terms to be accepted first, so its address bar, which slides away while scrolling, was not tried.

**What was fine:** the on-screen keyboard hides no form field, all date, time and select fields answer, no page moves sideways, and no button is dead.

| Found | How many | Now |
|---|---|---|
| **The opening is lower than its content.** Its last words or its button lie over the next section. Seen at 390×660, the height a phone leaves between its bars, on phones held sideways and on small laptops | At five low screen sizes, 169 cases where text or a picture did not fit | 7, all pictures that are cropped on purpose |
| **A scroll scene lower than its content on phones.** The whole next section disappeared behind it | 1 page (`panels-reproportion-on-arrival`) | Repaired |
| **Inside an app every letter gets larger,** headlines too, when the phone is set to larger text. Words as wide as the screen were cut off | 16 parts of the kit | These words measure the setting and stay whole. A few small lines still miss 6 to 9 px |
| **A finger got stuck** in a drawing area as large as the screen | 1 page (`hero-live-demo`) | Scrolls on |
| **A heading cell that is switched off on phones** moves all others: "22 m²" was read under "Loft suite" instead of "Fjord room", by TalkBack and by NVDA | 5 tables, and a comparison with no headings at all | Read under the right name |
| **Group names in a table** ("Usage", "Security") were read before every single value by NVDA | 2 tables | Only the plan's name: "Team, 1 million" |
| **A label on a box without a role:** NVDA leaves the label out, TalkBack said only the label and left up to eight texts out | 37 boxes on 16 pages | On the ten pages tried again, TalkBack says every text |

**How much TalkBack reads:** 52 pages, one swipe at a time. On 43 it said every text. On four it left out texts in labeled boxes or one hidden link, three long pages ran into the limit of 160 swipes, it stopped early on the long overview `craft/index.html`, and it did not enter `effects/gallery.html`. The cures from version 4.3.1 for words that run together work in TalkBack too.

**Before against after:** all 696 pages of the kit at three sizes. Openings that did not fit have grown, and everything else kept its look, except for the rows that are shaded in one table.

**New in the checks:** `walk` now names every fault in this table by itself, on phones and wide screens, and also a button whose words stick out. The sure ones are in `check` too. Tried on all 696 pages: no wrong alarm for headings, groups, fingers, buttons and sections that overlap. For low screens and larger letters it points to about 20 pages, most of the places moving or cropped on purpose, so there it only asks for a look.

**4.6.1:** in `motion/moves.html` three captions stood white on a white building, a yellow wall and a blue one. They are dark now and stand on the calm upper part of the photos. The checks do not measure text on photos, so only a look shows this.

## Version 4.5.1: more headings without gaps

The note under each of the 30 before-and-after examples was a third-level title right below the page title. It is a second-level one now. The titles in eleven drawn windows on nine pages are no longer headings. Old and new were compared on these 39 pages at two sizes: they look the same.

A screen reader still meets a gap on 28 sample pages. Those are the examples that are bad on purpose, a few finished ones beside them, and single parts whose title belongs below a section title on a real page.

## Version 4.5: both checks on every system

There are two automatic checks. One reads the code by about 60 rules, with the design engine of impeccable. The other opens the finished page in a hidden browser. Windows had only the first, Mac and Linux only the second. Now both run everywhere. On a Mac or Linux the engine is one file that Claude may fetch only after the user said yes.

**Do they find the same things?** No. Twelve finished pages from earlier tests, two of them versions of the same page:

| | The engine reads the code | The page is opened |
|---|---|---|
| Pages with a finding | 6 of 12 | 12 of 12 |
| What it was | Tight padding, tight lines, a dark glow | Words a screen reader runs together (all 12), pale text (2), a label that gets lost (1) |

No fault was named by both. Most of these pages were built before the skill knew about words that run together. The engine's padding findings can be false when it reads only the code.

| Tried on GitHub's computers | Result |
|---|---|
| All tools, reminders and both checks, with the fetched engine | Every test passes on Windows, on Linux with an Intel or AMD chip, and on Macs with an Intel and with an Apple chip (macOS 15). On Linux with an ARM chip the engine and all checks and reminders pass; the other tools were not run there |
| Live editing from picking an element to keeping a version | All ten steps work on Windows, on Linux and on both kinds of Mac |
| A download that brings a different file, or breaks off | Refused, and nothing is left behind |
| Alpine Linux, a very small system | The engine is fetched and starts |
| A container, not as the administrator | Opening pages failed at first, because the browser may not use its sandbox there. Repaired for the skill's own tools. The engine's `shot` and `detect` still need a browser whose sandbox works |
| A Linux that forbids the browser its sandbox | The skill only showed a line that explained nothing. Now it says what is wrong and what helps |

**Does Claude really ask first?** Tried with a helper that played a session on Linux, with a copy of the skill that could not download anything. It finished the work, then asked, and named the file, its source, its size and its place. "Not sure, maybe" did not count as a yes. After a clear yes it ran the one intended command. That is one conversation, not a proof.

**What it costs on Windows:** nothing in a turn without a changed page. With one, the end of the turn takes about 1.5 to 5 seconds longer.

## Version 4.4.2: headings without gaps

The titles in the kit's page footers skipped a heading level, so every page built with that footer did too. Someone who moves through a page by its headings would wonder what is missing. 128 titles on 69 pages went one level up, and the titles in four drawn app windows are no longer headings. Old and new were compared on 73 pages at two sizes: the footers look exactly the same, and in the drawn windows only two small settings were missing, which were put back. 63 of the kit's pages still skipped a level in drawn windows and in their notes; 4.5.1 repaired a part of them.

## Version 4.4.1: contrast on wide screens

White words on an orange button had slipped through `walk`, because it did not measure contrast at all, and the short check did so only at phone width. Now `walk` measures it at every size, and the short check at phone and desktop width. The button itself had been repaired in 4.4.

| Tried | Result |
|---|---|
| `walk` at 1440 px on 696 pages of the kit | 7 pages were named. One was a false alarm: the page dims everything but the picture in focus, and the check had left the focus there. It now takes the focus away first |
| "Skip to content" over a photo | **White on white.** Anyone using the Tab key saw an empty box. This was in one kind of page, full-screen photos with statements over them. Repaired in the shared stylesheet, and both checks now look at this link on purpose |
| The finished example of a product window | On phones the details lay over the table, text on text. It now drops the details first and the navigation next |
| White text on three more oranges, and a gray on paper | They had 3.8 to 4.4:1 and need 4.5. Now at least 4.8:1 |
| A page whose files lie outside the folder the check was started in | The short check called those files missing, although they exist. It now says to start it from the project folder |
| Chrome on the Mac | Closed by itself once during a test. In 200 further tries it did not, so the cause is not known |

What it cannot see: text on photos, gradients and drawn layers, and colors that only show under the mouse.

## Version 4.4: checks on Mac and Linux, and two more screen readers

Until now a page was checked by itself on Windows only, because the design engine in this skill is a Windows program. Mac and Linux now have a check of their own. It opens each finished page in a hidden browser at the end of a turn and names plain faults: sideways scroll, pale text, content that never appears, clicks without a keyboard way, words and labels a screen reader loses, scripts and files that fail. It looks for far less than the engine's 60 rules and says nothing about taste.

| Tried | Result |
|---|---|
| All tools, reminders and the new check on Windows, macOS (Intel) and Linux, on GitHub's computers | Every test passes on all three |
| The new check on 712 pages: the kit, finished pages and a few test pages | The first draft was useless: it complained about nearly nine pages in ten, mostly wrongly. Now 685 are silent. The rest are workshop pages, examples meant to be bad, and real faults in finished pages of earlier tests |
| Time | 1 to 2 seconds for most pages, 18 for the heaviest. After 12 seconds no further page is opened |
| Live editing on another computer with Windows | All ten steps worked, from picking an element to keeping a version |

**It found real faults in the kit too.** In one opening the header was dark on dark and could not be read at all, on every screen size. A page of photo credits turned unreadable in the evening, because its ground follows the time of day. Text was too pale in about 15 sample pages, and 8 were too wide for a 320 px phone. All repaired.

**Screen readers.** The repairs in 4.3.1 were made for NVDA. Do they do harm elsewhere?

| Screen reader | Result |
|---|---|
| VoiceOver on a Mac, in Safari's engine | Read 40 repaired pages before and after. 32 sounded the same word for word, the other eight differed in small things such as a running counter. No repair took anything away. In the comparison tables it now says "Not included, column 2 of 5" in one stop, where it needed three |
| Orca on Linux, in Firefox | Read six pages correctly. In one big scene it had run two words together, "publicroom". With the repair it does not |
| NVDA on Windows, 45 small cases about labels | A sign or number in a plain `span` or `div` loses its label: a dash labelled "Not included" is read as a dash. Five comparison tables in the kit had this in 32 places. Now NVDA says "Not included" there, and `walk` looks for it |

## Version 4.3.1: read aloud by a screen reader

NVDA, a screen reader for Windows, read about 160 pages aloud in Chrome: parts of the kit and finished pages. What it said was written down and compared with the text on the page. It said nearly everything, but it showed four faults that nobody can see:

| Fault | Before | Now |
|---|---|---|
| Words that only the layout keeps apart were read as one, "On Saturday we're shutand the sander's gone" | 138 of the kit's 696 pages. A second kind, in nested boxes and table headings, on 42 | none |
| Big scroll scenes switched text off until the visitor had scrolled to it. A screen reader and the Tab key could miss it | 28 of 54 scenes, and labels in one more | none |
| A sentence that appears word by word was read as "blank" when it stood in a paragraph | the scripts that split text allowed it | repaired |
| A heading's name was put together without a space, "public roomhas" | one scene, and three more scripts that could do it | repaired |

"None" means that the skill's own check finds none on any of the 696 pages, on a wide and on a phone screen. The check follows about 400 small test cases that NVDA read. NVDA itself read only some of the pages again after the repair. Apart from one list that sits one pixel lower on a phone, no text visibly moved.

The Tab key was tried on 59 pages with moving parts, about 490 links, in Chrome, Firefox and Safari's engine. It reached every link.

`walk` now looks for all four faults, without needing a screen reader. Nine of the eleven finished pages had words that ran together, so this concerns ordinary websites too.

## Version 4.3: other systems and browsers

Until 4.2 everything had been tried on Windows and in Chrome only. For 4.3 it ran on GitHub's computers with Windows, macOS and Linux, in other browsers, and every page of the kit was scrolled from top to bottom as a visitor would. No judges here: this is about what works.

| Tried | Result |
|---|---|
| All tools and reminders on Windows, macOS and Linux | On a Mac, `palette` and `contrast` printed nothing at all. Repaired. Now every test passes on all three |
| Eleven finished pages in Firefox, Safari on a Mac and Safari on a simulated iPhone | They look as in Chrome, with two faults: in Firefox a bus covered part of a hotel, and on the iPhone a drop-down was much lower than the buttons beside it. A field for a date, a time or a month has the same trouble there: 31 px high, whatever the page asks for |
| The skill's own drawing parts | Right in Chrome, Firefox and on the iPhone. In Safari on a Mac they could not be judged, because GitHub's Macs have no graphics card. Without one, a part now steps aside instead of stopping the page's script |
| The kit, about 700 pages, in Firefox, before and after the repairs | No faults of its own. The second time, five 3D pages could not be judged, because that computer had no graphics card |
| The kit in Safari's engine | Several 3D objects (a cup, a lamp, a globe, a wheel) stayed empty, one row of articles never appeared, a reel and a menu started wrongly, and in 18 pages photos ran into each other. Repaired and tried again |
| Every page of the kit while scrolling, 770 in all | In two pages the last line never appeared, because its fade-in waits for a height that the end of a page never reaches. The file behind it is used by many parts and is repaired. In one example page the icon in a button was six times too large on phones |
| The openings (first screens that move) with the Tab key | Tab skipped the text of the next section and its link. Now it reaches them, and the page moves along |

**The most important find concerns every website, not only this kit.** Safari can run a page's scripts before the stylesheets have arrived. A script that measures something then gets 0, and parts that wait for a scroll can stay invisible for good. Chrome waits, so nobody notices there. One line in the head of the page prevents it.

`walk` now looks for the four things that Safari showed differently, without needing Safari. On the old kit it named all 18 pages with photos that ran into each other, and no others. On the eleven finished pages it named only the drop-down seen on the iPhone.

**The tools themselves had a blind spot.** Some pages keep still for a test browser, and the kit's motion file does so too. `try` and `walk` came as a test browser, so on such pages they saw the finished picture and not what a visitor gets. Now they come as a normal browser.

**Known at the time, repaired in 4.3.1:** many of the kit's big scroll scenes switched some text off until the visitor had scrolled to it.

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
- Version 4.3 was not compared by judges. The iPhone was Apple's simulator, not a phone in a hand, and the kit was tried in Safari's engine, not in the Safari app. Versions 4.4 to 4.7 were not compared by judges either. The Android phone was simulated too. Screen readers were run by a script: NVDA with Chrome, VoiceOver with Safari's engine (not Safari itself, and not on an iPhone), Orca with Firefox, and TalkBack with the part of Android that draws web pages inside apps. JAWS was not tried, and nobody who relies on a screen reader has used the pages. macOS 26 was tried with all tools, the pages and the design engine, but not with the reminders and checks that run by themselves, because GitHub had no computer free for that.
- Except in the rounds with jobs written by others, the jobs and the judges' tasks were written by the same Claude that wrote the guides. In the first round of version 3.5, one judge of the music school and one of the costume cellar were told to find out how the client's own data gets in, which the new guide teaches. Both named it as a deciding point. The other two judges of these jobs were not told that and also put version 3.5 first.
- Each page was built once, except in the last round. There, the same version made pages that a judge graded 8.5 and 6. So a single result says little.
- The judges are Claude, not real visitors or clients.
- Builders could see folder names that hint at a comparison. Judges were not told which page came from where.
- impeccable asks about usage data before one of its design steps. Nobody could answer that during the test, so its builders did that step by hand.
- An earlier version of this page reported 2 of 2 against taste-skill. Its builder had been given an incomplete copy, without the skill's scripts and components, so that result was removed. Since then the complete skill was used.
