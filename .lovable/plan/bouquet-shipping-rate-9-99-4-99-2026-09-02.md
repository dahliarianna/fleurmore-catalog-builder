# Bouquet shipping rate: $9.99 → $4.99

## Where the $9.99 actually lives

There is exactly one place in the app that sets a shipping price: the Meta/Facebook product feed at `src/routes/api/public/catalog[.]xml.ts`, line 29:

```text
const SHIPPING_PRICE = "9.99 USD";   // flat US rate advertised in <g:shipping>
```

Nothing on the storefront (product page, cart, review-order page) displays a shipping amount. The amount a shopper is actually charged comes from Shopify's shipping profiles at checkout, not from this code.

## What changes

- Bouquet purchase items (Shopify tag `gift-bouquet`, e.g. Mia Blush Daydream, Spring Blush Peony Bouquet) advertise `4.99 USD` shipping in the feed.
- Everything else — rentals and made-to-order purchase items — keeps `9.99 USD`.

## Technical notes

- Add `shippingPrice` to the `FeedItem` type in `src/routes/api/public/catalog[.]xml.ts`; set it from `p.giftBouquet` in `itemsForProduct` (`BOUQUET_SHIPPING_PRICE = "4.99 USD"` vs the existing default), and use `i.shippingPrice` inside the `<g:shipping>` block in `renderItem`.
- Update the stale-fix note in `src/lib/meta-log-parser.ts` that quotes the flat 9.99 rate so diagnostics stay accurate.
- Verify by fetching `/api/public/catalog.xml` and confirming a bouquet variant's `<g:shipping><g:price>` reads `4.99 USD` while a wedding piece still reads `9.99 USD`.

## One thing to confirm on Shopify

Since the feed only advertises the rate, if $4.99 should also be what shoppers pay, the General shipping profile in Shopify needs a $4.99 flat rate for bouquets. With no rate configured there today, Shopify may show no shipping option or fall back to a general rate at checkout.
