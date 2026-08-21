# Show Downpay split payment at checkout

## Why it isn't showing

Downpay works through Shopify **selling plans** (deferred purchase options). A cart line only offers split payment if it is created with that product's `sellingPlanId` attached.

Fleurmore doesn't use Shopify's own product pages — our site builds the cart itself through the Storefront API. Every line we send today is just `{ quantity, merchandiseId, attributes }` with no selling plan, so Shopify treats it as a normal full-payment purchase and Downpay never appears at checkout. Nothing in the code currently reads selling plans at all.

## What we'll build

**1. Read the Downpay plans from Shopify**
Extend the product query to also pull each product's selling plan groups (plan id, name, and the deposit/installment description Downpay writes). Products with no plan simply come back empty, so nothing else changes.

**2. Exclude the 7 gift bouquets**
Bouquets (tagged `gift-bouquet`) stay one-payment, buy-now items. Even if a plan is attached in Shopify, the site won't offer split pay on them.

**3. Add the choice on the product page**
Under the Rent / Buy buttons, for any eligible product with a plan, show two options:
- Pay in full
- Split payment (Downpay's own wording, e.g. "Pay 30% today, rest before your event")

Default stays Pay in full. The choice travels with the cart item.

**4. Carry it through cart and checkout**
- Cart drawer and `/checkout` show a small "Split payment" tag on lines that use a plan, and the summary notes that the amount due today is calculated at checkout by Shopify.
- The Storefront cart line is created with `sellingPlanId`, which is what makes Downpay render in Shopify checkout.
- Mixing a split-pay line with full-pay lines can be rejected by Shopify. We'll detect that and show a clear message asking the shopper to check out split-pay items separately, rather than failing silently.

**5. Verify it end to end**
Extend the existing Playwright suite: add a split-pay item, assert the created cart line carries the right `sellingPlanId`, and confirm the bouquets never get one.

## One thing to confirm in Shopify

For Downpay to appear, its plans must be published to the **Online Store** sales channel and the products must be available on that channel — our checkout URL uses `channel=online_store`. If plans are only published to another channel, the code change alone won't surface them; I'll check this while wiring it up and tell you if a Shopify-side toggle is needed.

## Technical notes

- `src/lib/shopify.ts`: add `sellingPlanGroups(first: 5) { name sellingPlans(first: 5) { edges { node { id name description } } } }` to the product/variant queries; map to a `sellingPlans` field on the product type; force empty for `giftBouquet` products.
- `src/stores/cartStore.ts`: `CartItem` gains optional `sellingPlanId` / `sellingPlanName`; include `sellingPlanId` in `cartCreate` and `cartLinesAdd` line inputs; surface Shopify `userErrors` about mixed selling plans through a new error state.
- `src/routes/flowers.$slug.tsx` and `src/components/add-to-cart-flow.tsx`: payment-option radio group, hidden when there are no plans or the product is a gift bouquet.
- `src/components/cart.tsx` and `src/routes/checkout.tsx`: plan badge per line plus the "due today calculated at checkout" note.
- `tests/e2e/`: new assertions for selling-plan pass-through.
