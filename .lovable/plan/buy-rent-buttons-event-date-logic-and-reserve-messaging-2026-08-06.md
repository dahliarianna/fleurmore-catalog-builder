# Buy / Rent buttons, event-date logic and reserve messaging

## What changes for the shopper

**1. Two buttons per product, labels that adapt to stock**

Every product keeps exactly two side-by-side buttons. Only the wording changes:

```text
Ships Instantly item     [ Rent Now ]        [ Buy Now ]
Pre-order item           [ Reserve to Rent ] [ Reserve to Buy ]
```

Prices stay under each label ("$62 rental" / "$155 to keep"), and the mobile sticky bar uses the same labels.

**2. A line under the buttons that answers "when will it arrive?"**

- With no event date saved: "Made to order — 8-10 weeks in the studio. Add your event date to see your order-by deadline."
- With an event date saved and enough time: "Order by March 14 to guarantee arrival before your June 6 event." plus a soft urgency note when the window is tight ("Only 9 days left to reserve for a June date").
- With an event date too close for pre-order: "Your date is inside our 8-10 week window — contact us about rush production," with a link to Contact.
- Ships Instantly items instead read: "Arrives 2-5 days before your event date."

**3. Date picker on every product page**

The existing event-date picker stays directly under the buttons, but it becomes the driver of the messaging above rather than a passive field. Selecting a date in the calendar immediately updates the order-by line, and the date persists across the site as it does today.

**4. "Ships Instantly" vs "Reserve Now" badges while browsing**

A small badge on every product card and on the product page image:

- "Ships Instantly" (bordeaux) for tagged items
- "Reserve — 8-10 weeks" (quiet ivory/neutral) for everything else

Also added as a filter option on the shop page so someone in a hurry can see only instant items.

**5. Cancellation policy on the product page**

Shown as a short reassurance line next to shipping/returns icons and repeated in the Shipping & Returns accordion:

> Free date changes up to 72 hours after order is placed. Cancel anytime before that for a full refund.

The same wording is added to the How It Works → Shipping & Returns tab so it matches everywhere.

**6. Accounts and status emails**

No parallel system built. Shopify's built-in order confirmation and shipping emails plus its customer account / order-status pages cover this. I'll add an "Order status" link in the site footer pointing at your Shopify account portal, and keep checkout as guest-by-default. Nothing else needed in code.

## Which products are "Ships Instantly"

Stock status comes from a Shopify tag, `ships-instantly`, so you can flip an item in or out from Shopify at any time with no code change. Tell me the 2-3 products that ship instantly and I'll apply the tag; until then every product renders as a pre-order, which is the correct default.

## Technical notes

- `src/lib/shopify.ts`: `MappedProduct` gains `shipsInstantly` (derived from the `ships-instantly` tag, stripped from the color/sub tag parsing so it doesn't leak into filters).
- New `src/lib/lead-time.ts`: pure helpers — `orderByDate(eventDate)` (event date minus 10 weeks minus a 3-day shipping buffer), `daysUntil`, and a `ctaCopy({ shipsInstantly, mode, eventDate })` function returning button label + supporting line, so the product page and the mobile sticky bar share one source of truth.
- `src/routes/flowers.$slug.tsx`: button labels and the arrival line driven by `useEventDate()` + `ctaCopy`; policy line added; Shipping & Returns accordion copy updated.
- `src/components/shop-data.tsx` product card: stock badge.
- `src/routes/flowers.index.tsx` / `flowers.category.$slug.tsx`: "Ships instantly only" toggle in the existing filter row.
- `src/routes/how-it-works.tsx`: cancellation wording aligned.
- `src/components/SiteFooter.tsx`: order-status link.

No database, auth, or email infrastructure is introduced.
