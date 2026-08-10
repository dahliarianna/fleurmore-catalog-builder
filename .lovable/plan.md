# Finish checkout so shoppers can actually buy

## What I tested (live, just now)

I ran your real Shopify Storefront API and followed the checkout link end to end. The checkout code on the site is already complete and wired correctly — the cart is created in Shopify, lines carry event date and Rent/Purchase attributes, the deposit line syncs, and the button opens Shopify's hosted checkout. Two things outside the code are blocking real orders:

1. **Every catalog variant is out of stock.** All Rent and Buy variants return `availableForSale: false`. When a cart is created with one of them, Shopify silently drops the line (`totalQuantity: 0`), the checkout URL then has nothing in it, and it redirects to the store home page. This is why checkout looks broken. The hidden "Refundable Damage Deposit" product is the only purchasable item in the store right now.
2. **No payment provider is active.** The store reports zero accepted card brands and zero digital wallets, which is expected for an unclaimed development store. Even with stock fixed, the checkout page cannot take a payment until the store is claimed and a provider is turned on.

## Step 1 — Make all 83 products purchasable

For a made-to-order/rental catalog, stock counts are the wrong model: each piece is built per order, so items should never go out of stock automatically. I'll update every product variant in Shopify to **continue selling when out of stock** (inventory policy `CONTINUE`), which flips `availableForSale` to true while still leaving you real inventory counts to look at in admin if you want them.

Done in batches with the Shopify batch variant tools (one approval per batch). After the update I'll re-run the same live test: create a cart with a real Rent variant, confirm `totalQuantity: 1`, and confirm the checkout URL loads Shopify's checkout instead of bouncing to the home page.

If you'd rather track true stock on some pieces, tell me which and I'll leave those on `DENY` and let the site show them as unavailable.

## Step 2 — Turn on payments (your action, in Shopify admin)

1. **Claim the store** — I can trigger the Claim Store flow from here. Claiming starts your 120-day Shopify trial and is required before a payment provider can go live.
2. In Shopify admin → **Settings → Payments**, activate Shopify Payments (or PayPal / another provider).
3. To rehearse before going live, enable the test gateway: Settings → Payments → **Bogus Gateway / test mode**. That lets us place a full test order with a fake card and confirm your order-confirmation email fires through the existing webhook.

## Step 3 — Harden the checkout path in the app

Small code changes so a problem like today's is visible instead of silent:

- **Fail loudly on dropped lines.** In `src/stores/cartStore.ts`, after a cart create/add, compare the cart's `totalQuantity` with what we sent; if Shopify dropped the line, show a toast ("This piece is currently unavailable — please contact us") and don't leave a phantom item in the local cart.
- **Gate the buttons on availability.** Product cards, the product page, and the Rent/Reserve sheet already read `available` from the mapped product; I'll make an unavailable variant disable the button with a clear "Currently unavailable" label rather than adding to a cart that Shopify will reject.
- **Same-tab checkout on mobile.** Keep the new-tab behavior on desktop, but navigate in place on small screens where popups are commonly blocked, so tapping "Checkout with Shopify" never appears to do nothing.
- **Return-from-checkout cleanup.** The `useCartSync` hook already clears the cart after a completed order; I'll verify it runs on the root route and clears the deposit line too.

## Step 4 — Verify the full purchase

With test payments on, I'll walk a real flow in the browser: add a rental to cart, confirm the deposit line appears, open Shopify checkout, pay with the test card, and confirm the order lands in Shopify admin with the event date attribute and that the confirmation email sends.

## Technical notes

- Blocker cause is data/config, not code: variant `inventoryPolicy = DENY` with zero on-hand, plus no active payment gateway.
- Storefront API version stays `2025-07`; checkout URLs keep the `channel=online_store` parameter.
- No change to pricing, the 25% deposit model, taxonomy, or product content.
