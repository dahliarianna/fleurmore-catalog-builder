# Checkout page: condensed layout with order summary on top

## Goal
Shorten the `/checkout` page so it feels compact and scannable, and move the order summary above the fold — especially on mobile — so shoppers never lose track of what they are paying for. Preserve all current behavior (event date, extended rental, auth, guest checkout, CTA, and rental terms).

## Changes

### 1. Move order summary to the top
- Make the order summary the first meaningful block after the page title.
- Keep it compact: show only the item list, the extended-rental checkbox (when applicable), the subtotal/breakdown, and the Checkout CTA.
- Remove the large `aside` wrapper; use a single card at the top of the content column, then let the remaining sections follow below.
- On desktop, the summary can still be sticky on the right side in a two-column layout, but the mobile view will render it first.

### 2. Compact the rental terms band
- Convert the three-column band into a single horizontal row with a small icon + short label for each term (e.g., clock, truck, pencil) so it no longer pushes the summary below the fold.
- Keep the same content from `src/lib/rental-terms.ts`; only change the component presentation.
- File to edit: `src/components/rental-terms-band.tsx`.

### 3. Tighten the account / guest section
- Replace the two large side-by-side cards with a single compact bar.
- If the user is signed in: show one line: "Checking out as {email}."
- If the user is signed out: show a row with "Checkout as guest" as the primary action and a small "Sign in to save your order" link that opens the auth flow.
- Keep all the same links and redirects (`/auth?redirect=/checkout`).

### 4. Inline the event date picker
- Keep the current date picker component but make it a compact horizontal row with a single inline line of context (e.g., "Order by Aug 19 to arrive in time").
- Keep the ability to open the calendar dialog and change the date.

### 5. Add a sticky CTA on mobile (optional safeguard)
- Keep the Checkout button in the summary card, but ensure it remains visible when the summary is at the top.
- Remove unused commented-out code blocks from `src/routes/checkout.tsx` to clean up the file.

## Files to edit
- `src/routes/checkout.tsx` — restructure layout, move summary, compact account/event-date blocks.
- `src/components/rental-terms-band.tsx` — condense the three terms into a compact horizontal row.

## No changes to
- Business logic: `src/stores/cartStore.ts`, `src/lib/rental-terms.ts`, `src/lib/shopify.ts`, auth, pricing, or meta tracking remain unchanged.
- Event date calendar behavior.
- Extended rental calculation.
- Shopify checkout redirect.

## Verification
- Build the app and confirm no TypeScript errors.
- Check `/checkout` at mobile and desktop widths: the order summary should appear first, the page should be shorter, and the Checkout button should be visible without excessive scrolling.
