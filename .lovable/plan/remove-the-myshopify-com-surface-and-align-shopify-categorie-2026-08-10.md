# Remove the myshopify.com surface and align Shopify categories

## 1. Why the "catalog-builder" link shows up

The screenshot is Shopify's own search-engine preview for its hosted storefront page (`fleurmore-catalog-builder-...myshopify.com/products/...`). Fleurmore's real site is served from fleurmore.com by this app; Shopify is only the product/checkout backend. Two separate things need to happen:

- **In Shopify (settings, not code):** turn off / password-protect the Online Store sales channel so Shopify's own product pages stop being crawled and indexed. Shopify's primary domain cannot be fleurmore.com, because that domain already points at this app. I'll walk you through the exact toggles; that part can't be done from code.
- **In the app (code):** remove every shopper-visible link that sends people to the myshopify domain.

## 2. Code changes: purge shopper-facing myshopify links

Confirmed today, the only shopper-visible myshopify links are on the Order Status page — three links to Shopify-hosted account pages (`/account`, `/account/login`, `/account/orders`) that are leftovers from before the native Fleurmore portal existed.

- Point those at the in-app portal instead: `/auth` for sign-in and `/account` for orders and saved items.
- Delete the now-unused Shopify account URL constants.

Two myshopify usages stay, and neither is shopper-visible in search:

- The Storefront API endpoint (a background API call, never a page a shopper or crawler sees).
- The checkout URL Shopify returns — Shopify-hosted checkout always runs on its own domain unless you buy a Shopify plan that lets you attach a checkout subdomain. Worth doing later; not part of this change.

Also verified: sitemap, robots.txt, canonical tags, and structured data all already use fleurmore.com only.

## 3. Align Shopify categories with the site

The site's taxonomy is five groups: Centerpieces, Ceremony, Head Table & Stage, Bar & Accent, Entryway, with sub-category slugs under each (low-centerpieces, tall-centerpieces, pedestal-arrangements, aisle-arrangements, altar-arrangements, sweetheart-table, stage-arrangements, podium-pieces, bar-arrangements, cake-florals, welcome-table, entry-arrangements, floral-columns).

Products are read from Shopify with `productType` as the group and tags carrying the sub-category slug, so any product whose Shopify `productType` is an older name (e.g. "Reception", "Cake & Extras") or whose tags lack a valid sub-category slug lands in the wrong place on the site.

Plan:
1. Reconnect Shopify — the stored access token has expired, so I can't read the catalog right now. A reconnect prompt comes first.
2. Pull the full product list and report which products have a `productType` or sub-category tag outside the current taxonomy.
3. Batch-update those products so `productType` is one of the five group names and each carries exactly one valid sub-category slug tag, leaving color tags and `ships-instantly` intact.

I'll show you the proposed per-product mapping before applying anything, since these edits hit the live store.

## Technical notes

- `src/routes/order-status.tsx`: swap the three Shopify account links for `<Link to="/auth">` / `<Link to="/account">`.
- `src/lib/shopify.ts`: remove `SHOPIFY_ACCOUNT_URL`, `SHOPIFY_LOGIN_URL`, `SHOPIFY_ORDERS_URL`; keep the domain constant for the Storefront API and cart.
- Shopify edits use the batch product update tool (one approval), matched to `categoryGroups` / `SUBCAT_SLUGS`.
