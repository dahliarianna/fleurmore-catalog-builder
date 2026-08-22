# Remove storefront split-payment selector + new homepage hero image

Downpay stays active at Shopify checkout (it defaults to 50% there, and the user confirmed that flow is correct). This plan removes the split-payment choice from the Fleurmore storefront so shoppers can no longer pick it themselves, and swaps the homepage hero photo for the newly uploaded image.

## 1. Remove the split-payment UI from product pages

- `src/routes/flowers.$slug.tsx` — delete the entire "Payment option" block (the "Rental payment" and "Purchase payment" sections with the Pay in full / Split payment pills, around lines 343-400), along with the `selectedRentPlanId` / `selectedBuyPlanId` state and plan lookups that feed it.
- `src/components/add-to-cart-flow.tsx` — remove the same Pay in full / Split payment toggle from the product action sheet (around lines 218-250), the `selectedSellingPlanId` state, and the deposit "due today" calculation.

## 2. Stop attaching selling plans to the cart

- In both files above, drop `sellingPlanId` and `checkoutChargeAmount` from the `addItem(...)` calls (flowers.$slug.tsx lines 302 and 328; add-to-cart-flow.tsx lines 149-150).
- `src/stores/cartStore.ts` — remove `sellingPlanId` / `checkoutChargeAmount` from `CartItem`, from the cart-line matching in `updateQuantity` / `removeItem` / duplicate checks, and from the Shopify cart mutation inputs, so every line is a plain pay-in-full line.
- `src/lib/cart-pricing.ts`, `src/components/cart.tsx`, `src/routes/checkout.tsx` — remove the now-unreachable split-payment display: the "Split payment" badge on cart lines, the "Total due today" / "Remaining balance" rows; the totals go back to a single "Total".
- Leave `src/lib/shopify.ts` untouched: it may keep fetching selling plans harmlessly, and the `unauthenticated_read_selling_plans` token scope stays valid.

Result: shoppers only ever see full prices on the storefront; Shopify checkout handles Downpay's 50% split automatically, exactly as it does today.

## 3. Replace the homepage hero image

- Upload the provided photo (`IMG_0155.JPG`) as a CDN asset: `lovable-assets create --file /mnt/user-uploads/IMG_0155.JPG --filename hero-fleurmore.jpg` → `src/assets/hero-fleurmore.jpg.asset.json`.
- `src/routes/index.tsx` — replace the `heroBride` import (`@/assets/collection-noir.jpg`) with the new asset pointer's URL, and update the alt text to describe the new photo (model in a sage-green gown with white and green hydrangea/orchid arrangements).
- The photo is landscape with the subject left-of-center; set `object-position` (about `object-[40%_center]`) so the model and floral arrangement stay in frame when the image is cropped to the portrait left column on desktop, and verify on mobile too.
- The old `collection-noir.jpg` import is also used elsewhere in the site (collections section images), so only the homepage hero usage changes.

## 4. Verify

- Build passes clean.
- Product page and action sheet show no payment-option selector; add to cart → cart drawer → review order show a single "Total".
- Homepage renders the new hero correctly cropped on desktop and mobile (screenshot check).
