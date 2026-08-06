# Making the sign-in page easy to reach

## Where sign in lives today

The sign-in page is the `/account` page. It explains the passwordless login and
then hands the shopper off to your Shopify-hosted login and orders pages
(`/account/login` and `/account/orders` on the store domain), since Shopify owns
customer identity — the site never holds passwords.

Right now the only way in is the small person icon in the header, and the word
"Sign in" next to it only appears on very wide desktop screens. On phones it is
an unlabeled icon, and it is absent from the mobile menu and the footer. That is
why it feels hidden.

## What changes

1. **Header** — keep the icon, but show the "Sign in" label from tablet width up
   instead of only on extra-wide screens, so it reads as a link rather than a
   mystery icon.
2. **Mobile menu** — add a clear "Sign in / My account" row at the bottom of the
   slide-down menu, next to the event-date control.
3. **Footer** — add "Sign in", "My orders" and "Order status" links in the
   customer-care column so there is always a route in from any page.
4. **Order status page** — add a short "Already have an account? Sign in" line
   above the guest lookup form so shoppers who do have an account skip the
   lookup.
5. **Sign-in page copy** — a small note stating the code is emailed by the store
   and that guests can use the same email they checked out with, so no one thinks
   an account must exist first.

## Giving customers the ability to actually sign in

For the login page to accept shoppers, customer accounts must be turned on in
your Shopify admin (Settings → Customer accounts → choose the passwordless
"Customer Accounts" option). That is a store setting, not code — I will spell out
the exact steps in chat after this, and no site change depends on it.

## Technical notes

- `src/components/SiteHeader.tsx`: change the label breakpoint on the `/account`
  link from `xl` to `md`; add an account row inside the mobile menu block.
- `src/components/SiteFooter.tsx`: add the three account links to the existing
  care column.
- `src/routes/order-status.tsx`: add the sign-in line above the guest lookup.
- `src/routes/account.tsx`: small copy addition only.

No backend, auth, or Shopify data changes — the handoff URLs already exist in
`src/lib/shopify.ts`.
