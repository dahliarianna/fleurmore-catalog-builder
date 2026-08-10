# Rewrite How It Works: separate Rental, Purchase and Preorder

The page currently implies rentals ship from stock and only purchases are made to order. That is wrong — most pieces are preorder either way. The fix is to make preorder a first-class explanation and keep rent vs buy purely about what happens *after* the wedding.

## New tab structure

`Rental Process` / `Purchase Process` / `Preorder & Timing` / `Shipping & Returns` / `FAQ`

Tab state stays in the URL (`?tab=buy`, `?tab=preorder`, ...) so the header mega-menu and shared links keep working. The value-props strip stays above the tabs.

## 1. Rental Process

Reframed so the produced-for-you step is explicit:

- Reserve your date (up to 18 months out) — rental fee charged in full plus a 25% refundable damage deposit.
- Your set is confirmed with a stylist; swap stems, add boutonnieres, resize centerpieces.
- Made to order in the studio unless the piece is marked "Available now" — see Preorder & Timing.
- Arrives two days before the event in reusable Fleurmore crates.
- Use it for the weekend.
- Repack and drop off with the prepaid label; deposit released within 5 business days of the crate scanning in.

The 12-months-out-to-Monday-after timeline stays on this tab.

## 2. Purchase Process

Same production reality, different ending:

- Choose Buy at checkout — buy price sits next to the rental price on every product.
- Made to order in the same studio, to the same spec, by the same designers.
- Paid in full at checkout. No damage deposit, since nothing comes back.
- Arrives in a lined keepsake box about a week before your date.
- No return crate, no drop-off deadline. Final sale, because the piece was built for you.

The four "what a purchase includes" cards stay, with the deposit-free point called out.

## 3. Preorder & Timing (new)

The tab that clears up the confusion. Content:

- **Preorder applies to rentals and purchases alike.** Both are produced after you order, in the same 6-8 week studio window. Renting vs buying only changes whether the piece comes back.
- **The one exception:** pieces tagged "Available now" are already built and ship in a few days — these are the only same-week option.
- **What happens week by week:** order confirmed and slot reserved → design confirmation → build → quality check and photograph → pack and ship to arrive two days early.
- **Your order-by date:** production time plus a shipping buffer, worked backwards from your event date. Add your event date anywhere on the site and every product shows its own order-by deadline.
- **If your date is inside the window:** you are shown "Available now" pieces instead rather than being allowed to book something that cannot arrive in time.
- **Peak season note:** spring and fall book out, so reserve as early as possible.
- Links out to shop "Available now" pieces and to the full catalog.

## 4. Shipping & Returns

Kept as-is, with one edit: make clear delivery timing is measured from the end of production, not from the order date, and that only rentals have a return step or deposit.

## 5. FAQ

Kept, with added questions: "Are rentals made to order too?", "What does Available now mean?", "How long does a preorder take?", "How do I know my order-by date?", "Is there a deposit when I buy?". FAQ JSON-LD regenerates from the same list automatically.

## Notes

- Copy uses the 6-8 week window you confirmed. The date math in `src/lib/lead-time.ts` is currently built on 4-6 weeks + 3 days, so order-by dates computed on product pages will be more aggressive than this page states. Say the word and I'll align the helper to 6-8 weeks in the same pass; otherwise the code is left untouched.
- Header mega-menu links under "How It Works" get a fifth entry pointing at the Preorder tab.
- Work is confined to `src/routes/how-it-works.tsx` plus the mega-menu link list in `src/components/SiteHeader.tsx`. No backend or Shopify changes.
