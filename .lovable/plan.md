## Changes

### 1. Simpler, smaller Add to Cart on product cards
In `src/components/shop-data.tsx` `ProductCard`:
- Replace the full-width rectangular "Add to Cart" button with a compact icon-style button (small pill with a shopping bag icon + "Add" label, or icon-only) sized ~32px tall, sitting inline next to the price.
- Remove the separate "View details →" text link since the whole card is already clickable.
- Keep the heart favorite as-is (icon button, top-right of image).

Resulting card footer layout:
```
[Name]                    ♡
[Category · $price]  [+ Add]
```

### 2. Easy "Back" navigation on product detail page
In `src/routes/flowers.$slug.tsx`:
- Add a prominent "← Back" button at the top of the page (above the breadcrumb), using `router.history.back()` so it returns to wherever the user came from (shop index, category page, search results, favorites, home).
- Fallback: if there's no history entry (direct load), link back to `/flowers`.
- Keep the existing breadcrumb underneath for context.

No other files change. No business-logic or data changes.
