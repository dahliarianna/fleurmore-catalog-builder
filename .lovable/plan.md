# Align the site's tags & categories with Shopify, and remove the last Lovable icon

## 1. The Google icon issue — confirmed cause

`public/favicon.ico` (47 KB, the old default) is still in the project **and** still referenced in the site head as `rel="shortcut icon"`. Google and several crawlers prefer `/favicon.ico`, so they keep showing the old icon even though the Fleurmore monogram is set everywhere else.

Fix:
- Regenerate `public/favicon.ico` from the Fleurmore FM monogram (multi-size 16/32/48) so any client that insists on `/favicon.ico` gets Fleurmore.
- Keep the PNG/apple-touch/manifest icons as they are (already Fleurmore).
- Other "lovable" hits in the codebase are internal platform plumbing (auth client, error reporting, email preview routes) — not user-visible branding, so they stay.

## 2. Categories & tags: make them match Shopify exactly

The catalog is driven live from Shopify, but the site's taxonomy has drifted from the generalized categories:

- The category list the site recognizes (`CATEGORY_NAMES` in the Shopify mapper) still holds the old wedding-focused names ("Aisle & Ceremony", "Sweetheart & Stage"), while the navigation uses the newer generalized ones (Centerpieces, Ceremony, Head Table & Stage, Bar & Accent, Entryway). Any product whose Shopify product type is one of the new names gets that name mistakenly treated as its **color tag**.
- Color tags are currently "anything that isn't a known category", so stray Shopify tags (event type, seasonal, internal) can leak into the color chip.
- The "Shop by event" row on the flowers page filters against category/subcategory only, so Weddings / Corporate / Social & Parties never match anything.

Planned changes:
- Define one canonical taxonomy module used by both the Shopify mapper and the UI: the five generalized categories, their subcategory slugs, the event tags (`weddings`, `corporate`, `social-parties`), the `ships-instantly` tag, and the known color tags.
- Match Shopify product types case-insensitively, with aliases so older product types ("Reception", "Aisle & Ceremony", "Sweetheart & Stage") map onto the current generalized categories instead of being dropped.
- Read the color tag only from the known color list, and read event tags into a new `events` field on each product.
- Wire the event row and category tabs to that taxonomy so both filter correctly; search keeps matching name, category, subcategory, color, and events.
- Product detail and card display stay visually the same — this is a data-mapping correction, not a redesign.

## 3. Verifying against your live store

The Shopify connection's access token has expired, so the live product types and tags can't be read right now. First step of implementation: reconnect Shopify, list the products, and confirm which product types and tags actually exist — then the alias map above is built from your real data rather than assumptions. If anything in the store doesn't fit the five categories, I'll flag it with the exact tag/type to add in Shopify.

## 4. "Ships instantly" becomes "Available now"

Every shopper-facing use of "Ships instantly" is reworded to "Available now" — product card badges, the product page badge, the filter toggle on the shop and category pages, quick view, and the supporting copy under the Rent / Buy buttons. The opposite state stays "Made to order". The underlying Shopify tag keeps its current name (`ships-instantly`) so nothing has to be re-tagged in your store; only the wording on the site changes.

## Technical notes

- New `src/lib/taxonomy.ts`: canonical categories, subcategory slugs, product-type alias map, color tag list, event tags.
- `src/lib/shopify.ts`: `extractMeta` rewritten to use taxonomy (case-insensitive, alias-aware); `MappedProduct` gains `events: string[]`; `SHIPS_INSTANTLY_TAG` value unchanged.
- `src/components/shop-data.tsx`: `categoryGroups` / `filterTabs` / `subcatMeta` derived from taxonomy; `StockBadge` and card copy read "Available now".
- `src/routes/flowers.index.tsx`: category tab and event filter use taxonomy matching; event filter checks `p.events`; filter toggle relabeled.
- `src/lib/lead-time.ts`, `src/routes/flowers.$slug.tsx`, `src/components/quick-view.tsx`, `src/components/add-to-cart-flow.tsx`, `src/routes/how-it-works.tsx`: label/copy pass for "Available now".
- `public/favicon.ico` regenerated from the monogram; head links unchanged.

