# Bouquet feed verification, buy-only bouquets, ads-ready feed fields, pixel dedupe

## What I verified

Feed at `/api/public/catalog.xml` serves 155 items. All 7 bouquets are present, one item each, and their feed IDs are the exact numeric Shopify variant IDs the Pixel sends as `content_ids`:

```text
willow-pastel-sorbet      50143167348986   $74.00
penelope-spring-meadow    50143161680122   $74.00
margaret-sage-garden      50143140086010   $74.00
olivia-winter-frost       50143130157306   $74.00
charlotte-cherry-blossom  50143124062458   $74.00
isla-baby-blue-lily       50143119245562   $74.00
amara-blush-peony         50143101911290   $74.00
```

Variant ID mapping is correct: feed `g:id` = Storefront variant ID = Pixel/CAPI `content_id`, and both ownership items on a wedding product share one `g:item_group_id` (the product ID).

Two problems found:

1. Each bouquet has a single "Default Title" variant with no Rent/Buy option, so the code's fallback treats it as **rental** — the feed titles say "— Rental" and the site shows only a Rent button. You confirmed these should be **buy only**.
2. The feed is missing fields Meta requires or strongly prefers. Missing unique identifiers and category in particular get items flagged in Commerce Manager and keep them out of Advantage+ / dynamic ads.

I cannot read your Commerce Manager import report — Lovable has no Meta connector, so there is no way for me to log into your catalog. After this ships and the feed is re-fetched, send me the Commerce Manager error/warning list (or a screenshot) and I'll fix whatever it flags.

## 1. Bouquets become buy-only

Products with a single variant and no Ownership option, tagged `gift-bouquet`, are treated as purchase-only: `canBuy` true, `canRent` false, `buyPrice` set from that variant. Other single-variant products keep today's rental fallback so nothing else changes.

The storefront currently assumes every product can be rented (the Rent button always renders, only Buy is conditional). That gets made symmetric:

- Product page: buy-only products show a single "Buy Now / Reserve to Buy" button, desktop and mobile sticky bar.
- Add-to-cart sheet: locks to buy mode for buy-only products, same as it locks to rent for rent-only.
- Cards, quick view and saved collections: show the single purchase price instead of a rental range.
- Feed: bouquets emit "— Purchase" items at the purchase price.

## 2. Ads-ready feed fields

Added per item in `/api/public/catalog.xml`:

- `g:google_product_category` — Home & Garden > Decor > Artificial Flowers
- `g:identifier_exists` = `no` (no GTIN/MPN exists), which clears Meta's "missing unique identifier" warning
- `g:shipping` — US flat rate, 9.99 USD
- `g:quantity_to_sell_on_facebook` — set for in-stock items
- `g:custom_label_0` = rent / buy, `g:custom_label_1` = collection handles (so `bouquet` can be its own ad set), `g:custom_label_2` = size label
- `g:color` from the product's color tag, `g:material` = artificial florals
- `g:visibility` = published

`g:shipping` is a flat 9.99 USD for US only; if your real rates vary by cart or region, tell me and I'll swap in a Shopify-driven value.

## 3. Pixel double-fire audit and fixes

What is already correct (no change): PageView has a single source, `fbq('init')` does not auto-fire it, the base script is guarded against double injection, ViewContent is guarded per product, and the two AddToCart paths (product page buttons vs. card action sheet) never both fire for one add.

Real problems to fix:

- **Purchase event ID never rotates.** `fm_meta_purchase_id` is written to localStorage once and reused forever, and the Shopify webhook sends the same ID server-side. Order 1 dedupes correctly; every later order reuses that ID and Meta drops it as a duplicate, so repeat purchases go uncounted. Fix: rotate the ID once the Purchase has been reported, so each order gets its own.
- **Purchase can re-fire on the receipt page** when the cart changes or the page is revisited. Fix: fire once per order with a ref guard, alongside the ID rotation.
- **Search fires on every typing pause**, sending partial terms ("ros", then "rose"). Fix: fire once per committed search term.
- **`eventID` is injected into custom data** as well as the options object, polluting the event payload. Fix: keep it in the options object only.

## Technical notes

- `src/lib/shopify.ts` — `findVariants`/`mapShopifyProduct` gain the `gift-bouquet` buy-only fallback; `canRent` becomes meaningful for buy-only products.
- `src/routes/flowers.$slug.tsx`, `src/components/add-to-cart-flow.tsx`, `src/components/shop-data.tsx`, `src/routes/collections_.saved.tsx` — gate rental UI on `canRent` the way buy UI is gated on `canBuy`; price display collapses to a single price when only one ownership mode exists.
- `src/routes/api/public/catalog[.]xml.ts` — extend `FeedItem` and `renderItem` with the fields above; shipping as a `<g:shipping>` block with `<g:country>US</g:country>` and `<g:price>9.99 USD</g:price>`.
- `src/lib/meta-params.ts` — add a rotate/clear for `fm_meta_purchase_id`; `src/routes/receipt.tsx` calls it after the Purchase fires and guards with a ref.
- `src/components/meta-pixel.tsx` — strip `eventID` from the params spread passed to `fbq`.
- `src/routes/search.tsx` — key the Search event off the committed URL term with a fired-terms guard.
- No Shopify data is modified; bouquet behavior is derived from the existing `gift-bouquet` tag.
