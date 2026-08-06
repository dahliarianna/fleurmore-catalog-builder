# Align Rent / Reserve buttons across product cards on mobile

On mobile, product names wrap to one or two lines depending on length, so the Rent and Reserve buttons in side-by-side cards sit at different heights.

## What changes

- Product cards stretch to equal height within their row, and the Rent / Reserve button row is pinned to the bottom of the card so it lines up across neighbors.
- Product names reserve a consistent two-line height (long names clamp to two lines with an ellipsis), keeping the price line aligned too.
- No changes to labels, pricing, colors, or button styling.

## Technical detail

In `src/components/shop-data.tsx` (`ProductCard`): make the inner `Link` a full-height flex column, give the name/price block `flex-1` with a two-line clamp on the `h3`, and move the button grid to `mt-auto`. Ensure the grid containers rendering cards use `items-stretch` (default) so cards fill row height.
