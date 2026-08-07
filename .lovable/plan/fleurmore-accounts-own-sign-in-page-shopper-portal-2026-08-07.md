# Fleurmore accounts: own sign-in page + shopper portal

Replace the hand-off to Shopify's login with a Fleurmore-branded sign-in at `/auth`,
supporting email + password and "Continue with Google". Signed-in shoppers get a portal
that carries their profile, favorites, collections and order history across devices, while
payment still happens on Shopify's secure checkout.

## 1. Sign in / create account (`/auth`)

- One card, styled like the rest of the site (ivory, bordeaux, serif headings):
  email + password sign-in, a create-account tab, "Continue with Google", and
  "Forgot password?".
- Password reset lands on `/reset-password`, where they set a new password.
- Signing in returns them to wherever they were headed (e.g. checkout or favorites),
  not always the homepage.
- The header shows "Sign in" when signed out and an account menu (name/initials →
  My account, Orders, Favorites, Collections, Sign out) when signed in.

## 2. The portal (`/account`)

`/account` stops being a Shopify hand-off and becomes the real dashboard:

- Profile: name, phone, event date, wedding palette notes — saved to the account and
  used to prefill checkout and the event-date picker.
- Orders: their order list with status (confirmed → in production → shipped → delivered),
  tracking link, deposit status, and the printable receipt.
- Favorites and saved collections: still instant on the device, but now synced to the
  account so they appear on their phone and laptop alike. Anything saved before signing
  in gets merged in on first sign-in rather than lost.
- Event date and deposit cards stay, reading from the profile.

## 3. Orders matched by email

Orders are matched to the account by the email used at checkout. Practically:

- Our existing Shopify order webhook already receives every order and status change; it
  will now also record the order (number, email, totals, line items, status, tracking,
  deposit state) so the portal can show it.
- When someone signs in, the portal shows every recorded order whose checkout email
  matches their verified account email — including guest orders placed before they made
  an account.
- Orders placed before this goes live won't appear automatically. The guest lookup on
  `/order-status` stays as the fallback, and a "link an older order" step lets them claim
  a past order with its order number + the email on it.
- Order data is readable only by the signed-in owner; nothing is exposed publicly.

## 4. Checkout stays on Shopify

The cart and the Rent/Reserve flow work exactly as they do now. On checkout we pass the
signed-in shopper's email (and name/phone when saved) through to Shopify so their details
are prefilled and the resulting order links back to their account automatically. Payments,
the 25% refundable deposit, taxes and shipping remain on Shopify.

`/order-status` keeps guest lookup for people who never make an account.

## Technical notes

- Auth: Lovable Cloud email/password + Google provider (configured in the same change).
  `src/routes/auth.tsx`, `src/routes/reset-password.tsx`; the existing managed
  `_authenticated` gate protects portal routes, with `/account` moving under it.
- Tables (RLS + grants, `auth.uid()`-scoped):
  - `profiles` — id → `auth.users`, full name, phone, event_date, palette notes;
    auto-created by trigger on signup.
  - `saved_items` — one row per favorite (user_id, product slug).
  - `saved_collections` / `saved_collection_items` — mirrors the current local shape.
  - `orders` — written by the webhook via the service role: shopify order id, order
    number, email (lowercased), status, financial/fulfillment state, tracking url,
    totals, deposit state, created_at. Read policy: `lower(email) = lower(auth.jwt() email)`
    via a security-definer helper, so a shopper only sees their own orders.
- `src/components/favorites.tsx` and `src/components/collections-store.tsx` gain a
  remote-sync layer: localStorage stays the fast path for guests, and on sign-in local
  entries are upserted to the user's rows and thereafter read/write both.
- `src/routes/api/public/shopify-order.ts`: keep signature verification and the existing
  branded emails, add an upsert into `orders` keyed on shopify order id.
- Server functions in `src/lib/account.functions.ts` (`getMyOrders`, `getMyProfile`,
  `updateMyProfile`, `claimOrder`) using `requireSupabaseAuth`; `src/start.ts` already
  attaches the bearer token.
- `src/stores/cartStore.ts` / `checkout.tsx`: append buyer email (and identity attributes)
  to the Shopify checkout URL when signed in.
- `src/components/SiteHeader.tsx`: session-aware sign-in / account menu with sign-out
  that clears cached data.
- `SHOPIFY_LOGIN_URL` / `SHOPIFY_ORDERS_URL` references drop out of `/account`; a link to
  Shopify's own order page stays only as a secondary "view on Shopify" option.
