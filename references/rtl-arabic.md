# Arabic and right-to-left

For Arabic, Hebrew, Persian and Urdu. Tested in Edge 159, December 2026. Fonts: [typefaces.md](typefaces.md).

## Design it in Arabic

- **Write the Arabic headline first and compose from it.** Arabic runs along one joined line, with dots and tails on both sides. Give that line a job: a horizon, a shelf, the edge of a color or a photo, with the tails of و ع ي crossing it.
- **Size headlines per language and face.** In Reem Kufi «نغوص في ينبع» is 5em wide and "We dive Yanbu" 6.8em. In Cairo both are 6.3em.
- **Break by meaning.** Start a line with the preposition (في، من، على). Never split a noun from the noun that completes it (مواعيد / الرحلات). Keep short units with their number, or م, ص and ر.س drop to a line alone.
- **Emphasize** with weight, size, color or a second face. There are no italics or capitals, so a tracked capital label becomes medium weight in a quieter color.
- **An Arabic wordmark** is set in a face, or built from one line of constant width: [letters from the subject](typefaces.md#letters-from-the-subject). Outlines drawn freely by hand read as a scribble.
- **Kashida** (ـ) can stretch one word of a display line in a flat kufi face: ينبـــع. Never inside لا, and never in stored text, where it breaks matching.

## Type

**Headline line height depends on the face.** At weight 700 these values keep even the worst letters apart: Beiruti 1.2; Lalezar, Tajawal, El Messiri, Mada 1.3; Fustat, Kufam, Rubik, Rakkas, Reem Kufi, IBM Plex Sans Arabic 1.4; Cairo, Readex Pro, Noto Kufi, Alan Sans, Changa, Marhey, Baloo Bhaijaan 2, Almarai 1.5; Amiri, Google Sans 1.6; Alexandria 1.7. Weight 900 needs up to 0.1 more, full vowel marks 0.4 to 0.8. Real words often allow 0.1 to 0.2 less, so look.

```css
/* Safari still tracks Arabic and pulls the letters apart (WebKit bug 195745). Chrome, Edge and
   Firefox 148 do not, so your screenshot will look fine. Hence !important. word-spacing is safe. */
:lang(ar) { letter-spacing: 0 !important; font-synthesis: none; }
[lang|="ar"] { line-height: 1.7; --head: 1.4; }
h1, h2, h3 { line-height: var(--head, 1.1); } /* a variable, so a drawn headline can set its own */
:lang(ar) a { text-underline-offset: .3em; text-decoration-thickness: 1px; } /* clears the dots */
```

- `font-synthesis: none` stops slanting, and fake bold on one-weight faces such as Lalezar.
- **Tails hang outside the line box.** Anything that clips cuts them: at line height 1.3, gradient text turned في into فى. Add `padding-block: .25em` to gradient text and masked reveals, and give clamped text a looser line height.
- **Letters join across tags.** `<span>المبلغ</span><span>بعد</span>` with no space between draws one joined word, and a margin or padding tears it open. JSX does this easily. Add a space or use flex with `gap`.
- Animate words or lines, never letters. Avoid drop caps, `text-align: justify` (it only opens gaps) and `text-box: trim-both cap alphabetic` (tails land on the next line).
- **Line length:** `65ch` holds 75 to 97 Arabic characters. Use about `30em`.
- **Latin beside Arabic.** Put the Latin face first in the stack. Most Arabic fonts carry their own Latin, so a partner listed second never appears. The first face also draws spaces, digits and brackets. Latin often looks too big next to Arabic, so shrink it:

```css
@font-face { font-family: "Latin Fit"; src: url(your-latin.woff2) format("woff2"); font-weight: 400 900; size-adjust: 88%; }
:root { --display: "Latin Fit", "Your Arabic Face", sans-serif; }
```

## What flips

Set `lang` and `dir` on `<html>`. Logical properties, flex, grid, `<progress>` and `<input type="range">`, arrow keys included, then flip by themselves.

- **Flip:** back and forward arrows, breadcrumbs, steppers, custom progress and slider fills, carousels, drawer edges, icons of text or lists.
- **Keep:** logos, photos, checkmarks, clocks, media controls, the order of digits. For charts over time there is no clear rule: do what the readers' other tools do.

"Next" sits on the left and points left. Typed ‹ › mirror by themselves in Arabic text, → ← do not. Transforms, `transform-origin`, `clip-path`, gradients, background and object positions and shadow offsets are physical. Drive them from one variable:

```css
:root, [dir="ltr"] { --dir: 1; }
[dir="rtl"] { --dir: -1; }
.icon-forward { scale: var(--dir) 1; }
.fill { transform: scaleX(var(--v)); transform-origin: calc(50% - 50% * var(--dir)) 50%; }
.panel[data-closed] { transform: translateX(calc(100% * var(--dir))); } /* end edge; for the start edge, times -1 */
```

- With `inset: 0` and a set width the right side wins, and `left` does nothing. Something placed by script, such as a pin or a tooltip, needs `right: auto` too.
- Center with `left: 50%` and `translateX(-50%)`. With `inset-inline-start: 50%` the box lands beside the middle.
- `scrollLeft` starts at 0 and goes negative: `scrollBy({ left: step * dir })`.
- `left: -9999px` makes a right-to-left page 10,000 px wide. Hide text with a 1 px box and `clip-path: inset(50%)`, and give the box `::before, ::after { content: " " }`, or a screen reader glues it to the word beside it.
- SVG text runs left from its `x`, so chart labels vanish. Set `svg text { direction: ltr; unicode-bidi: plaintext; }`. Without `plaintext`, «15 ديسمبر» reads as «ديسمبر 15».

## Mixed directions

- **A number that looks right alone breaks after an Arabic word.** `050-123-4567` becomes `4567-123-050`, and `2026-12-22` becomes `22-12-2026`. `+966 50 123 4567` and `@yanbu` (`yanbu@`) break even alone. Wrap phones, dates, codes, handles, percentages and Latin names in `<bdi>` with `white-space: nowrap`. It needs no `dir`.
- **With the digits ٠١٢ that is not enough.** Each group is laid out from the right: ٠١٠٠ ٥٥٥ ٠١٤٢ stands on the screen as ٠١٤٢ ٥٥٥ ٠١٠٠, in `<bdi>` and with `dir="ltr"` too, and people dial a wrong number. Join the groups with no-break spaces (`&nbsp;`), or set `direction: ltr; unicode-bidi: isolate-override` on the number, which also holds for hyphens and `+`. `design-craft walk` reports phone numbers whose digits have changed places.
- **Not ranges.** Arabic reads them from the right, but `<bdi>` or a bare `9:00-17:00` puts the start on the left. Write «من 9:00 إلى 17:00».
- Where tags are impossible (`<title>`, `<option>`, notifications), use U+2066 before and U+2069 after.
- **Tables:** align figures with `text-align: right` in both directions; `end` misaligns the units. Put direction on a `<bdi>` inside the cell, not on the `<td>`, or the column shifts.
- **Truncated English in an Arabic page loses its beginning.** Give the name `dir="auto"` with `text-align: right`.
- **Comments with several paragraphs:** `unicode-bidi: plaintext`, so each takes its own direction.
- A foreign passage of three lines or more aligns to its own language. Shorter text and lists stay on the page's side.

## Forms

- **Fields cut off the dots under ي,** so علي reads as على. Seen in Edge with Readex Pro, Alexandria, Almarai, Rubik and Google Sans. Set `input, textarea, select { line-height: 1.7 }`, 1.9 for Alexandria. A native `select` ignores that until it also has `appearance: none` and your own arrow; otherwise give it the system font.
- Phone, email, link and card fields: `dir="ltr"`, with `text-align: right` on the Arabic page. Code boxes: `dir="ltr"` on the group, or the digits run backwards, and `justify-content: flex-end`, or they sit far from the label.
- An empty `dir="auto"` field starts on the left. Give it `placeholder=" "` and `[dir="rtl"] [dir="auto"]:placeholder-shown { direction: rtl; }`.
- `type="number"` ignores ٠١٢ in an English browser, so use `inputmode="numeric"`. `\d` rejects them. Convert first: `s.replace(/[٠-٩۰-۹]/g, c => c.charCodeAt(0) & 15)`.
- `<input type="date">` follows the browser's language, not the page's. Saudi weeks start on Sunday; the weekend is Friday and Saturday.

## Numbers and dates

- **Spell out the locale.** Plain `ar-SA` prints ٠١٢, and its calendar changed from Hijri to Gregorian in browsers from about 2025, so older phones show another date. Use `ar-SA-u-ca-gregory-nu-latn` or `ar-SA-u-ca-islamic-umalqura-nu-latn`. Follow the product on digits. In ٣٠٠ the zeros are only dots, so a big price loses its size.
- **Write the month as a word.** The short numeric date from `Intl` reads from the right, a typed one from the left.
- **Money:** `Intl` prints ر.س. or SAR, never the new riyal sign. For the sign see [store-saudi.md](store-saudi.md#the-riyal-sign).
- **The noun changes with the number.** «باقي 80 ريال» is a mistake readers notice.

| Number | `Intl.PluralRules('ar')` | Masculine | Feminine |
|---|---|---|---|
| 1 | `one` | ريال واحد | رحلة واحدة |
| 2 | `two` | ريالان | رحلتان |
| 3 to 10 | `few` | 3 ريالات | 3 رحلات |
| 11 to 99 | `many` | 80 ريالًا | 80 رحلة |
| 100, 101, 102, 1000, decimals | `other` | 100 ريال | 100 رحلة |

After 100 the last two digits decide: 103 ريالات، 180 ريالًا. As an object or after a preposition the dual is ريالين، رحلتين. For zero write لا توجد رحلات.

```js
const k = new Intl.PluralRules('ar').select(n);
const text = ['zero', 'one', 'two'].includes(k) ? forms[k] : `${nf.format(n)}\u00a0${forms[k] ?? forms.other}`;
```

To avoid the problem, take the number out of the sentence: «المتبقي: 80 ر.س»، «عدد الرحلات: 3».

## Wording

- **Controls take verbal nouns:** حفظ، إرسال، إضافة إلى السلة. They address no gender, and يمكنك with a verbal noun is neutral too. Keep the imperative (احجز رحلتك) for a marketing invitation. Never mix the two in one group.
- **Gender:** ـك and the past ـت are written the same for everyone (طلبك، هل نسيت كلمة المرور؟). Imperatives and present verbs default to masculine, so reword: «هل تريد الحذف؟» becomes «حذف العنوان؟».

| Translated | Natural |
|---|---|
| قم بإدخال رقم الجوال | رقم الجوال as a label, or أدخل رقم الجوال |
| العنوان الخاص بك | عنوانك |
| تم الحفظ بنجاح | حُفظت التغييرات |
| جاري التحميل | جارٍ التحميل |
| إلغاء beside إلغاء الحجز | رجوع beside إلغاء الحجز |
| عرض (also means "offer") | التفاصيل |

- **Spelling:** no hamza in اضغط، اختر، الاسم، اشتراك; hamza in إضافة، إلغاء، إرسال. Punctuation is ، ؛ ؟ and « ».
- **Templates:** و joins the next word: `${a} و${b}`. Before a variable write «إلى», not ل, which turns الرياض into للرياض.
- **Language switch:** "English" or «العربية», with its own `lang`, opening the same page.

## Persian, Urdu and search

Add `fa` and `ur` to the selectors under Type. Never strip the zero-width non-joiner. In search, match ي with ی and ى, ك with ک, ة with ه, أ إ آ with ا, and all digit sets.

## Check

Look for clipped dots, touching lines, wrong-way arrows, and numbers after Arabic words. Say what still needs Safari or a native reader.
