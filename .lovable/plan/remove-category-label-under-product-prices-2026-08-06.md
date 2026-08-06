# Remove category label under product prices

Product cards currently show the category name (e.g. "RECEPTION") on its own line beneath the price range. This label gets removed everywhere on product cards.

## What changes

- Delete the category line under the price in the shared product card, so every card reads: photo, product name, price range, then the Rent / Reserve buttons.
- Slightly tighten the spacing left behind so the buttons don't sit too far from the price.
- No other content changes: names, price ranges, badges, and buttons stay as they are.

## Technical detail

In `src/components/shop-data.tsx` (ProductCard, around line 128-131), remove the wrapper div rendering `{p.cat}` and adjust the button grid's top margin for balanced spacing. Category data itself stays intact, since filtering and search still use `p.cat`.
