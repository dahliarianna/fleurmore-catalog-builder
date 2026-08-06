# Bottom-right card actions + a real Quick View popup

Two changes to the product card behavior.

## 1. Move the action buttons to the bottom-right corner

The three small round buttons (add to cart, favorite, quick view) currently sit in the top-right corner of the product image. They move to the bottom-right corner, keeping the same size, spacing, stacked layout, always-tappable behavior on mobile, and hover reveal on desktop.

## 2. Quick View becomes an image-browsing popup

Today Quick View opens the same rent/buy + calendar sheet as Add to Cart. It becomes its own lightweight popup focused on the photos:

- A scrollable gallery of all product images for that item (vertical scroll on mobile, with thumbnails to jump between shots).
- Product name, price range, and the ships-instantly / made-to-order line.
- Short description text.
- Two footer actions: "Add to cart" (which hands off to the existing rent/buy + date sheet) and "View full details" (link to the product page).
- Closes on backdrop tap, close button, and Escape.

Add to Cart keeps its current behavior: it opens the rent/buy choice with the date calendar.

## Technical detail

- `src/components/shop-data.tsx`: reposition the corner action stack from `top-2.5` to `bottom-2.5` (still `right-2.5`, outside the `Link`).
- New `src/components/quick-view.tsx`: `QuickViewSheet` renders the popup using `p.gallery` (already mapped from Shopify's first 5 images in `src/lib/shopify.ts`), with a scroll container plus thumbnail buttons and an Escape-key handler.
- `src/components/add-to-cart-flow.tsx`: drop the `variant="quick"` branch so `ProductActionSheet` is purely the rent/buy + calendar step; Quick View opens `QuickViewSheet` instead and can escalate into it from its footer button.
