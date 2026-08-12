# Size tags (30 / 40 / 50 / 60) drive a dimension line

Products tagged `30`, `40`, `50`, or `60` in Shopify get an automatic size line on the product page:

| Tag | Line shown |
| --- | --- |
| 30 | Approximately 11.5" x 11.5" |
| 40 | Approximately 15.75" x 15.75" |
| 50 | Approximately 19.5" x 19.5" |
| 60 | Approximately 23.5" x 23.5" |

No code edits needed later — tag a product in Shopify and the line appears in real time.

## What changes

- Product detail page: the size line appears as the first bullet in the Details accordion, above the existing bullets and disclaimer.
- A second bullet always shows: "Arrangement only — vase not included."
- Below the bullets: "Not your desired size? Contact our florist for a custom size." with "Contact our florist" linking to the Contact page.
- If a product has no size tag, the size bullet is skipped (the other two lines still show).
- If more than one size tag is present, the smallest is used.


## Technical notes

- `src/lib/shopify.ts`: add a `SIZE_TAG_DIMENSIONS` map (`"30" -> '11.5"'`, etc.), a `sizeLabel: string` field on `MappedProduct`, and set it in `mapShopifyProduct` from the tags. Also update `extractMeta` so numeric size tags are skipped and never overwrite the colorway `tag` (today any unrecognized tag becomes the color tag, so `30` would break color filtering).
- `src/routes/flowers.$slug.tsx`: render `product.sizeLabel` as a bullet at the top of the Details list.
