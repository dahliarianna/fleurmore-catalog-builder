# Search autocomplete suggestions

Add a live suggestion dropdown to the search box that draws on the same catalog index `/search` uses, so multi-word searches can be refined without guessing.

## Behavior

- Start typing in the header search (desktop) or the search box on `/search` and a panel opens under the input with, in this order:
  - **Products** — up to 5 matching items with thumbnail, name (matched words highlighted), and price range. Selecting one goes straight to the product page.
  - **Refine** — up to 4 "add a word" suggestions built from the current matches: categories, color palettes, sizes, and "Available now". Each is shown as `your terms + word` (e.g. "blush + Centerpieces") with a result count, and selecting it appends the word to the query instead of replacing it.
  - **Recent searches** — last 5 terms, shown when the box is empty or focused with no text.
- Suggestions only ever come from products that actually match what's typed, so nothing dead is offered and counts are truthful.
- Keyboard: up/down moves through the panel, Enter opens the highlighted item (or runs the plain search when nothing is highlighted), Escape closes it. Mouse/tap hover highlights the same way.
- Pressing Enter with no selection still navigates to `/search?q=…` exactly as today.
- Mobile: the mobile magnifier opens `/search`, where the same panel appears under the page's input, full width, tap-friendly rows, and it closes when a result is chosen.
- The internal deposit line item stays excluded, matching the results page.
- Nothing typed yet and no history: no panel.

## Technical notes

- New `src/components/search-suggest.tsx` exporting `<SearchSuggest />`: a controlled input wrapper (value, onChange, onSubmit, placeholder, className) that renders the input plus a positioned panel. Owns open/highlight state, click-outside and Escape handling, and keyboard navigation via `aria-activedescendant` on a `role="listbox"`.
- Catalog data comes from `useQuery({ queryKey: ["shopify-products"], queryFn: () => getAllProducts() })` — the same key the shop and `/search` loaders already prime, so the header adds no extra fetch on pages that already loaded it and fetches once lazily elsewhere. No new server function.
- Suggestion derivation goes into `src/lib/search.ts` as `suggestFacets(products, term)`, returning `{ label, word, count }[]` computed from `searchProducts(...)` output using the existing `cat`, `colorFamiliesOf`, `sizeLabel`, and `shipsInstantly` fields; skips words already present in the term. Product matches reuse `searchProducts` (sliced) and existing `<Highlight />` for the matched-word styling.
- Recent searches: `localStorage` key `fleurmore:recent-searches`, capped at 5, read inside `useEffect` to avoid hydration mismatch, written on submit.
- `src/components/SiteHeader.tsx`: replace the desktop form's bare `<input>` with `<SearchSuggest />`, keeping the existing `navigate({ to: "/search", search: { q } })` submit and the mobile icon link untouched.
- `src/routes/search.tsx`: swap the page's input for `<SearchSuggest />` bound to the same `q` state and debounced URL sync; chips, counts, and highlighting logic stay as-is.
- Styling uses existing tokens (bordeaux/blush/border, ivory card surface) — no hardcoded colors.
- Verify in a browser: type "blush cent" and confirm product rows plus refine chips appear, arrow keys and Enter work, a refine pick appends the word and narrows counts, and no console errors.
