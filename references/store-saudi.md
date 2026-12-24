# Selling in Saudi Arabia

What a store there needs on top of [store.md](store.md). Checked in December 2026.

Write Arabic first. Amounts in sentences change the noun: [rtl-arabic.md](rtl-arabic.md#numbers-and-dates).

## The riyal sign

Rules from the Saudi Central Bank: left of the number with a space, also in Arabic; left of the minus sign; as tall as the digits; clear space of a third of its height; proportions unchanged. It gives no minimum size.

- The character is U+20C1, new in Unicode 17 (September 2025). Updated Windows 11 draws it, but of 20 Google fonts checked in December 2026 only Roboto and Noto Naskh Arabic have it, and older devices show an empty box. `﷼` is a different sign.
- `Intl.NumberFormat` still prints `ر.س.` after the number in Arabic and `SAR` in English, so format only the number with it.
- Never draw the sign from memory. Get the SVG from sama.gov.sa (Currency, Saudi Riyal Symbol, Guideline) and remove its fixed fill. Until then write `SAR` or `ر.س`.

```html
<!-- Once per page. The hidden attribute does not hide an svg. -->
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="riyal" viewBox="0 0 1124.14 1256.39"><!-- official paths --></symbol>
</svg>

<bdi class="price" dir="ltr"><svg class="riyal" aria-hidden="true"><use href="#riyal"/></svg><span class="vh">ريال</span>&nbsp;247.50</bdi>
```

```css
.price { white-space: nowrap; font-variant-numeric: tabular-nums; }
.riyal { inline-size: .64em; block-size: .72em; inline-size: .895cap; block-size: 1cap; fill: currentColor; }
.vh { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
/* A row of products that scrolls sideways needs position: relative. Without it these words count for the page, and on a phone it gets as wide as the row. */
.vh::before, .vh::after { content: " "; }   /* or a screen reader glues it to the word beside it */
```

`dir="ltr"` keeps the sign and a minus on the left. Without it, `−25` shows as `25−` in Arabic. The hidden word is read aloud and copied with the price. The `&nbsp;` must stay outside it, or the space disappears.

## Address and payment

- Carriers must refuse parcels without a national address since January 2026. Ask for the short address, four letters and four digits (`ABCD1234`), with city and postal code. Say where to find it: Absher, Tawakkalna or Saudi Post. It has no `autocomplete` token; the city is `address-level2`.
- Show only payment methods the store has activated. For installments, use the provider's own text and widget. Stores may not add a fee for them (Saudi Central Bank).

## Room the law needs

As in [Rules by country](store.md#rules-by-country): places from you, content from the owner.

- **Seller, in the footer:** trade name, address, phone or email, commercial register name and number, VAT number, any license, the store's verification link, privacy policy, and how complaints are handled.
- **Before the order:** total with tax and delivery, payment and delivery terms, warranty, and how to cancel and what that costs. Show the order for checking: a buyer may correct a mistake within 24 hours.
- **Returns:** seven days from delivery, if unused, is the general rule, and the buyer pays the return unless agreed otherwise. Custom-made goods, goods that spoil, goods not resold for health reasons, books and used software are among the exceptions, so each product needs its own returns line.
- **Sales:** discounts need a ministry license before they are announced. Leave room for the license with its barcode, the percentage, and the price before and after.
- **Changing:** the Consumer Protection Law (published 27 November 2026) replaces the E-Commerce Law 180 days later, around 26 May 2027. Outside sale campaigns it wants the lowest earlier price beside a reduction, and it bans a surcharge for one way of paying. Its regulations are due by then, so check again.
