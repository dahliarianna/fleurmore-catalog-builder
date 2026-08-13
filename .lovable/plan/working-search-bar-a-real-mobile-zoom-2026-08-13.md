# Working search bar + a real mobile zoom

## 1. Search bar actually searches everything

Right now the header search box submits to `/search` without carrying your typed text, so the results page always opens blank. The `/search` page also only matches one exact substring across a few fields, so "blush centerpiece" finds nothing even when both words apply.

Changes:

- Typing and pressing enter (or tapping the magnifier) navigates to `/search?q=your+text`, on desktop and on the mobile search icon.
- The search page reads `?q=` from the URL, pre-fills the input, and updates the URL as you type so results are shareable and back/forward works.
- Matching becomes multi-word and tag-aware: every word must appear somewhere in the product's name, category, subcategory, description, badge, detail bullets, color tags/families, and size — instead of one literal phrase. Word order stops mattering.
- Results stay scoped to real catalog items (the internal deposit line item never shows up).
- Empty-state and result-count copy stay as they are.

## 2. Mobile zoom rebuilt

The current zoom is desktop-first: hover-magnify plus a lightbox driven by a slider and mouse-move. On a phone there is no hover, the slider is fiddly, and you can't pinch.

The mobile experience becomes:

- Tap the photo to open a full-screen viewer.
- Pinch to zoom with two fingers, anchored at the point between your fingers so the flower under your fingers stays put.
- Double-tap to zoom in at that spot, double-tap again to reset.
- Drag with one finger to pan while zoomed; when fully zoomed out, dragging does nothing and the page doesn't scroll behind the viewer.
- Swipe left/right at 1x to move between the product's photos, with the image counter visible.
- Clear close button, plus swipe-down-to-close and Escape on desktop.
- Zoom is capped so the image can't be dragged off screen, and it snaps back if you overshoot.

Desktop keeps hover-to-magnify and gains scroll-wheel zoom anchored at the cursor in the lightbox; the manual slider is replaced by +/- buttons and a reset.

## Technical notes

- `src/components/SiteHeader.tsx`: submit with `navigate({ to: "/search", search: { q } })`; mobile icon link carries the same param.
- `src/routes/search.tsx`: add `validateSearch` for `q` (plain string with fallback), read via `Route.useSearch()`, keep a local input state synced to the URL, and move matching into a shared helper.
- New `src/lib/search.ts`: `searchProducts(products, term)` doing per-word AND matching over a haystack that includes `colorFamilies`/tags and size; reused by `/flowers` in-shop search so both behave the same.
- `src/components/zoom-image.tsx`: rewrite the lightbox using Pointer Events (`touch-action: none`, non-passive `wheel` listener, pointer map for pinch) with `scale`/`offset` state and clamped pan; the anchor math keeps the pinch/cursor point fixed. Accepts optional `gallery` + `index` props so swipe-between-photos works.
- `src/components/product-gallery.tsx`: pass the full gallery and active index into `ZoomImage` so the viewer can page through shots and report the index back.
