# Color tag audit + two small cleanups

## What I checked

I pulled every product and its tags live from Shopify and ran them through the app's color-family matcher.

- 86 products in Shopify, 41 distinct colorway tags.
- **All 85 real products match at least one color family.** No colorway tag is orphaned: e.g. "Dusty Rose + Mauve", "Lemon + Chartreuse + Ivory", "Cerulean + White", "Multi-pastel", "Yellow + Sky Blue" all land correctly, and multi-color tags correctly appear under every family they mention.
- The only unmatched tag belongs to **"Refundable Damage Deposit"** (tags: deposit, hidden, no-catalog, refundable) — the internal deposit line item, not a real product.

So: the color filter is matching correctly. Two side issues surfaced while checking.

## 1. Hide the deposit product from the catalog

The deposit product is published to the storefront and comes back in the product feed, and nothing filters it out. Its product type is "Deposit", so it is excluded from the category tabs but still appears in the "All" grid on /flowers (and in search and counts).

Fix: filter products tagged `no-catalog` (or product type `Deposit`) out of the product list the shop, search, color counts and category pages read, while leaving the cart/deposit logic untouched.

## 2. Make the color tag read order-proof

The tag reader currently walks all tags and keeps the **last** one that isn't a category, subcategory, size or `ships-instantly` tag. If a product ever gets an extra non-color tag (a promo tag, `refundable`, `new`, etc.), that tag silently replaces the colorway and the piece drops out of every color filter — exactly what happened to the deposit product.

Fix: treat a tag as a colorway only when it matches a known color keyword, and keep the first match rather than the last, so unrelated tags can't overwrite it.

## Technical notes

- Color families and keyword map in `src/lib/colors.ts` need no changes.
- `extractMeta` in `src/lib/shopify.ts` gets the colorway-detection change plus an `excludeFromCatalog` flag from the `no-catalog` tag.
- `getAllProducts` in `src/lib/products.functions.ts` filters excluded items so every consumer (/flowers, category pages, /shop-by-color, /search) is fixed in one place.
