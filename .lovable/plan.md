# Fix product URLs and header search

## 1. Why product URLs don't match the Shopify names

Product pages are addressed by the Shopify **handle** (`/flowers/<handle>`), not the product title. Shopify sets a handle once, when the product is created, and it does **not** change when you later rename the product. So a product renamed in Shopify keeps its original handle and the URL still shows the old wording.

Two parts to fixing this:

- The site keeps using the handle for routing (that's correct and required — it's the stable key the Storefront API looks products up by; deriving URLs from titles would break every existing link and bookmark).
- The handles themselves get corrected in Shopify so they match the current titles. Since the Shopify connection's token has expired, the first step is a reconnect prompt. Then I pull the full product list and show you a table of every product whose handle no longer matches its title, with the proposed new handle, before changing anything.

Note: changing a handle changes that product's URL, so any previously shared link to the old URL stops working. I'll flag which products are affected so you can decide per product (or approve them all).

## 2. Why the header search doesn't work

The search box in the header keeps what you type in local state, but on submit it navigates to `/search` **without passing the text**, and the `/search` page always starts with an empty box. So you type a term, press enter, and land on an empty search page.

Fixes:

1. The header form passes the typed text to `/search` as a URL query (`/search?q=bordeaux`) and clears the box after submitting.
2. `/search` reads that query on load, pre-fills the input, and shows results immediately — so search links are shareable and back/forward works.
3. Search matching improves: currently it only matches when the whole phrase appears in one joined string. It becomes word-based (all typed words must match somewhere) and also searches product tags and size labels, so "tall bordeaux" finds a tall bordeaux centerpiece instead of nothing.
4. The mobile search icon keeps working the same way (goes to `/search`, empty, focused).

## Technical notes

- `src/routes/search.tsx`: add `validateSearch` for `{ q?: string }`, seed state from `Route.useSearch()`, and push updates with `navigate({ search: { q }, replace: true })` (debounced). Keep the existing loader + `useSuspenseQuery` on `getAllProducts`.
- `src/components/SiteHeader.tsx`: form submit becomes `navigate({ to: "/search", search: { q: q.trim() } })`.
- Search predicate: split the term on whitespace, require every token to match across `name`, `cat`, `sub`, `blurb`, `tag`, `details`, plus `tags`/size label if available on `MappedProduct`.
- Shopify handles: after reconnect, read products via `shopify--list_products`, diff `handle` vs slugified `title`, then apply with the batch product update tool in one approval.
