# Plan: Bouquet lead-time wording and "Ready to ship" rename

## Goal
Make bouquet fulfillment expectations clearer and stop using the misleading "Ready to ship" label across the storefront.

## Scope
- `src/lib/lead-time.ts` — gift-bouquet CTA copy and tooltip copy
- `src/components/shop-data.tsx` — product-card stock badge + stock line
- `src/components/quick-view.tsx` — quick-view stock line
- `src/components/add-to-cart-flow.tsx` — action-sheet stock line

## Changes

### 1. Bouquet lead-time copy
In `src/lib/lead-time.ts`:
- Change the `giftBouquet` `line` from:  
  `In stock — ships within 1-2 business days.`  
  to:  
  `Ships within 12-15 business days.`
- Add a second line directly below it:  
  `Need it sooner? Contact our florist to check rush options.`
- The second line should link to `/contact` so shoppers can reach out quickly.
- Keep the bouquet CTA label as `Buy Now` (rental is not offered for gift bouquets).

### 2. Rename "Ready to ship" everywhere
Replace the boolean `shipsInstantly` display label with the more accurate term:  
**"Available now"**

| Old copy | New copy |
| --- | --- |
| Ready to ship | Available now |
| In stock and ready to ship — arrives 2-5 days before your event date. | In stock — arrives 2-5 days before your event date. |
| In stock — your rental ships within 1-2 business days. | In stock — your rental ships within 1-2 business days. (remove only if it still exists) |

Keep **"Made to order"** unchanged for made-to-order items.

### 3. Files to update
1. `src/lib/lead-time.ts` — `ctaCopy` giftBouquet block, `ctaTooltip` in-stock line
2. `src/components/shop-data.tsx` — `StockBadge` text and product-card stock line
3. `src/components/quick-view.tsx` — quick-view stock line
4. `src/components/add-to-cart-flow.tsx` — action-sheet stock line

## Outcome
- Bouquet pages show the real 12-15 business day lead time and a clear path to request a rush order.
- "Ready to ship" is removed from cards, badges, quick view, and the action sheet, replaced by "Available now".
- No functional logic changes; only copy/label updates.
