# Bouquets buy straight through — no date, no "reserve"

The 7 gift bouquets are stocked, buy-only items. They should behave like a normal shop purchase, not like a made-to-order wedding piece.

## What changes for the shopper

On a bouquet product page:

- One button: **Buy Now** (not "Reserve to Buy"), always enabled and wired to the bouquet's purchase variant → adds to cart → cart drawer → checkout.
- No event-date requirement, no "Select your event date below to unlock ordering", no "This item needs 2 months to prepare".
- Supporting line becomes a simple shipping line: "In stock — ships within 1-2 business days."
- The date picker is hidden on bouquet pages.
- Mobile sticky bar matches: single **Buy** button, no "Select date".
- Badge reads "Ready to ship" instead of "Made to order" (product page, cards, quick look).
- Quick look / add-to-cart sheet for a bouquet skips the calendar step and adds straight to cart.

In the Details accordion, the line "Arrangement only — vase not included." is removed entirely. Products tagged `vase_included` still show "Vase included."

At checkout, if the cart holds only bouquets, the event-date row and made-to-order lead-time note are hidden (a mixed cart still shows them for the wedding pieces).

## How a bouquet is identified

The existing Shopify tag `gift-bouquet` — no new tagging work, and no code change needed if you add more bouquets later.

## Technical notes

- `src/lib/shopify.ts`: `MappedProduct` gains `giftBouquet: boolean` (from `GIFT_BOUQUET_TAG`); treat these as ready-to-ship for badge purposes.
- `src/lib/lead-time.ts`: `ctaCopy` takes an optional `noDateRequired`/bouquet flag returning labels "Buy Now" / short "Buy" and the in-stock shipping line, bypassing `orderByDate` and the too-soon branch.
- `src/routes/flowers.$slug.tsx`: when `product.giftBouquet`, `canOrder` ignores the date check, the `noDate` warning and `EventDatePicker` are not rendered, tooltips use the in-stock wording, and both the inline and sticky Buy buttons stay enabled. Remove the vase-not-included list item.
- `src/components/add-to-cart-flow.tsx`: bouquets skip `EventCalendar` and date validation; confirm button reads "Buy Now".
- `src/components/shop-data.tsx` / `quick-view.tsx`: badge uses `shipsInstantly || giftBouquet`.
- `src/routes/checkout.tsx`: hide the event-date block when every line item is a bouquet.

No pricing, cart, tracking, or Shopify data changes.
