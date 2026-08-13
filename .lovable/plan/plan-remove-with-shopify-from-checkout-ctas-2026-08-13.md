# Plan: Remove "with Shopify" from checkout CTAs

## Goal
Make the checkout call-to-action feel brand-native by changing the button label from "Checkout with Shopify" to simply "Checkout" across the cart drawer and the /checkout page. Keep the security reassurance line but remove the Shopify name where it appears next to the CTA.

## Changes
1. `src/routes/checkout.tsx` — line 230: change button text to "Checkout".
2. `src/routes/checkout.tsx` — line 233: change subtext from "Secure checkout via Shopify" to "Secure checkout".
3. `src/components/cart.tsx` — line 165: change button text to "Checkout".
4. `src/components/cart.tsx` — line 170: change subtext from "Secure checkout powered by Shopify" to "Secure checkout".

No functional or backend changes; Shopify still processes the payment on redirect.
