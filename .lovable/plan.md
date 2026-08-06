# Cleaner product cards with hover actions and a single date step

## What changes on each product card

- Remove the category word overlaid on the top-left of every product image.
- Move the "Made to order" / "Ships instantly" note out of the image: it becomes a small, quiet line under the price, so the photo stays clean.
- On hover (desktop), a soft vertical stack of three round icon buttons fades in over the image:
  - Add to cart
  - Favorite (heart, filled when saved)
  - Quick look (eye)
- The heart no longer floats permanently in the corner; it lives in the hover stack. On touch devices the three icons are always visible at low emphasis so mobile users can still reach them.
- The two "Rent" / "Reserve" buttons are removed from the card face. Nothing is lost: the choice moves into the add-to-cart step below, and the price range stays under the name.

## What happens when someone clicks add to cart

One compact sheet opens with everything needed, in order:

1. Product thumbnail, name, and price range at the top.
2. Two toggle pills: **Rent** (shows rent price) and **Buy** (shows buy/reserve price). Rent is preselected.
3. The event-date calendar right below, using the existing window rules and "Order by" validation.
4. One primary button whose label follows the selection and stock status — Rent Now / Reserve to Rent / Buy Now / Reserve to Buy — disabled until a valid date is chosen.

Choosing the date saves it globally, exactly like the current event-date picker, so the rest of the site stays in sync. After confirming, the item is added to the cart in the chosen mode and the cart drawer opens.

## Quick look

The eye icon opens a lightweight preview: image, name, price range, stock line, short description, plus the same Rent/Buy + date flow inline, and a link to the full product page.

## Technical detail

- `src/components/shop-data.tsx` (`ProductCard`): drop the `p.tag` overlay and the absolute heart; drop the `StockBadge` from the image and render the stock line under the price; add a hover overlay (`opacity-0 group-hover:opacity-100`, always-on under `md`) with three icon buttons. Card stays a flex column with equal heights.
- New `src/components/add-to-cart-flow.tsx`: a shared sheet/dialog holding mode toggle + calendar + confirm, reusing `validateEventDate`/`eventDateWindow` from `src/lib/lead-time.ts`, `ctaCopy` for labels, `useEventDate().setDate` for persistence, and `useCartStore.addItem` with the correct `rentVariantId`/`buyVariantId`.
- Refactor the calendar grid out of `src/components/event-date.tsx` into a reusable inner component so the dialog and the new flow share one implementation.
- New `src/components/quick-look.tsx` for the preview modal, embedding the same flow component.
- Product detail page (`src/routes/flowers.$slug.tsx`) keeps its current Rent/Reserve buttons and event-date block unchanged.
