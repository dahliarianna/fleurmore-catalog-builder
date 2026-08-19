# Checkout: fold event date and account status into the order summary

## Goal
Make `/checkout` even tighter by pulling the event date into the order summary card and turning the guest/sign-in block into a small, cleanly placed line instead of its own boxed section.

## Changes

### 1. Event date inside the order summary
- Add a compact row at the top of the summary card (just under the "Order summary" header) showing:
  - Left: small calendar icon + `Event date` label + the selected date (or `Not set yet`).
  - Right: a small text button — `Change` when a date exists, `Add date` when not.
- Keep the existing lead-time note (`Order by ...` / made-to-order fallback) as one short line beneath that row, still turning bordeaux when the date only works for in-stock items.
- Remove the standalone event-date card lower on the page.
- Calendar dialog behavior stays exactly as it is today (`setOpen(true)` from `useEventDate`).

### 2. Cleaner account / guest line
- Drop the bordered ivory box.
- Signed in: a single small line directly under the Checkout button — `Checking out as {email}` — next to the existing secure-checkout line.
- Signed out: a single small line under the Checkout button — `Checking out as guest · Sign in to save this order` where the second part is a subtle link to `/auth?redirect=/checkout`.
- No layout box, no avatar circle — just quiet supporting text so the CTA stays the visual anchor.

### 3. Resulting page order
```text
← Continue shopping
Checkout (title)
[ Order summary card ]
   event date row + lead-time note
   items
   extension checkbox / totals
   Checkout button
   secure checkout + guest/sign-in line
[ Rental terms band ]
```

## Files to edit
- `src/routes/checkout.tsx` — move the event date into the summary card, replace the account block with a one-line note, delete the two old cards.

## No changes to
- Cart, pricing, extended-rental math, Shopify redirect, auth logic, event-date validation, or `src/components/rental-terms-band.tsx`.

## Verification
- Build clean, then check `/checkout` at 393px and desktop: date visible inside the summary, changeable, and the page is shorter with no boxed account section.
