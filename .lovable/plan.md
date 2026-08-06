# Rental deposit: charge, release, status, receipts

Goal: make the 25% refundable damage deposit a real, visible amount on every rental order — charged through Shopify checkout, tracked on the site, released on a documented studio trigger, and itemised on an on-site receipt.

## 1. Deposit as a Shopify line item

- Create one Shopify product, "Refundable Damage Deposit", with a single $1.00 variant, no shipping, not taxable, hidden from the catalog.
- When the cart contains any Rent items, the cart automatically carries this deposit line with quantity equal to the deposit dollars (25% of the rental subtotal, whole dollars). Quantity re-syncs whenever a rental line changes; the line is removed when the last rental leaves the cart.
- The deposit line is excluded from product grids, favorites, collections, and item counts so it never looks like a product.
- Cart drawer and `/checkout` show it as its own row, labelled refundable, above the total. Copy stays the current wording: charged at checkout, refunded within 5 business days of return.

## 2. Deposit release automation

- Order tags drive the lifecycle: `deposit-held` on paid rental orders, `returned` when the crate is scanned in, `deposit-released` once refunded, `deposit-deducted` when damage is charged.
- A Shopify Flow recipe (written out for you to paste in Admin): when an order is tagged `returned`, wait 5 business days, then notify the studio to refund the deposit line and tag the order `deposit-released`. A second branch alerts the studio if a `deposit-held` order passes its return-by date with no `returned` tag.
- Honest limitation: Shopify Flow cannot issue the refund itself. The refund is a one-click action on the deposit line, and Flow handles the timing, reminders, and tagging around it. A true pre-authorization hold is not possible in Shopify's hosted checkout — that would need the Stripe route we set aside.

## 3. Deposit status UI

- New `DepositStatus` component with four states: Held, Awaiting return, Releasing (5-business-day clock, shows the expected release date), Released. Deducted is a fifth state with the studio's note.
- Rendered on `/order-status` under the existing order timeline, and summarised on `/account` so signed-in customers see deposit state next to their orders.
- State is derived from the event/return-by dates the customer already enters plus the order tags above; guests see the same view after lookup.

## 4. Deposit in receipts

- New on-site receipt view (printable) reachable from `/order-status`: rental fee, purchases, shipping, deposit as a separate refundable line, total charged, and total refundable, plus the release date and the full cancellation/deposit policy.
- `/checkout` summary and the cart footer keep the same three-line breakdown so the numbers match the receipt exactly.

## Technical notes

- `src/lib/deposit.ts` gains the deposit variant id, tag constants, a `depositState()` resolver, and a `depositLineQuantity()` helper; it stays the single source of truth for rate and release window.
- `src/stores/cartStore.ts` gets a `syncDepositLine()` step run after every add/update/remove, using the existing `cartLinesAdd/Update/Remove` mutations — no new checkout path, still the Storefront API checkout URL.
- New `src/components/deposit-status.tsx` and `src/routes/receipt.tsx`; edits to `cart.tsx`, `checkout.tsx`, `order-status.tsx`, `account.tsx`, and `flowers.$slug.tsx` (CTA copy only).
- Shopify work needed from me: create the deposit product via the Shopify tools (one approval).
