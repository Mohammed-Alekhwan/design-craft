# Typefaces: faces with a point of view

A shortlist to choose from when a page needs a typeface. Every face here is free on Google Fonts, was looked at in use, and has the weights and languages noted (checked December 2026). A brand's own typeface always wins.

**How to choose**

1. Say in words what the lettering should feel like, using the subject's physical world: a stamped crate, a pharmacy label, a school atlas.
2. Pick two faces from the matching groups. Set the page's **real headline** in both, at real size. Keep the better one.
3. Check the characters you need: Arabic, Vietnamese, currency signs. `tabular-nums` does nothing in DM Sans, Poppins, Wix Madefor Text, Big Shoulders, Readex Pro, Almarai, Tajawal and Reem Kufi. Prices in Young Serif, Vollkorn, Alegreya and Texturina need `lining-nums`.
4. Use extremes. A display face at weight 800 or width 125 says something; the same face at 600 says nothing.
5. Do not land on a heavy plain sans every time. Very different subjects then share one voice.

Faces everyone reaches for first, so they no longer say anything on their own: Inter, Space Grotesk, Playfair Display, Fraunces, Instrument Serif, DM Sans, DM Serif, Outfit, Plus Jakarta Sans, Syne, Cormorant, Lora, Bricolage Grotesque, Poppins, Montserrat. Use one when the brand already does.

## Latin

**Wide and heavy** (signs, freight, sport): Special Gothic Expanded One, Unbounded 200 to 900, Krona One, Dela Gothic One (also Cyrillic and Greek), Bowlby One. Archivo, Mona Sans and Hubot Sans go wide with `font-stretch: 125%`.

**Tall and condensed** (timetables, posters, big prices): Big Shoulders 100 to 900, Special Gothic Condensed One, League Gothic, Antonio, Sofia Sans Extra Condensed (Cyrillic, Greek, italics), Saira Extra Condensed, Six Caps for one very large line. They read small, so set them big.

**Plain, with character** (most product and company pages): Schibsted Grotesk 400 to 900, Hanken Grotesk, Host Grotesk, Familjen Grotesk, Radio Canada Big, Funnel Display, Parkinsans, TASA Orbiter, Ancizar Sans, Faculty Glyphic (flared, one weight).

**One family that does everything by width and weight:** Archivo (width 62 to 125), Mona Sans (75 to 125), Anybody (50 to 150), Roboto Flex (25 to 151), Special Gothic (75 to 125), Roboto Serif (50 to 150). Ask for the `wdth` axis in the link, or the width will not change. Same for `opsz` in Literata, Source Serif 4 and Roboto Flex: without it a headline gets the shapes drawn for 14 px.

**Slab** (print, workshop, packaging): Hepta Slab, Rokkitt, Aleo, Bitter, Besley, Caprasimo (one soft, heavy weight).

**Serif with weight** (editorial without the thin elegant cliché): Young Serif, Gloock, Piazzolla 100 to 900, Petrona, Eczar 400 to 800, Vollkorn, Alegreya, Ancizar Serif, Rozha One, Yeseva One. Libre Caslon Condensed for narrow columns.

**Long reading:** Literata, Source Serif 4, Roboto Serif, Vollkorn, Brygada 1918.

**Soft and round:** Gabarito 400 to 900, Tilt Warp, Bagel Fat One, Shantell Sans (informal, legible), Savate.

**Built or marked** (one line only): Big Shoulders Stencil, Allerta Stencil, Stardos Stencil, Doto (dots), Sixtyfour (screen lines), Tilt Neon, Grenze Gotisch, Limelight, Texturina.

**Handwriting:** Kalam, Shantell Sans, Story Script. Never for body text.

**Working interfaces:** the system font stack first. Then Geist, Public Sans, Schibsted Grotesk, Hanken Grotesk, Onest and Wix Madefor Text (Cyrillic), Atkinson Hyperlegible Next (made for low vision), Sofia Sans with its Condensed widths for dense tables.

**Numbers and code:** Martian Mono, Red Hat Mono, Sometype Mono, Azeret Mono, Chivo Mono.

## Arabic

"Small" means beside other faces at the same `font-size`. Enlarge those, or the page looks shrunken.

| Voice | Faces | Notes |
|---|---|---|
| Interface and body | IBM Plex Sans Arabic, Noto Sans Arabic (also condensed), Readex Pro, Vazirmatn, Estedad, Almarai, Google Sans | Clear at 16 px |
| Common everywhere | Cairo, Tajawal, Almarai | Fine for body, forgettable as a headline |
| Heavy modern headline | Alexandria 100 to 900, Kufam 400 to 900, Alan Sans 300 to 900, Noto Kufi Arabic, Rubik 300 to 900 | Run wide and strong |
| Drawn kufi with character | Reem Kufi, Fustat, Mada, Changa, Beiruti, El Messiri, Firjar (width 75 to 125) | Beiruti is compact and draws small |
| Poster, sign, pack | Lalezar, Rakkas, Badeen Display, Oi, Blaka, Jomhuria | One weight, one line. Lalezar, Rakkas and Jomhuria draw small: enlarge by 20 to 50%. Rakkas draws ح ج خ at the start of a joined group almost like ص, so not for حلويات or إحنا |
| Warm and informal | Marhey 300 to 700, Lemonada (slanted), Playpen Sans Arabic, Baloo Bhaijaan 2 | Gifts, food, children |
| Pen and book | Amiri, Aref Ruqaa, Scheherazade New, Noto Naskh Arabic, Alyamama 300 to 900, Mirza | Body text needs line height near 1.9 |
| Compact book | Markazi Text, Katibeh, Harmattan, Lateef | Draw small: enlarge by 15 to 35% |
| Hanging script | Gulzar, Noto Nastaliq Urdu | Urdu. Needs line height of 2.2 or more |
| Pixel or grid | Handjet 100 to 900 | Boards and screens |

- **Headline line height** differs per face: [measured values](rtl-arabic.md#type).
- **Reem Kufi, Beiruti and Lalezar** have narrow word spaces. Add `word-spacing: .08em`, unless a Latin face comes first and draws them.
- **Form fields** cut off the dots of ي in several of these faces: [the fix](rtl-arabic.md#forms).
- **Digits in prices, hours and phone numbers:** in many faces ٢ is nearly a mirrored ٦. **Clear:** Noto Sans Arabic, Vazirmatn, IBM Plex Sans Arabic, Estedad, Kufam, Alan Sans, Changa, Amiri. **Easily confused:** every other face in the first four rows, and Marhey. **Playpen Sans Arabic** draws ٣ with one notch, so ٣٠٠ reads as 200. To borrow only the digits, load the clear face with `&text=%D9%A0%D9%A1%D9%A2%D9%A3%D9%A4%D9%A5%D9%A6%D9%A7%D9%A8%D9%A9` in a link of its own (it cuts every family in the link) and name it first in `font-family`. Zain and Badeen Display draw ٢٤ as 24.
- **Columns of ٠١٢** line up in Noto Sans Arabic, Noto Kufi, Amiri, Mada and Reem Kufi, and with `tabular-nums` in Vazirmatn, Estedad, Fustat and Google Sans. In the other faces of the first four rows they never do.
- **Colored fonts:** Cairo Play and Reem Kufi Fun carry their own colors.
- **Same family for both scripts** avoids mismatched weights: Alexandria, Readex Pro, IBM Plex Sans Arabic, Rubik, Kufam, Estedad, Alan Sans, Fustat, Marhey.
- **Pairs that share a tone:** Hanken Grotesk with Reem Kufi; Gabarito with Lalezar; Archivo at width 125 with Alexandria; Vollkorn with Amiri; Sofia Sans Condensed with Beiruti; Schibsted Grotesk with Kufam. Put the Latin face first: [why](rtl-arabic.md#type).

**Hebrew:** Noto Sans Hebrew (width 62.5 to 100) and Rubik.

## Loading

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&display=swap">
```

- **Ask for ranges the family has.** `62..100` fails for Noto Sans Arabic and Hebrew (they start at 62.5), and any range fails for static families such as Tajawal. Next to a good family in the same link, the bad one is dropped without an error. So is a missing weight in a list.
- **Confirm it arrived.** `document.fonts.check()` answers `true` even for a font that does not exist. List what really loaded: `[...document.fonts].filter(f => f.status === 'loaded').map(f => f.family + ' ' + f.weight)`.
- For production, host the files with the site (`next/font`, or a downloaded subset). The fallback size that `next/font` computes comes from Latin text and is wrong for Arabic: [performance.md](performance.md#font-swap).

## Letters from the subject

For a short name or one display word, up to about eight letters. In a blind test, both judges named such lettering (wheels as the two dots of ي, an open book as the shadda) among the reasons for their first place. It only works when it is strict:

- **One line, one width,** about a fifth of the tallest letter, with round ends and joints. Never draw outlines.
- **One baseline and three heights:** tall (ا ل l d), ring (ف ق م و o p), tooth (ب ت ن). The same circle for every ring, the same depth and corner for every bowl.
- **Only straight lines and quarter curves.** A free curve looks like a mistake next to them.
- **Replace the marks, not the letters:** a dot, a shadda, the dot of i, the hole of an o. The object keeps the size and place of the mark. One kind of object is enough.
- **Test it small.** At 120 px wide the word must still read at once. If you are not sure of a letter's shape, such as ه ع ح in the middle of a word, use a typeface.

```html
<h1><span class="visually-hidden">نبات</span>
<svg viewBox="0 0 700 420" aria-hidden="true">
  <defs><path id="leaf" d="M0 30C-28 10-24-22 0-36 24-22 28 10 0 30Z"/></defs>
  <g fill="none" stroke="currentColor" stroke-width="44" stroke-linecap="round" stroke-linejoin="round">
    <path d="M660 220V300H450V100M555 220V300"/>                          <!-- نبا: tooth, tooth, tall -->
    <path d="M350 220V256Q350 300 306 300H84Q40 300 40 256V220"/>         <!-- ت: a bowl -->
  </g>
  <g fill="#2f8f4e"><use href="#leaf" x="660" y="138"/><use href="#leaf" x="555" y="380"/>
    <use href="#leaf" transform="translate(166 206) rotate(-24)"/><use href="#leaf" transform="translate(224 206) rotate(24)"/></g>
</svg></h1>
```

Latin letters come from the same parts: l is `M40 40V210Q40 250 80 250`, o a circle of radius 65 on the same baseline, and p that circle with a stem. Leave room at the bottom for what hangs below the line.
