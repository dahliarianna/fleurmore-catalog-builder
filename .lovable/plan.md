# Migrate the Fleurmore catalog to Shopify (inventory + variants)

## Why

Your 83 products currently live in a static file (`src/components/catalog-products.ts`) with no real inventory counts, no stock alerts, and no variant structure beyond a rent-vs-buy price label. Shopify gives you live inventory tracking, variants, low-stock alerts, order/fulfillment management, and a real checkout — exactly what you asked for. A new development store has already been created and connected (free to build on; claim within 30 days to keep it).

## How rent vs. buy maps to Shopify

Each Fleurmore product becomes **one Shopify product** with two variants under a "Purchase" option:
- **Rent** — the rental price (e.g. $48)
- **Buy** — the keep-it price at ~2.5x rental (e.g. $120)

Inventory is tracked per variant (you can stock rentals and purchases separately), and the FB supplier code stays as the SKU on each variant so you can match back to the supplier catalog.

## Steps

### 1. Create products in Shopify
Push all 83 existing products into the new Shopify store via batch create calls, each with:
- Title (the Fleurmore romantic name), description (blurb + details), tags (category/subcategory + color palette)
- Two variants — Rent and Buy — with prices and the FB SKU
- The existing gallery images attached
- Inventory tracking enabled (`inventory_management: shopify`) with a starting stock level per variant (we'll set a sensible default like 25 rentals / 10 buy, and you can adjust in the Shopify admin)

### 2. Resolve Shopify API credentials in code
- Fetch the **store permanent domain** and **Storefront access token** via the Shopify tools and store them as constants.
- Add a `storefrontApiRequest()` helper using the `2025-07` API version.

### 3. Replace the static catalog with live Shopify data
- Add a server function / loader that fetches products from the Storefront API (with images, variants, prices, inventory).
- Rewrite `src/components/catalog-products.ts` and `shop-data.tsx` so the product grid, product detail page, category pages, search, and shop-by-color all read from Shopify data instead of the static array. Existing category structure, filters, favorites, and the gallery UI stay — they just consume live data.

### 4. Rebuild the cart + checkout on Shopify
- Replace the current localStorage cart with a Zustand cart store backed by Shopify's Storefront Cart API (`cartCreate` / `cartLinesAdd` / `cartLinesUpdate` / `cartLinesRemove`).
- "Rent" and "Buy Now" buttons add the matching variant to the Shopify cart.
- Checkout opens Shopify's hosted checkout URL (`channel=online_store`, new tab) — no manual URLs.
- Add the `useCartSync` hook so the cart clears after a completed checkout.

### 5. Keep the event-date, favorites, and design
The event-date picker, favorites system, ivory/bordeaux design, hero, and all existing routes stay as-is. They layer on top of Shopify data.

## What you'll manage going forward
- Inventory counts, variant restocks, pricing, and orders → **Shopify admin**
- Storefront layout, content, and styling → **Lovable** (this project)

## Scope / cost note
Creating products and building the storefront is free on the development store. A paid Shopify subscription is only needed once you claim the store and the 120-day trial ends and you're ready to sell. Inventory and variants work during development.
