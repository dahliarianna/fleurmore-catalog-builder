# Checkout: rental terms band + 10-day extended rental

## 1. Terms band at the top of checkout

Add a three-column band above the "Event date" card on `/checkout`, styled in Fleurmore's ivory/blush palette (not the blue from the reference):

- **Rental Period** — All rental periods are for **5 days**. For those who prefer a longer rental, we offer a **10 day** extended rental.
- **Order Arrival** — Shipments are scheduled to arrive **3 days** before your event date. Orders are subject to ship **1-2 days** prior to the estimated ship date.
- **Order Edits** — Edits to an existing order can be made within your account up to **6 weeks** prior to the event date or until your order ships.

Stacks vertically on mobile. Copy lives in one place (`src/lib/rental-terms.ts`) so it can also be reused later on how-it-works.

## 2. Extended rental option

A checkbox in the order summary, directly above the totals: "Make my order a 10 day extended rental" with an info tooltip explaining the piece stays with you five extra days and the return label date shifts accordingly.

- Only shown when the cart contains at least one rental item.
- Price: **50% of the rental subtotal**, shown as its own summary line ("Extended rental (+5 days)") and added into Total due today.
- The refundable damage deposit stays based on the base rental subtotal (unchanged).
- Toggling it updates the real Shopify cart so the amount is actually billed.

## 3. Billing it in Shopify

Create a hidden **"Extended Rental (+5 Days)"** product in Shopify with a $1.00 variant, the same pattern already used for the Refundable Damage Deposit line. The cart adds that variant with quantity equal to the extension fee in whole dollars, so the shopper sees a clear named line at Shopify checkout. Quantity re-syncs whenever cart contents change; removed when the checkbox is off or no rentals remain.

The order also carries an `Extended rental: 10 days` cart attribute so it appears on the Shopify order and in fulfilment.

## Technical notes

- New `src/lib/rental-terms.ts`: rental-period constants (5 / 10 days, +5 extension, 50% rate), the three terms blocks, and `extendedRentalFee(rentalSubtotal)`.
- New `src/components/rental-terms-band.tsx` for the band, and the checkbox inline in `src/routes/checkout.tsx`.
- `src/stores/cartStore.ts`: add `extendedRental: boolean`, `extendedLineId`, `extendedQty`, a `setExtendedRental(v)` action and a `syncExtendedLine()` mirroring the existing `syncDepositLine()`; persist the flag; clear it in `clearCart`.
- Deposit math in `src/lib/deposit.ts` is untouched — it keeps using the base rental subtotal.
- Receipt page (`/receipt`) gains the same extension line so printed totals match.
