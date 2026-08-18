# Remove the 25% refundable damage deposit everywhere

The deposit no longer exists as a business rule. Right now the site still charges it: the cart adds a hidden "Refundable Damage Deposit" line to the Shopify cart, the cart drawer shows a deposit row in the total, and policy/legal copy still promises a 25% hold. This removes it end to end so shoppers pay the rental fee only, with tax and shipping calculated in Shopify checkout.

Note on the account page: it no longer renders the deposit card — the only leftovers there are two unused order fields and a "Deposit released" status label, which get cleaned up below.

## What changes for the customer

**Cart drawer** — no deposit row and no deposit note. The total is items only, with the existing "tax and shipping calculated at checkout" wording as the single money disclaimer.

**Checkout** — unchanged in structure: subtotal before tax and shipping, with shipping and tax collected in Shopify checkout. No deposit line, no deposit explainer.

**Product pages / How It Works / Order status** — the rental steps read "rental fee charged in full at checkout, nothing held" with no deposit mention. The expandable policy list drops the deposit paragraph.

**Terms and Privacy** — remove the refundable-deposit clauses and rewrite the damage/late-return language to say charges for missing or damaged pieces are billed separately if they occur, rather than deducted from a held deposit.

**Order emails** — the "deposit released" email is retired; order confirmation drops its deposit line.

## Shipping

Shipping stays a checkout-only cost: no shipping amounts are estimated or displayed on the cart, review page, or receipt. The existing "Tax and shipping are calculated at checkout" line is kept as the only reference.

## Technical notes

- `src/stores/cartStore.ts`: remove `syncDepositLine`, `depositLineId`, `depositQty`, their persisted keys, and every call site so no deposit variant is ever added to the Shopify cart. Keep the extended-rental line logic intact.
- `src/components/cart.tsx`: drop the deposit subtotal row, the deposit note, and the `@/lib/deposit` import; total becomes item total.
- `src/lib/deposit.ts`: delete. Move the two still-used helpers elsewhere first — `formatMoney` (used by `src/routes/receipt.tsx`) into `src/lib/utils.ts`, and the hidden handle constant into the existing `HIDDEN_HANDLES` set in `src/lib/products.functions.ts` / `src/components/search-suggest.tsx` as a plain string.
- `src/components/deposit-status.tsx` and `src/lib/email-templates/deposit-released.tsx`: delete; remove the template from `src/lib/email-templates/registry.ts`.
- `src/routes/api/public/shopify-order.ts`: remove deposit line detection, `DEPOSIT_RATE` math, `deposit_amount` / `deposit_state` writes, the `deposit-released` tag branch and its email dispatch.
- `src/routes/_authenticated/account.tsx`: drop `deposit_amount` / `deposit_state` from the select and the `Order` type, and remove the "Deposit released" status label.
- Copy edits: `src/lib/lead-time.ts` (policy list), `src/routes/how-it-works.tsx`, `src/routes/terms.tsx`, `src/routes/privacy.tsx`, `src/lib/email-templates/order-confirmed.tsx`, and any deposit wording under the Rent CTA in `src/routes/flowers.$slug.tsx`.
- Database columns `orders.deposit_amount` / `deposit_state` are left in place (harmless, keeps historical rows readable) but are no longer written or read.
- Shopify side: the "Refundable Damage Deposit" product stops being used by the site. Archiving or deleting it in Shopify admin is optional and up to you.
