# Fleurmore → Shopify Migration Plan

## Goal
Move all 83 products from the static local catalog into a live Shopify store, then rewire the storefront so inventory, variants, cart, and checkout are powered by Shopify — while keeping the existing Fleurmore design, rent/buy pricing model, and event-date features intact.

## Current state (confirmed)
- 83 products in `src/components/catalog-products.ts`, each with: name, rental price (`$38`–`$340`), colorway tag, blurb, details, and a 3-image gallery.
- 4 categories × 8 subcategories (Bridal, Wedding Party, Ceremony, Reception).
- Buy price = rental × 2.5 (derived in `shop-data.tsx`).
- Cart (`src/components/cart.tsx`) is a React-context + localStorage store with a slide-out drawer. Checkout (`src/routes/checkout.tsx`) is a custom multi-step form — no real payment processor.
- Shopify integration is **enabled**; the dev store is **not yet claimed**.
- Product images live locally in `src/assets/catalog/*.jpg`.

## Step 1 — Claim the store (you do this)
I'll trigger the "Claim Store" action. It opens Shopify's own sign-in flow. **Use whichever email you want for your Shopify account** — it's completely independent of your Lovable email. That account becomes the store owner. The 120-day free trial starts when you claim.

## Step 2 — Resolve Shopify credentials
After the claim, I'll fetch the **store permanent domain** and **storefront access token** via the Shopify tools, and store them as app secrets/constants so the storefront can call the Storefront API (2025-07 version).

## Step 3 — Push all 83 products into Shopify
I'll batch-create the products using the Shopify `batch_create_products` tool (20 per batch → 5 batches). Each product will include:
- **Title** = product name (already romantic, unique)
- **Body (HTML)** = blurb + details rendered as a formatted description
- **Product type** = category (Bridal / Wedding Party / Ceremony / Reception)
- **Tags** = subcategory + colorway (e.g. `centerpieces, Ivory + Sage`)
- **Variants**: two variants per product via an "Ownership" option:
  - `Rent` → the rental price (e.g. `$62`)
  - `Buy` → buy price (rental × 2.5, e.g. `$155`)
  - Both with `requires_shipping: true` and `inventory_management: shopify` (inventory tracked, starting stock set to a sensible default you can edit in admin)
- **Images**: the primary product photo (the `img` field) uploaded as the first Shopify image; the remaining gallery shots uploaded as additional images.

> This gives you real inventory counts, per-variant pricing, and a Shopify admin you can manage directly — exactly what you wanted for tracking stock.

## Step 4 — Build the Storefront API layer
Create `src/lib/shopify.ts` with:
- Constants: `SHOPIFY_STORE_PERMANENT_DOMAIN`, `SHOPIFY_STOREFRONT_TOKEN`, `SHOPIFY_API_VERSION = '2025-07'`.
- `storefrontApiRequest(query, variables)` helper (with the 402 billing-required toast handling per the integration spec).
- Product query, cart create/add/update/remove mutations.

## Step 5 — Replace the static catalog with live Shopify data
- Add a `useShopifyProducts()` hook (TanStack Query) that fetches from the Storefront API.
- Refactor `flowers.index.tsx`, `flowers.category.$slug.tsx`, `flowers.$slug.tsx`, `collections.tsx`, `shop-by-color.tsx`, and `search.tsx` to read product data (title, price, images, description, variants, handle) from Shopify instead of `catalog-products.ts`.
- Product detail pages use Shopify variant IDs for the Rent/Buy buttons and the gallery from Shopify image edges.
- Keep the existing ivory-matte frame, corner ticks, gallery tabs, quantity stepper, event-date picker, and sticky mobile CTA — they all stay, just fed by Shopify data.
- Map the Shopify `handle` to the route (`/flowers/$handle`) so existing links and SEO keep working.

## Step 6 — Rebuild cart + checkout with Shopify
- Install `zustand` and replace `src/components/cart.tsx` with a Zustand store (`src/stores/cartStore.ts`) backed by the Shopify Storefront cart API: `cartCreate` on first add, `cartLinesAdd`, `cartLinesUpdate`, `cartLinesRemove`, persistent `cartId`/`checkoutUrl` in localStorage.
- Cart drawer keeps its current Fleurmore look (rent/buy badges, line items, stepper) but each add/update/remove now syncs to Shopify in real time.
- Checkout button calls `window.open(checkoutUrl, '_blank')` using the Shopify checkout URL (with `channel=online_store`), replacing the custom `/checkout` multi-step form.
- Add the `useCartSync` hook to `__root.tsx` so the cart clears after a completed checkout.

## Step 7 — Verify
- Build passes, no console errors.
- Products load from Shopify on `/flowers`, category pages, search, and product detail.
- Add to cart (Rent and Buy) works and reflects in the Shopify admin as a cart.
- Checkout opens the Shopify checkout page in a new tab.
- Empty-product and 402-billing edge states handled gracefully.

## What stays the same
- All Fleurmore styling (ivory/bordeaux theme, Cormorant + Inter typography, hero, mega-menu, footer).
- Event-date picker, favorites, product gallery, quantity stepper, sticky mobile bar.
- Routing structure and URLs (Shopify handles replace local slugs 1:1).

## What you'll gain
- A real Shopify admin to track inventory, variants, orders, and fulfillment.
- Live payment processing through Shopify checkout (once you're on a paid plan after the 120-day trial).
- Per-variant stock control you can edit anytime without touching code.
