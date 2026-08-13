# Mobile search: no zoom-on-focus, filters that fit the screen

Search looks right on desktop but on a phone the page jumps/zooms when you tap the search box, and the filter chips plus suggestion panel don't fit a narrow screen.

## What changes

**1. No more zoom when tapping search**

iOS Safari zooms the whole page whenever a tapped input renders below 16px text. The search inputs (header and `/search`) use 14px, which is what triggers it. Both inputs get 16px text on mobile (14px from `sm:` up, so desktop looks unchanged). The page-level zoom setting stays untouched so pinch-zoom keeps working elsewhere.

Also: `/search` currently auto-focuses its input on load, which pops the keyboard and scrolls the page the moment you land there. Autofocus becomes desktop-only.

**2. Filter chips fit the phone**

Today every category, palette and word chip wraps into a tall block that pushes results far down.
- Chips become a single horizontal scrolling row on mobile (no cut-off edges, fades at the ends), and keep wrapping/centered from tablet up.
- Chip taps get a taller touch area, and the small "x" on word chips gets a real 44px-friendly hit target.
- "Clear all" moves to the end of the row and stays reachable.
- The active-filter count stays visible so it's obvious something is filtering.

**3. Suggestion panel sized for mobile**

- The dropdown loses its fixed 320px minimum width so it can never overflow the screen; it spans the input's width instead.
- Row height goes up for finger taps; thumbnails, name and price stay on one line with proper truncation.
- Panel max height accounts for the on-screen keyboard so the last rows aren't hidden behind it.
- Tapping a row dismisses the keyboard before navigating.

**4. Results and header spacing on mobile**

- Search page heading/section padding tightens on small screens so results start above the fold.
- Result-count line and the 2-up product grid gap tuned for narrow widths.
- The mobile magnifier in the header gets a 44px tap target.

## Technical notes

- `src/components/search-suggest.tsx`: default `inputClassName` and callers use `text-base sm:text-sm`; drop `min-w-[20rem]` from the panel, add `max-h-[60svh]`, bump row padding to `py-3`, blur the input in `choose`/`submit`.
- `src/routes/search.tsx`: pass `autoFocus` only above the mobile breakpoint (`useIsMobile` from `src/hooks/use-mobile.tsx`); wrap the chip block in `flex gap-2 overflow-x-auto -mx-6 px-6 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0 sm:flex-wrap sm:justify-center sm:overflow-visible` with `shrink-0` chips; adjust `px-6 py-12` to `px-4 py-8 sm:px-6 sm:py-12` and grid gaps to `gap-x-4 sm:gap-x-6`.
- `src/components/SiteHeader.tsx`: mobile search `Link` gets `w-11 h-11 grid place-items-center -mr-2`; desktop input keeps `text-sm`.
- All styling via existing tokens; no logic or data changes.
- Verify with a 390px-wide browser run: tap the search box (no viewport scale change), confirm chips scroll horizontally, panel stays inside the viewport, and no console errors.
