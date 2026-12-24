# Online stores

For home pages, collections, product pages, carts and checkout. Looks come from [direction.md](direction.md); where the two differ about the first screen, this file wins. Forms and side panels: [product-ui.md](product-ui.md).

## Home page

- **Buyable from the first screen** means the price and a button that really adds something show without scrolling, not every option.
  - **Phone:** a short picture, then the main choice, price and button together.
  - **Desktop:** one strong picture, name, price, one button. It adds the leading product, or opens its options if it has any. Pickers and price lists go in the next section.
- **Show each product once per page.** A second listing needs a new job, such as a comparison.
- **The delivery promise is concrete:** city, cut-off time, day it arrives. Use the store's time zone, not the visitor's.
- **Products named on a page sell out.** Look at the stock of each size before you choose them, keep them in one file, and tell the client who has to check them and how often, unless the page reads prices and stock from the shop.
- **"From 20" must be true:** sort the live section by price. The cheapest thing among the coats can be a pair of gloves.
- **A small range deserves a real layout.** Give each of four products its own size, picture and one true difference, so people can choose.

## Product card and page

- A card shows the one fact that separates the product from its neighbors, and true relative size when sizes differ.
- **The page shows what arrives:** the jar, the box, the garment as people receive it, each size to scale, even when the idea lives in another picture. A blind judge liked a honey valley best and still missed the jar.
- **A photo often shows more than the price buys,** such as the trousers under the hoodie. Say beside the price what is included.
- **One picture shows scale,** beside a hand, a person or a known object. In Baymard's tests 42% of people judged size from the pictures.
- **Sizes are buttons, not a dropdown,** which hides what is sold out. Sold-out options stay visible with the reason or return date, and swap "Add to cart" for "Tell me when it is back".
- **Returns, delivery cost and day sit beside the button.** In a Baymard survey 60% of shoppers look for the return policy on the product page.

## Cart

- **Full cost before checkout:** goods, discount, delivery, total, then "includes VAT of". Tax already in the price is not another line to add. If delivery depends on the city, ask here.
- **Free delivery:** say what is missing in money. Recalculate after a discount or a removal.
- **Quantity order:** minus, number, plus in the code. Right-to-left pages mirror it by themselves: minus on the right, plus on the left.
- At the stock limit, say "Only 3 left" beside the control. A grey plus alone looks broken.
- Redrawing a line after a tap drops keyboard focus. Put it back on the same button.
- **Messages and Undo belong inside the open cart,** or nobody can press or hear them: [code](product-ui.md#code-that-is-often-wrong).

## Checkout

- **No checkout yet?** Give shoppers a way that works today: a finished order text with items, options, quantities, total and city, sent through the store's own chat channel, or copied when there is no number yet. Label it as what it is ("Send order on WhatsApp"), never "Pay". An order for delivery never leaves without the address, or at least the district: ask for it beside the button.
- **A short way to buy must not skip a choice that changes what arrives,** such as the grind, the size or the date. Ask for it there, or show the assumed one in words next to the total: "whole beans, change".
- Mark required and optional fields. With only optional ones marked, 32% of people in Baymard's tests missed a required one.
- Say why you want the phone number: "The courier calls this number". Accept local and international formats, and both sets of digits.
- The last button names action and amount: "Pay 247 SAR". Saudi, EU and UK law want it to say that ordering means paying, also for cash on delivery. Avoid "Continue" and "Place order".

## Trust

- Facts only: who sells, how to reach a person, what a return costs. No badge rows or countdowns. Scarcity only from stock data.

## Rules by country

Not legal advice. Design the places, ask the owner for the content, and list what is missing in your report.

- **Saudi Arabia:** riyal sign, address, payment, law: [store-saudi.md](store-saudi.md).
- **EU and UK:** prices include tax and every fee nobody can avoid. Most orders can be cancelled for 14 days after delivery.
- **EU:** a reduction shows the lowest price of the last 30 days. Since 19 June 2026 the site needs a function labeled "withdraw from contract here", easy to find for the whole period, then "confirm withdrawal". Since 28 June 2025 shops must be accessible, except firms of under 10 people with €2 million turnover at most.
- **US:** return terms are the store's own and state rules differ, so state them before the order. Ship by the date you give, or within 30 days if you give none.

## Hosted platforms

Zid, Salla, Shopify and WooCommerce own the cart, checkout and product data. Style what the theme allows and keep required elements and form names.

## Check

- Buy something on a phone width and count the taps.
- After every change (add, remove, undo, discount, crossing the free delivery line both ways), the count, line, total and button amount agree.
