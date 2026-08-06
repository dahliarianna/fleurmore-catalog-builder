# Rental security deposit (25%, refundable)

Switch rentals from a 15% "part payment" deposit to the standard event-rental model: full rental fee charged at checkout, plus a separate **25% refundable damage deposit** released within 5 business days of return. Buy stays exactly as it is (full price, no deposit).

## What changes for the customer

**On every product page, under the Rent button**
A short line next to "Reserve to Rent" / "Rent Now":
"Full rental fee at checkout + 25% refundable damage deposit ($XX), released within 5 business days of return." — the dollar amount is calculated from that product's rental price, so it's never a surprise.

**In the cart drawer**
A one-line note under the total when any rental is in the cart, showing the deposit amount for the rental items.

**On the checkout page**
Order summary is relabeled and recalculated:
- Rental fee (full amount, charged now)
- Purchases
- Shipping (both ways)
- Refundable damage deposit — 25% of the rental subtotal (currently 15%)
- Total due today

Plus a short explainer block: what the deposit covers, that it's returned in full when the pieces come back in good condition, and that it's released within 5 business days of the crate scanning back into the studio.

**How It Works and policy copy**
Replace the current vague "small refundable deposit" / "$200 deposit" lines with the real rule: full rental fee upfront + 25% refundable damage deposit, released within 5 business days of return. Add the deposit terms to the expandable policy list so it appears everywhere the policy already shows (product page, checkout, How It Works, order status).

## One thing to know about the hold vs. charge

You asked to *hold* the deposit on the card rather than charge it. Shopify's hosted checkout cannot place a separate card authorization hold on top of the order — a deposit has to be a real charged line item that we refund after return. So the site will describe it accurately as "charged at checkout and refunded within 5 business days of return" rather than promising a hold. If you'd rather have a true pre-authorization later, that needs a deposit app from the Shopify App Store; I can wire messaging to that instead once it's installed.

Also: for the deposit to actually appear on the Shopify order, it needs a "Refundable Damage Deposit" product in Shopify that gets added as a cart line alongside each rental. This plan builds the pricing, math and messaging first; say the word and I'll add that Shopify product and auto-attach the deposit line in the same pass.

## Technical notes

- New `src/lib/deposit.ts`: `DEPOSIT_RATE = 0.25`, `DEPOSIT_RELEASE_DAYS = 5`, `depositFor(rentalSubtotal)`, and the canonical deposit sentence used across the UI. Single source of truth.
- `src/routes/flowers.$slug.tsx`: render the deposit line under the Rent CTA (desktop block near `cta.line`; keep the mobile sticky bar text unchanged to avoid crowding).
- `src/components/cart.tsx`: deposit note in the footer, computed from rental-mode items only.
- `src/routes/checkout.tsx`: replace `Math.round(rentalSubtotal * 0.15)` with `depositFor(...)`, split subtotal into rental vs. purchase rows, relabel to "Refundable damage deposit", add the explainer block.
- `src/lib/lead-time.ts`: append deposit terms to `CANCELLATION_POLICY_FULL`.
- `src/routes/how-it-works.tsx`: update the three deposit-related copy lines.
