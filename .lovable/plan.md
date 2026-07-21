## Plan

1. **Fix product card click behavior**
   - Make each product card route reliably to its product detail page.
   - Keep the heart button clickable without blocking the rest of the card.
   - Add a clear visible “View details” affordance so it’s obvious each item opens a page.

2. **Ensure every product detail page has shopping controls**
   - Verify `/flowers/$slug` displays the product description, image gallery, quantity selector, heart/favorite controls, and Add to Cart.
   - If the detail route is failing because of route nesting or product links, correct the routing structure so product URLs open directly.

3. **Add quick shopping controls on product cards**
   - Add an Add to Cart button on each product card.
   - Keep quantity selection on the individual product page, where it applies to that specific product.

4. **Verify in the browser**
   - Click a product from `/flowers` and confirm it lands on the matching product page.
   - Click heart and Add to Cart and confirm the header badges/cart drawer update.

## Technical details

- `src/components/shop-data.tsx` currently renders product cards as TanStack `Link`s to `/flowers/$slug`, and the route exists in `src/routes/flowers.$slug.tsx`.
- The route tree also contains `/flowers/$slug`, so the likely fix is in the card interaction/overlay behavior and final browser verification, not creating a new route from scratch.