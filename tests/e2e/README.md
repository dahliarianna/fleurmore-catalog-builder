# End-to-end checks

## `bouquet_buy_now.py`

Clicks the "Buy Now" button on every gift bouquet product page and asserts the
Shopify cart that gets created contains that bouquet's own variant id.

```bash
python3 tests/e2e/bouquet_buy_now.py          # dev server on :8080
FM_BASE_URL=https://fleurmore.com python3 tests/e2e/bouquet_buy_now.py
```

Per bouquet it asserts:

- the page shows `Buy Now` (not `Reserve to Buy`) and no rental CTA
- `Buy Now` is enabled without picking an event date
- exactly one cart line is created, with `variantId` equal to the variant id
  Shopify returns for that handle, `qty: 1`, `mode: "buy"`, matching `slug`
- the cart has both a Shopify `cartId` and a `checkoutUrl`
- exactly one `AddToCart` event fires, with `content_ids` equal to the numeric
  variant id
- loading `/receipt` three times fires exactly one `Purchase` event, with
  `content_ids` equal to the same numeric variant id and a non-empty `eventID`
  for CAPI dedupe

The expected handle -> variant map is fetched live from the Shopify `bouquet`
collection (products tagged `gift-bouquet`), so adding or removing a bouquet in
Shopify needs no change here. Each bouquet runs in a fresh browser context so
carts never bleed between cases. Exit code is non-zero if any bouquet fails.
