# Everyone sees the review page — guest checkout, gentle account nudge

## What's happening now

The `/checkout` review page is not locked behind sign-in — it's public. The real issue is
that almost nobody is routed to it: the cart drawer's **Checkout** button jumps straight to
Shopify's hosted checkout, so the only link into `/checkout` today is from the signed-in
`/account` page. That's why it looks account-only.

## The change

1. **Cart drawer goes to the review page.** The drawer's primary button becomes
   **Review order** and navigates to `/checkout` (closing the drawer). The final
   **Checkout** button on `/checkout` is the one that hands off to Shopify. One extra
   click, no new steps: same information, now surfaced before payment.

2. **A guest / account band on `/checkout`** — one compact card, shown only when signed out:
   - Left: "Continue as guest" with the note that no account is needed and an email at
     checkout is enough to look up the order later.
   - Right: "Save this order to an account" with sign-in / create-account links, framed as
     order tracking, production and shipping updates, saved florals and collections.
   - Both routes are equally prominent; the guest path is the default and requires no
     interaction — the shopper can simply hit **Checkout**.
   - Sign-in links carry `redirect=/checkout`, so signing in returns them to this exact
     page with their cart intact and their email prefilled.

3. **Signed-in shoppers** see a slim line instead: "Checking out as name@email.com — this
   order will appear in your account." Their email keeps prefilling on Shopify, as it does now.

4. **Copy tidy-up** on the review page: the "What happens next?" step 1 and the intro
   paragraph stop naming Shopify explicitly and read as "secure checkout", matching the
   button labels changed earlier.

## Technical notes

- `src/components/cart.tsx`: replace `handleCheckout`'s `goToCheckout(...)` with
  `navigate({ to: "/checkout" })` + `setOpen(false)`; relabel the button "Review order"
  and swap `ExternalLink` for an arrow icon. Keep the disabled state tied to a live Shopify
  cart so nothing breaks. Guard rail preserved: `/checkout` still only opens the Storefront
  API `checkoutUrl` (with `channel=online_store`) in a new tab.
- `src/routes/checkout.tsx`: new presentational block above the two-column grid, driven by
  the existing `useAuth()` `user` value already imported there; links use
  `<Link to="/auth" search={{ redirect: "/checkout" }}>`. No cart, deposit, extension or
  Shopify logic touched.
- `src/routes/auth.tsx` already honours the `redirect` search param via `safePath`, so
  `/checkout` round-trips with no change there.
- Sticky product-page CTAs and "add to cart" flows are untouched; they open the cart drawer,
  which now leads to the review page.
