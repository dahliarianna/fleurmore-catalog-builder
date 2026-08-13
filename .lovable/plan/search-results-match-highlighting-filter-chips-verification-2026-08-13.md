# Search results: match highlighting, filter chips, verification

## 1. Show why each product matched

- Each result card gets its matched terms highlighted in the product name (bordeaux-tinted highlight, no layout shift).
- Under the price, a small "matched in" line lists where the other words hit — category, palette, size, description, availability — so a hit that isn't in the title is still explained.
- Highlighting is word-based and case-insensitive, matching the same words the search uses.

## 2. Filter chips on `/search`

- A row of chips sits under the search box, built only from the current results so nothing dead is ever shown:
  - one chip per search word, with an x to drop that word (updates the input and URL),
  - category chips (Bouquets, Centerpieces, Ceremony, …) with counts,
  - color palette chips with counts,
  - an "Available now" chip.
- Chips toggle on tap, stack into multiple rows on mobile, and a "Clear all" appears once any are active.
- The result count line reflects the chip narrowing ("12 of 31 results for …").
- Chip state lives in the URL alongside `q`, so a filtered search is shareable and back/forward works.

## 3. Verify multi-word search

Drive the live site in a browser and confirm:
- "blush centerpiece", "bordeaux bouquet", "30 arrangement" return sensible results with word order irrelevant,
- the header search carries text into `/search?q=…`,
- highlighting marks every matched word,
- chips narrow results and clearing restores them,
- the internal deposit item never appears.

## Technical notes

- New `src/components/search-highlight.tsx`: `<Highlight text words />` splitting on word boundaries into `<mark>` spans styled with tokens.
- `src/lib/search.ts`: export `searchWords(term)` and `matchFields(product, words)` returning which haystack fields each word hit; `searchProducts` reuses them so behavior stays identical.
- `src/routes/search.tsx`: extend `validateSearch` with `cat`, `color`, `instant`; derive facet counts from the term-filtered list with `useMemo`; render chips and pass `words` down.
- `src/components/shop-data.tsx`: `ProductCard` takes optional `highlight?: string[]` and `matchNote?: string`; default rendering unchanged for other pages.
