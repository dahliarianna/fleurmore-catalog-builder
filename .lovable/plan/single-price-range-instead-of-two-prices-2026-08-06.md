# Single price range instead of two prices

Show one price range per product — rent price as the low end, buy/reserve price as the high end — like `$75.00 – $250.00`.

## What changes

**Product cards (flowers, categories, collections, search, favorites, saved collections)**
- Replace the current split display (rental price on the title row, "Buy $155" underneath) with a single range under the product name, e.g. `$62 – $155`.
- The category label stays on its own line.
- The two buttons stay exactly as they are (RENT and RESERVE / BUY NOW) — only the price text is consolidated.

**Product detail page**
- The large price line under the title becomes the range instead of the rental price alone.
- The small helper text inside each button keeps its exact price ("$62 rental", "$155 to keep") so shoppers still know what each button charges.

**Edge cases**
- If rent and buy are the same, show one price, not a range.
- If a product is missing one of the two prices, show whichever exists.
- Sorting and filtering keep using the low (rent) value, so "price: low to high" behaves the same.

## Technical notes

- Add a `formatPriceRange(rentPrice, buyPrice)` helper next to the existing `priceLow` in `src/components/shop-data.tsx`; it parses both amounts, orders them low-to-high, and renders an en dash separator.
- Update `ProductCard` in `src/components/shop-data.tsx`, the price line in `src/routes/flowers.$slug.tsx`, and the price display in `src/routes/collections_.saved.tsx` to use the helper.
- No data, cart, checkout, or Shopify changes — cart items still add with their own rent/buy variant and price.
