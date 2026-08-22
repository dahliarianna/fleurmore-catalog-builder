# Auto-apply Downpay split payment at checkout (no shopper-facing selector)

## Goal

Shoppers never see a split-payment option anywhere on the storefront — no toggle on product pages, no split pricing in the cart or review page (that stays as it is now). But every non-bouquet item added to the cart silently carries its Downpay selling plan, so when the shopper clicks through to Shopify checkout, the 50% split is applied automatically. Gift bouquets check out at full price with no plan attached.

## Why it broke

The previous removal stripped `sellingPlanId` from the cart entirely. Shopify checkout only applies Downpay when the cart line carries a `sellingPlanId`, so the split disappeared at checkout too. The good news: the product data still fetches Downpay plans from Shopify (`rentSellingPlans` / `buySellingPlans` on every product), and the Storefront token already has the required scope — we only need to pass the plan through to the cart again.

## Changes

### 1. Cart store — carry the plan on each line (`src/stores/cartStore.ts`)

- Re-add `sellingPlanId?: string` to `CartItem` (no deposit amounts — nothing split-related is displayed).
- `createShopifyCart` and `addLineToShopifyCart`: include `sellingPlanId` in the cart line input when the item has one.
- `cartLinesUpdate`: pass the line's `sellingPlanId` along with quantity changes so the plan survives quantity edits.
- Bump the persisted-cart version so any cart saved before this change resets once (old carts have no plan IDs and would silently check out at full price).
- The extended-rental service line and discount-code flow stay untouched — no plan is ever attached to them.

### 2. One helper picks the plan (`src/lib/shopify.ts`)

- Add `defaultSellingPlanId(product, mode)`: returns the first Downpay selling plan ID for the rent or buy variant — or `undefined` for gift bouquets (tagged `gift-bouquet`) and products with no plans. No UI anywhere calls this for display.

### 3. Attach the plan at every add-to-cart call site

- `src/routes/flowers.$slug.tsx` — the four Rent/Buy add-to-cart handlers (desktop + sticky bar).
- `src/components/add-to-cart-flow.tsx` — the product action sheet (used by cards and quick look).
- `src/routes/favorites.tsx`, `src/routes/collections_.saved.tsx`, `src/components/cart-addon.tsx` — their add-to-cart buttons.
- `src/components/full-set-bundle.tsx` — bundle items via `addItems`.

Each just passes `sellingPlanId: defaultSellingPlanId(product, mode)` into `addItem`.

### 4. Nothing changes visually

- Product pages, action sheet, cart drawer, and the review-order page keep their current clean single-total look. The split only appears on Shopify's hosted checkout page, exactly as Downpay is configured (50% default).

## Verification

- Build passes clean.
- Browser test: add a non-bouquet item → confirm the Shopify cart line carries a `sellingPlanAllocation` → open the checkout URL and confirm Shopify shows the Downpay deposit schedule (amount due today ≈ 50%).
- Add a gift bouquet → confirm its line has no selling plan and checkout charges full price.
- Quantity increase on a split-plan line keeps the plan attached.
