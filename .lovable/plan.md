## What I found

Both PDFs are Fengqiu Zhaogang / DKB silk-flower catalogs: `Centerpiece1.pdf` is 12 pages, `Centerpiece2.pdf` is ~30+ pages, laid out as 5-across grids of product codes (FB315, FB1742, etc.). Your black circles are hand-drawn over individual tiles — on page 2 of PDF 1, for example, FB315, FB316, FB317, FB319, and FB312 are circled; page 3 has FB270 and FB261. Most tiles are not circled, so the selected set is a small subset.

## Step 1 — Find every circled tile

Scan all pages of both PDFs and record each circled product code with its position, then crop that tile out of the page at full resolution. Two things get cleaned off every crop: the hand-drawn black circle, and the "DKB · Artificial Flower" watermark burned into most photos.

I'll report the full list of circled codes as I go, so you can flag any I missed or caught by mistake.

## Step 2 — Four photos per product

Each selected item gets a 4-image gallery:

1. **Hero** — the cleaned original crop, straightened and squared up
2. **Detail** — close crop on the blooms, showing petal and texture quality
3. **Styled** — the same arrangement on a set reception table (linen, candles, glassware)
4. **Alternate angle** — the arrangement from a different viewpoint

Images 2–4 are AI-generated from the cleaned original, so the flowers, colors, and shape stay faithful to your actual product. Anything that comes back looking like a different arrangement gets regenerated.

## Step 3 — Rename everything

Each product gets a descriptive Fleurmore name based on what the photo actually shows, in the site's existing romantic register — a dusty-blue-and-white hydrangea ball becomes something like "Bluebell Hollow," an all-white orchid-and-rose ball becomes "Winter Vow." The FB code is kept as an internal SKU on the product record so you can match back to the supplier catalog, but it isn't shown to shoppers.

Fresh blurbs, detail bullets, and stem/palette descriptions are written per item from the photo.

## Step 4 — Replace the catalog

Every current AI-generated flower image and placeholder product is removed from the site. The new products are sorted into the existing category structure by what each arrangement actually looks like:

- Compact hand-held balls → Bridal / Bridesmaid
- Tall footed and pedestal arrangements → Ceremony (Altar, Arch)
- Low table balls and compotes → Reception (Centerpieces)
- Small clusters and bud-vase-scale pieces → Cake & Extras

All nav categories, filters, search, color browsing, cart, and product pages keep working — they just point at real products now. Categories that end up thin get filled from the closest-matching selections rather than left empty.

Pricing carries the current model forward: a rent price per piece with the buy price at roughly 2.5x, scaled to arrangement size.

## Technical notes

- Cropped and generated photos go through Lovable Assets as CDN pointers rather than committing dozens of binaries into the repo.
- `src/components/shop-data.tsx` is rewritten as the single source of truth: each product gains a `sku`, a `gallery` array of 4 images, and a `palette` field feeding shop-by-color.
- Existing `src/assets/prod-*.jpg` and hero/collection images generated earlier are deleted.
- Route structure is unchanged; only data and images change.

## Scope note

If the circles turn out to cover a very large number of items (say 60+), generating four photos each is a long run. In that case I'll do the full crop-and-rename pass for everything, generate the extra three shots for the first batch, and check in with you before continuing the rest.
