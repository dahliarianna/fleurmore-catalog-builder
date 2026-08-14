# Meta Pixel installation for Fleurmore

## Goal
Install the Meta (Facebook) Pixel across the Fleurmore storefront so it loads on every page, tracks standard events, and stays compatible with TanStack Router client-side navigation.

## Safety note
You are sharing a **Pixel ID** (public JavaScript identifier), which is designed to be visible in the browser. This is safe to paste into source code. The separate **Conversions API access token** is not needed for browser-only tracking and should remain a secret if you ever enable it later.

## What we will build
1. **Global base pixel in the document head**  
   Add the standard Meta Pixel `<script>` and `<noscript>` tags to `src/routes/__root.tsx` so the base code is present on every page and `PageView` fires on the initial load.

2. **Route-change PageView tracking**  
   Create a client-only `MetaPixel` component that calls `fbq('track', 'PageView')` whenever TanStack Router completes a navigation, since the base script alone does not re-fire on SPA route changes.

3. **Event helper and tracking calls**  
   Add a lightweight `trackMetaEvent(name, params)` helper. Wire it up for the standard e-commerce events that are meaningful to Fleurmore:
   - `ViewContent` when a product detail page loads.
   - `AddToCart` when an item is added to the cart.
   - `InitiateCheckout` when the shopper proceeds from the cart to the review page.
   - `Purchase` when the order confirmation / receipt page is shown after a successful Shopify checkout.
   - `Search` when a search is executed.
   - `CompleteRegistration` when a shopper successfully signs up.

4. **Privacy / compliance guard**  
   Skip firing any pixel events until the browser has hydrated, and guard against `fbq` being undefined in case an ad-blocker or script error prevents the base code from loading.

## Technical details
- The Pixel ID `2004180390245798` will be stored in a single constant exported from a small module so it is easy to update if you ever switch pixels.
- The component will be placed once inside `src/routes/__root.tsx` and wrapped with a client-only guard so it never executes during SSR.
- Event metadata will use the actual product values available in the app (product title, price, currency, cart value, order value from the receipt route, etc.).

## Success criteria
- Meta Pixel base code appears in `<head>` on every route.
- `fbq('track', 'PageView')` fires on the initial page load and on every subsequent client-side navigation.
- `ViewContent`, `AddToCart`, `InitiateCheckout`, `Purchase`, `Search`, and `CompleteRegistration` events fire with the correct data at the appropriate user actions.
