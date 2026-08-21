# Fix the "Shop by piece" strip drifting vertically on mobile

On a phone, swiping the category strip sideways also nudges the page up or down, and the scrollbar flickers under the chips.

## What changes

In the "Shop by piece" row on the homepage:

- Sideways swipes stay sideways. The row is locked to horizontal panning, so a diagonal finger movement no longer scrolls the page.
- When the row reaches its first or last chip, the swipe stops there instead of handing the scroll off to the page.
- The scrollbar under the chips is hidden (using the existing `no-scrollbar` styling) so nothing shifts when scrolling starts.
- Chips snap gently to position and the label plus each chip keep their current spacing, so nothing looks different when the row is at rest.

Desktop appearance stays exactly as it is.

## Technical notes

`src/routes/index.tsx`, the strip container at line 115: add `touch-action: pan-x`, `overscroll-behavior-x: contain`, `no-scrollbar`, and `snap-x snap-mandatory` (with `snap-start` on each chip). Presentation-only change, no logic or data touched.
