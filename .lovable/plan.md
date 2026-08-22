# Restore Downpay split payments

## Confirmed diagnosis

- Shopify still rejects `sellingPlanAllocations` for the current Storefront API token with: `Required access: unauthenticated_read_selling_plans`.
- The product queries in `src/lib/shopify.ts` currently omit `sellingPlanAllocations`, so every mapped product receives empty `rentSellingPlans` and `buySellingPlans`; the storefront therefore hides the split-payment selector.
- Cart creation already accepts `sellingPlanId`, but it cannot receive one until selling-plan data is available.
- The action-sheet total currently adds the deposit to the full product price, while checkout treats the deposit as the amount due today. This inconsistency must be corrected when the plans are restored.

## Plan

### 1. Restore Shopify selling-plan access

- Regenerate or update the Storefront API token with `unauthenticated_read_selling_plans` enabled.
- Re-run a direct Storefront API query before changing product queries; do not re-enable the field until Shopify returns selling-plan allocations successfully.
- This is a Shopify access-scope change, not something frontend code can bypass.

### 2. Restore selling plans to product data

- Add `sellingPlanAllocations(first: ...)` back to the product list, product detail, and recommendation queries.
- Request the plan ID, name, description, options, checkout charge amount, and currency.
- Keep defensive mapping so products without Downpay remain normal pay-in-full products.

### 3. Correct split-payment pricing

- Treat `checkoutChargeAmount` as the amount due today, not an extra charge added to the full item price.
- Make the product sheet, product page, cart drawer, and review-order page use one shared calculation for due today and remaining balance.
- Preserve pay-in-full as the default and keep gift bouquets excluded.

### 4. Verify the Shopify cart and checkout

- Add an eligible product using Split payment and assert the created Shopify cart line contains the selected `sellingPlanId` and a `sellingPlanAllocation`.
- Confirm quantity updates preserve the plan and that pay-in-full and split-payment versions of the same variant remain separate lines.
- Open the generated checkout URL with `channel=online_store` and verify Shopify displays the Downpay schedule and correct amount due today.

## Blocker and completion condition

Implementation can only be completed after the Shopify Storefront token is issued with `unauthenticated_read_selling_plans`. Until then, the safe behavior is the current pay-in-full checkout; re-adding the query now would break all product loading again.
