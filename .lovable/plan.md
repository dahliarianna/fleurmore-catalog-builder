# Guest lookup, saved collections, order timeline, favorites, full policy

## 1. Guest order lookup (on /order-status)

A short form at the top of the Order Status page: order number + the email used at
checkout. On submit it hands the shopper off to Shopify's passwordless sign-in with the
email pre-filled, so the six-digit code lands in their inbox and their order opens —
no password, no account required beforehand.

Honest limitation worth stating up front: Shopify will not reveal order contents to an
anonymous visitor, so the site cannot render someone's order without that email
verification step. If the email doesn't match an order, the page shows a fallback:
"We can't find that combination — send us the order number and we'll check the bench,"
linking to Contact. No order data is fetched or displayed by the site itself.

## 2. Order details timeline

On /order-status, the four existing checkpoints become a real vertical timeline: numbered
nodes on a connecting line, each with stage name, expected timing, and what the shopper
receives at that step. When an event date is saved, the timeline shows dated estimates
derived from it (order-by deadline, production window, ship window 2-5 days before the
event, return-by date for rentals). Without a date it shows relative timing plus a
"Add your event date" button. Estimates are clearly labelled as estimates; confirmed
per-order dates still come from Shopify.

## 3. Saved collections

A shopper can group saved pieces into named collections ("Ceremony", "Bridal party") —
stored on their device, same as favorites today.

- New /collections/saved page: list of collections with a stacked thumbnail preview,
  item count, and total rental / purchase price for the set.
- Create, rename, delete a collection; remove an item from one.
- From any product page or favorites card, an "Add to collection" action opens a small
  menu of existing collections plus "New collection".
- "Add whole collection to cart" button that adds every piece at its chosen rent/buy mode.

## 4. Manage favorites

/favorites gains real management instead of a plain grid: select mode with checkboxes,
bulk "Move to collection", bulk remove, "Add all to cart", "Clear all" with confirm,
and a sort control (recently saved / price / name). The heart on cards keeps working
exactly as it does now.

## 5. Full Changes & Cancellations policy

The short reassurance line stays on the product page, with a "Read the full policy"
toggle that expands to the exact wording:

- Event dates can be changed at no charge up to 14 days before your scheduled ship date.
- Orders may be canceled for a full refund up to 14 days before shipping.
- Cancellations within 14 days of shipping are eligible for store credit only, since
  production and preparation are already underway.
- Once an order has shipped, it cannot be canceled or refunded, but rental returns follow
  the standard return process outlined at checkout.

Same full text appears in the product page Shipping & Returns accordion, on the
How It Works → Shipping & Returns tab, on Checkout above the pay button, and on
/order-status — all rendered from one shared constant so the four never drift apart.

## Technical notes

- `src/lib/lead-time.ts`: add `CANCELLATION_POLICY_FULL` (array of clauses) alongside the
  existing short `CANCELLATION_POLICY`; add timeline-date helpers (production window,
  ship window, return-by) built on the existing 45-day lead math.
- New `src/components/policy.tsx`: `PolicyDisclosure` (expandable) + `PolicyList` reused
  by product page, checkout, how-it-works, order-status.
- New `src/components/collections-store.tsx`: localStorage provider
  (`fleurmore-collections-v1`) with `{ id, name, slugs[], createdAt }`, mounted in
  `__root.tsx` next to `FavoritesProvider`; `AddToCollectionMenu` popover component.
- New route `src/routes/collections.saved.tsx` (URL `/collections/saved`) with its own
  `head()`; linked from /account, /favorites and the footer.
- `src/routes/favorites.tsx`: selection state, bulk actions, sort.
- `src/routes/order-status.tsx`: guest lookup form + timeline rebuild.
- `src/routes/flowers.$slug.tsx`, `checkout.tsx`, `how-it-works.tsx`: swap in shared
  policy components; add "Add to collection" on the product page.

No database or auth is added — collections and favorites stay device-local, and order
identity stays with Shopify.
