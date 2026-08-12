# Link collections to Shopify collections

Right now the three collections (Atelier, Solstice, Midnight) are hardcoded in the code, and clicking one just jumps to the flowers page filtered by a color. Nothing reads your Shopify collections, so adding or removing a product in Shopify changes nothing on the site.

Your store already has the three matching collections: `atelier` (has products), `solstice` (empty), `midnight` (empty).

## What changes

1. The Collections page pulls the live list of collections from Shopify — title, description, and collection image — instead of the hardcoded array. Add a collection in Shopify and it shows up; rename it and the name updates.
2. Each collection card links to its own page at `/collections/atelier`, `/collections/solstice`, `/collections/midnight`, which shows exactly the products that are in that Shopify collection, using the same product cards (price range, hover add-to-cart, favorite, quick view) as the flowers grid.
3. Copy fallback: if a collection has no description or image in Shopify, the page falls back to the existing tagline/description/photo for Atelier, Solstice and Midnight, so nothing looks empty while you fill Shopify in. Once you add a description and collection image in Shopify, that wins.
4. Empty collections show a clean "Pieces coming soon" state rather than a blank grid (Solstice and Midnight are empty today).
5. Header/footer links to the collections keep working and point at the new per-collection pages.

After this, curating a collection is purely a Shopify action: drag products in or out of Atelier / Solstice / Midnight and the site reflects it on the next page load. No code edits.

## Technical notes

- `src/lib/shopify.ts`: add `COLLECTIONS_QUERY` (collections with handle/title/description/image) and `COLLECTION_BY_HANDLE_QUERY` (collection + `products(first: 100)` reusing the existing product node fields), plus a `mapShopifyCollection` helper. Product nodes go through the existing `mapShopifyProduct` so cards behave identically.
- `src/lib/products.functions.ts`: add `getCollections` and `getCollectionByHandle` server functions (same `createServerFn({ method: "GET" })` pattern; handle validated with zod).
- `src/routes/collections.tsx`: becomes a loader + `useSuspenseQuery` route over `getCollections`, merging Shopify data with a small local fallback map for the three known handles.
- New `src/routes/collections.$handle.tsx`: loader + `useSuspenseQuery` over `getCollectionByHandle`, renders `PageHeader` and a grid of `ProductCard`, `notFound()` for an unknown handle, with its own `head()` metadata (title, description, og/twitter tags, plus og:image/twitter:image when the collection has an absolute Shopify image URL).
- Existing `/collections_.saved` route is untouched.
