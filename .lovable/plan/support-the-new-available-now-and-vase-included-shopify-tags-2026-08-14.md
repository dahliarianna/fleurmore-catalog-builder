# Support the new `available_now` and `vase_included` Shopify tags

## What changes

1. **Available Now filter** — the site currently reads the tag `ships-instantly` to decide which products are in stock and shippable. It will also accept the new `available_now` tag, so tagging a product `available_now` in Shopify makes it show under the "Available Now" filter (shop, category and search pages), show the "Ships instantly" badge, and use the short lead-time messaging on the product page and add-to-cart sheet.

2. **Vase wording on product pages** — the Details list always says "Arrangement only — vase not included." That line becomes tag-driven:
   - product tagged `vase_included` → "Vase included."
   - otherwise → the existing "Arrangement only — vase not included."

No other copy, layout or checkout behavior changes.

## Technical notes

- `src/lib/shopify.ts`: add `AVAILABLE_NOW_TAG = "available_now"` and `VASE_INCLUDED_TAG = "vase_included"`. In the product mapper, set `shipsInstantly` when tags match either `ships-instantly` or `available_now` (normalized: trimmed, lowercased, `-`/`_` treated the same). Add a `vaseIncluded: boolean` field to `MappedProduct` and set it from the tag.
- Same file, `extractMeta`: skip the two new tags so they never leak into the displayed `tag`/subcategory value.
- `src/routes/flowers.$slug.tsx`: swap the hardcoded vase bullet for a conditional on `product.vaseIncluded`.
- Existing consumers of `shipsInstantly` (`flowers.index.tsx`, `flowers.category.$slug.tsx`, `search.tsx`, `search.ts`, `lead-time.ts`, `shop-data.tsx`, `quick-view.tsx`, `add-to-cart-flow.tsx`) need no edits — they inherit the new behavior.
