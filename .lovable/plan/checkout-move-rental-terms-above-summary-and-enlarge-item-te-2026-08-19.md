# Checkout: move rental terms above summary and enlarge item text

## Goal
Rearrange `/checkout` so the rental terms reassurance band sits at the top of the page, and make the order summary item text larger and easier to read.

## Changes

### 1. Move RentalTermsBand to the top
- In `src/routes/checkout.tsx`, render `<RentalTermsBand />` before the order summary card instead of after it.
- Keep the same `mb-6` / `mb-8` spacing so the page stays compact and balanced.
- Resulting order:
  ```text
  ← Continue shopping
  Checkout
  [Rental terms band]
  [Order summary card]
  ```

### 2. Enlarge order summary item text
Inside the order summary `<ul>` item row:
- Product name: `text-sm` → `text-base`.
- Mode / qty line: `text-xs` → `text-sm`.
- Price: `text-sm` → `text-base`.
- Optional: bump thumbnail from `w-14 h-[4.5rem]` to `w-16 h-20` so it scales with the larger text.

## Files to edit
- `src/routes/checkout.tsx` — reorder band and enlarge item typography.

## No changes to
- Business logic, cart totals, event date, auth, CTA, or `src/components/rental-terms-band.tsx` styling.

## Verification
- Build clean.
- Check `/checkout` at 393px and desktop: rental terms band is the first card after the title, and the item names/prices are noticeably larger.
