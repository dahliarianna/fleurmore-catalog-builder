# Downpay split-payment integration on the Fleurmore custom storefront

Downpay is configured in Shopify, but it does not appear on the Fleurmore custom storefront because the site is built with Shopify's Storefront API, not the native Shopify Online Store theme. The Downpay "Product Embed" block only renders inside a Shopify theme, so we must query the selling plans through the API and add our own selector.

## Current blocker

A direct Storefront API query for `sellingPlanAllocations` on a product variant returns:

```
Access denied for sellingPlanAllocations field.
Required access: `unauthenticated_read_selling_plans` access scope.
```

The current Storefront API token does **not** have the `unauthenticated_read_selling_plans` scope, which is mandatory for any custom storefront to read Downpay/selling-plan data.

## Plan

### 1. Enable the required Storefront API scope

- The Storefront API token managed by the Lovable Shopify integration must include `unauthenticated_read_selling_plans`.
- If the integration cannot regenerate it automatically, this scope has to be added in the Shopify admin (Settings > Apps and sales channels > Develop apps > Fleurmore Storefront > API credentials > Storefront API configuration), then the token in `src/lib/shopify.ts` must be updated.

### 2. Fetch Downpay selling plans with products

- Extend `PRODUCTS_QUERY`, `PRODUCT_BY_HANDLE_QUERY`, `PRODUCT_RECOMMENDATIONS_QUERY`, and `PRODUCT_NODE_FIELDS` in `src/lib/shopify.ts` to request `sellingPlanAllocations` on each variant.
- Capture the selling plan `id`, `name`, `description`, `options`, and `checkoutChargeAmount` (the deposit amount) for each rent/buy variant.
- Map the plans into `MappedProduct` so components can read them.

### 3. Add a split-payment selector on product pages

- In `src/routes/flowers.$slug.tsx` and `src/components/add-to-cart-flow.tsx`, show a "Pay in full" / "Split payment" (or "Pay deposit") selector when the product is eligible and has at least one selling plan.
- Exclude the 7 gift bouquets from this selector; they always use pay-in-full.
- Default to "Pay in full" so the existing flow is unchanged unless the shopper explicitly chooses split payment.
- Display the deposit amount and any short description from the selling plan.

### 4. Persist the selected plan in the cart

- Add `sellingPlanId?: string` to `CartItem` in `src/stores/cartStore.ts`.
- Store the selected plan ID when the item is added to the cart, and keep it on the local cart line.

### 5. Pass selling plans through Shopify cart mutations

- Update `createShopifyCart` and `addLineToShopifyCart` to include `sellingPlanId` in the CartLineInput when present.
- Update `CART_CREATE_MUTATION` and `CART_LINES_ADD_MUTATION` to return the line's `sellingPlanAllocation` so the cart UI can confirm the deposit is active.
- Ensure `CART_LINES_UPDATE_MUTATION` preserves the selling plan when changing quantity.

### 6. Update cart and checkout summaries

- In `src/components/cart.tsx` and `src/routes/checkout.tsx`, show a split-payment/deposit line when a cart item has a `sellingPlanId`.
- Keep the existing total as "Total due today" and show the deposit amount separately, matching the wording from the selected plan.

### 7. Validate end-to-end

- Add a test (or manual checklist) that confirms:
  - A non-bouquet product shows the split-payment option.
  - Selecting split payment and adding to cart creates a Shopify cart with the correct `sellingPlanId`.
  - The checkout URL reflects the deposit/downpay structure.
  - Gift bouquets still show only "Buy Now" and no split-payment option.

## Scope reminder

This plan only covers the Fleurmore custom storefront. The native Shopify Online Store theme and its Product Embed block are not part of this codebase; if you want Downpay to also appear on the Shopify theme, that is configured in the Shopify theme editor outside of Lovable.
