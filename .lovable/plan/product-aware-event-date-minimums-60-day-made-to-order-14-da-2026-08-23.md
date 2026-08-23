# Product-aware event date minimums (60-day made-to-order, 14-day available-now)

## Goal

Enforce lead-time at the calendar level instead of after-the-fact warnings:

- **Made-to-order products** (everything except bouquets and "Available now"): dates within **60 days** of today are greyed out and cannot be selected.
- **Available-now products**: dates within **14 days** of today are greyed out and cannot be selected.
- **Bouquets**: unchanged — no event date at all.

## Current state (confirmed)

- One global event date is saved per shopper (localStorage) and shared by the header picker, product pages, add-to-cart sheet, and checkout.
- Today the calendar floor is 14 days for everyone (`eventDateWindow()` in `src/lib/lead-time.ts`); a date 14–59 days out saves fine and made-to-order products only show a soft "too soon" note while their add-to-cart button is disabled.
- Cart lines don't record whether the product is available-now, so checkout can't currently re-validate per product type.

## Design decision

Because one saved date serves the whole site, the **header/global picker keeps the 14-day floor** (the loosest rule, so available-now shoppers aren't blocked). The **60-day rule is enforced in product context**: the calendar opened from a made-to-order product page or its add-to-cart sheet greys out dates inside 60 days, and checkout re-validates against the strictest item in the cart.

## Changes

### 1. `src/lib/lead-time.ts` — lead-time-aware window + validation
- Add `leadDaysFor(shipsInstantly)` → `60` for made-to-order, `14` for available-now.
- `eventDateWindow(minDays?)` accepts an override so surfaces can tighten the floor; default stays 14.
- `validateEventDate(d, { shipsInstantly }?)`: when called with a made-to-order context and the date is under 60 days out, return `ok: false` with error "This piece is made to order — choose {earliest date} or later." Available-now context keeps the 14-day rule. Calls without context behave exactly as today.

### 2. `src/components/event-date.tsx` — context-aware calendar & dialog
- `EventCalendar` accepts an optional `minDays` prop; days inside that window render disabled (same styling as today's out-of-range days).
- The date dialog can be opened with a required minimum (e.g. `setOpen(true, { minDays: 60 })`). When a minimum is in effect, invalid draft dates disable "Save date" and show the made-to-order error message.
- Header button opens with no override (14-day floor, unchanged).

### 3. Product page — `src/routes/flowers.$slug.tsx`
- Validation uses the product's type (`shipsInstantly`), so a saved date under 60 days out on a made-to-order piece shows a clear "Your saved date is too soon for this piece" state with a "Pick a later date" button that opens the dialog with the 60-day floor.
- The `EventDatePicker` opens the dialog with the product's minimum.
- Bouquets: unchanged (no date UI).

### 4. Add-to-cart sheet — `src/components/add-to-cart-flow.tsx`
- Pass the product's minimum to `EventCalendar` (60 or 14) so impossible dates are unselectable at the moment of adding.
- Validation uses the product context so the inline error and disabled CTA are consistent.

### 5. Cart + checkout — `src/stores/cartStore.ts`, `src/routes/checkout.tsx`
- `CartItem` gains a `shipsInstantly` flag, set at add time (bouquets excluded from date logic as today).
- Checkout computes the strictest requirement across cart lines: any made-to-order line → 60-day floor; otherwise 14. If the saved date violates it, the event-date row shows a bordeaux warning and the checkout button is blocked until the shopper picks a valid date (Change opens the dialog with that floor).
- This closes the loophole where a shopper adds items with a valid date, then moves the date earlier from the header picker.

## Out of scope
- No changes to Shopify, Downpay split payments, or bouquet buy-now flow.
- Header picker behavior otherwise unchanged.

## Verification
- Playwright: made-to-order product → dates within 60 days disabled in both the product-page dialog and the add-to-cart sheet; available-now product → only dates within 14 days disabled; bouquet → no date UI.
- Set a near date via the header, then open a made-to-order product → "pick a later date" prompt appears, CTA disabled.
- Checkout with a made-to-order line and a too-soon date → warning + blocked checkout; fixing the date unblocks it.
- `build:dev` green.
