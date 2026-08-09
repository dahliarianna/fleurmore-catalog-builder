# Color filters, split How It Works, real Journal content, condensed Collections

Four changes across the shop, How It Works, Journal and Collections areas.

## 1. Filter products by color

Each product in Shopify carries a colorway tag ("Blush + Ivory", "Crimson + Burgundy", "Sky Blue + White", 80+ unique combos). Those are too granular to use as filter buttons directly, so they get grouped into a small set of color families by keyword:

- Ivory & White (ivory, white, cream, pearl)
- Blush & Pink (blush, pink, rose, rosewater, dusty rose, mauve)
- Red & Burgundy (red, crimson, scarlet, ruby, burgundy, merlot, claret, plum, magenta, fuchsia)
- Blue (blue, sky, cerulean, dusty blue)
- Green & Sage (green, sage, emerald, jade, chartreuse)
- Warm & Sunset (peach, apricot, coral, orange, amber, rust, butter, lemon, yellow)
- Purple & Lilac (lilac, iris, purple, violet)
- Multi & Pastel (multi, rainbow, mixed, pastel)

Where the color filter appears:

- **Shop all flowers (`/flowers`)** — a color row of swatch chips next to the existing search / price / sort controls. Multi-select; a product matches if any of its colors is selected. Product count updates live.
- **Category pages (`/flowers/category/:slug`)** — the same color chip row, so a color can be narrowed inside e.g. Centerpieces.
- **Shop by Color page** — the six hand-written palettes are replaced by the real color families with live product counts, and each tile links to `/flowers?color=<family>` so the shop opens pre-filtered.

The `/flowers` route reads an optional `color` search param so those links (and shared URLs) land on a filtered grid.

## 2. How It Works: separate Rent and Buy tracks

The page gets four clickable tabs at the top, each switching the panel below without leaving the page (tab state also reflected in the URL so tabs are linkable):

- **Rental Timeline** — the existing six rental steps plus the 12-months-out-to-Monday-after timeline.
- **Buy / Preorder** — new content: how buying outright works, preorder lead times (made-to-order pieces produced after you order), production window, when the piece ships, keepsake framing, that buys are final sale and not returned in the crate.
- **Shipping & Returns** — pulled out into its own tab: outbound delivery two days early, prepaid return label, return drop-off window, damaged-stem policy, international coverage.
- **FAQ** — the existing accordion, kept as-is, with a couple of buy/preorder questions added.

The value-props strip (Designer Grade, Door to Door, Circular, Reserve Early) stays visible above the tabs. FAQ JSON-LD stays on the route. The header mega-menu items under "How It Works" (The Process, Shipping & Returns, Rental Timeline, FAQ) link to the matching tab instead of all pointing at the same page, and are renamed to match the four tabs.

## 3. Journal: real, clickable articles

Journal cards currently link to `#`. Fix:

- Add an article route `/journal/:slug` rendering a full post: hero image, category, read time, body copy with section headings, and a "more from the journal" strip at the bottom.
- Write real content for the Planning Guides and Styling Tips posts (the 18-month floral countdown, realistic floral budget, styling a sweetheart swag, boutonnieres that stay pinned, reusing bridesmaid bouquets), so both mega-menu items land on something substantial.
- The category buttons on `/journal` become working filters (All, Planning Guides, Styling Tips, Real Weddings, Design Studio, Press), and the mega-menu "Planning Guides" / "Styling Tips" links open the journal pre-filtered to that category.
- Posts that don't have written bodies yet are removed from the grid rather than left as dead links.

## 4. Condense Collections

Collections currently duplicates palette browsing now that color filtering exists. It gets slimmed to:

- One short intro plus the three named seasonal collections (Atelier, Solstice, Midnight) as a single compact grid instead of three tall alternating full-width blocks.
- The "All lookbooks" four-card section is removed, along with the palette swatch rows and the "Download Lookbook" buttons that go nowhere.
- Each collection tile links into `/flowers` filtered to that collection's color families.
- The header mega-menu under Collections drops from four repeated links to the three collections plus "Shop by Color".

## Technical notes

- New shared module for the color-family keyword map plus a `colorFamilies(product)` helper, used by `/flowers`, the category route and Shop by Color; no Shopify data changes needed, tags are already there.
- `/flowers` and `/journal` gain typed `validateSearch` search params (`color`, `category`); `/how-it-works` gains a `tab` param.
- Journal content lives in a local data module (title, slug, category, read time, image, body sections); no CMS or backend needed.
- New route file `src/routes/journal.$slug.tsx` with its own `head()` metadata per article; `src/routes/journal.tsx` becomes the index/list. Sitemap gains the journal article paths.
