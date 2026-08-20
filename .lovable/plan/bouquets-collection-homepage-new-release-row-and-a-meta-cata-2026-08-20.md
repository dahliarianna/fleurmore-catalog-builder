# Bouquets collection, homepage new-release row, and a Meta catalog feed

Three pieces: surface your existing Shopify "Bouquets" collection in the site nav, add a new-release bouquet row to the homepage, and publish a product feed Meta can pull for ads.

## 1. Bouquets under Collections

- Add "Bouquets" to the Collections mega-menu in the header (alongside Atelier, Solstice, Midnight) and to the footer collections list, pointing at `/collections/<bouquets-handle>`.
- No new page is needed: the collection detail page already renders any Shopify collection live, so whatever you drag in or out of Bouquets in Shopify shows up on the next load.
- Add a short local fallback tagline/description for Bouquets (used only if the Shopify collection has no description/image yet), in the same style as the other three.
- The `/collections` index already lists every Shopify collection, so Bouquets appears there automatically.

Note: your Shopify connection has expired, so I could not read the store to confirm the collection's exact handle. First step on build is reconnecting Shopify and reading the collection so the nav links to the real handle instead of a guess.

## 2. Homepage "New: Bouquets" section

- New section on the homepage, placed after the featured shop grid and before The Collections block.
- Copy along the lines of: eyebrow "New at Fleurmore", heading "Bouquets, for the moments before the big one", and a line explaining these are single statement bouquets for anyone who isn't planning a full event yet.
- The bouquets render as a horizontal scroll row on mobile (swipeable, snap-aligned) and a grid on desktop, using the existing product cards so pricing, favorites, quick view and add-to-cart all behave the same.
- Products come live from the Bouquets Shopify collection — add an eighth bouquet in Shopify and it appears here.
- Ends with a "Shop all bouquets" link to the collection page.

## 3. Facebook / Meta catalog feed

Add a public product feed at `https://fleurmore.com/api/public/catalog.xml` that you paste into Meta Commerce Manager as a scheduled feed (I'll give you the steps). It covers your whole catalog, bouquets included.

- Item IDs are the numeric Shopify variant IDs — the same IDs your Pixel and Conversions API already send as `content_ids` — so ViewContent / AddToCart / Purchase events match catalog items and dynamic ads and retargeting work correctly.
- Each item includes title, description, availability, condition, price and sale price, brand Fleurmore, image plus additional images, `item_group_id` (the product, so variants group), product type from the Shopify category/collection, and a Google product category for florals.
- Links point at your own product pages on fleurmore.com (not Shopify-hosted pages), so ad traffic lands on this site and converts through your checkout.
- Rent-only items are listed at their rental price; service SKUs already hidden from the catalog stay excluded.

## Technical notes

- `src/lib/shopify.ts`: no new query needed for the nav; feed reuses `PRODUCTS_QUERY` via `getAllProducts`-style server-side fetch.
- `src/components/SiteHeader.tsx` + `src/components/SiteFooter.tsx`: add the Bouquets entry to the collections lists.
- `src/lib/collection-copy.ts`: add a `bouquets` fallback entry.
- `src/routes/index.tsx`: new `NewBouquets` section fed by `getCollectionByHandle({ data: { handle: "bouquets" } })` through a loader `ensureQueryData` + `useSuspenseQuery`, rendered as `overflow-x-auto snap-x` row on mobile / grid on `md+`.
- New `src/routes/api/public/catalog[.]xml.ts` server route returning `application/xml` RSS 2.0 with the `g:` namespace, built from the Storefront products query, `Cache-Control: public, max-age=3600`. Variant GIDs converted to numeric with the existing `gidToNumericId` helper.
- `public/llms.txt` gets the bouquets collection line.
