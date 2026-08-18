# Rent-only products show a single Rent button

## What changes for the shopper

Products that only have a Rent variant in Shopify will show **only** the Rent action — everywhere:

- **Product page**: one full-width "Rent Now" / "Reserve to Rent" button instead of the side-by-side pair. Same for the mobile sticky bar.
- **Price display**: a single price (`$62`) instead of a fake range, since there is no purchase price.
- **Product cards / quick look / hover actions**: single rent price, and the add-to-cart sheet opens straight in Rent mode with the Rent/Buy toggle hidden.
- **Bundle ("Reserve the Full Set") and cart add-on modules**: rent-only items add as rentals, no buy path offered.

Products with both variants keep the current two-button, price-range behavior. There is no buy-only case.

## Why it happens today

The product mapper only checks for a variant with Ownership = "Buy". When none exists it *invents* a buy price (rent × 2.5) and leaves the buy button rendered with an empty variant id — so every product looks buyable.

## Shipping profiles

Shipping rates are calculated by Shopify at checkout; this site never sets or overrides them, so the cause is on the Shopify side. Two things I can check and report on before touching anything:

1. Whether the helper line items our cart creates — the refundable damage deposit and the "Extended Rental" add-on — are products that fall outside your custom shipping profiles. A line item in the General profile drags the whole order onto General rates, which looks exactly like "profiles not linked".
2. Whether the products you assigned to custom profiles are the same handles the storefront actually sells.

Assigning products to a shipping profile itself has to happen in Shopify admin (my Shopify access covers products, variants and discounts, not shipping settings). I'll tell you the exact products to move once I've checked which line items are landing in the wrong profile.

## Technical notes

- `src/lib/shopify.ts`: add `canRent` / `canBuy` to `MappedProduct`, derived from actual Ownership variants. Drop the `rentAmount * 2.5` fallback — when there is no buy variant, `buyPrice`/`buyAmount` become empty/0 and `canBuy` is false. `available` stops requiring the missing buy variant to be sellable.
- `src/components/shop-data.tsx`: `formatPriceRange` already collapses to one value when a price is missing; pass `undefined` for buy on rent-only items. `ProductCard` hover actions open the sheet with `initialMode="rent"`.
- `src/routes/flowers.$slug.tsx`: gate the buy button and the sticky-bar buy button on `product.canBuy`; the rent button spans full width when alone.
- `src/components/add-to-cart-flow.tsx`: hide the mode toggle and force `mode = "rent"` when `!canBuy`.
- `src/components/quick-view.tsx`, `full-set-bundle.tsx`, `cart-addon.tsx`, `search-suggest.tsx`, `favorites.tsx`, `collections_.saved.tsx`: use the single-price label and rent-only actions.
- No changes to cart, checkout, or Shopify data.
