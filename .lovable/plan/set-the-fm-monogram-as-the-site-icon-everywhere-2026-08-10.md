# Set the FM monogram as the site icon everywhere

There is no `index.html` in this project — head tags live in `src/routes/__root.tsx`. The existing icon files in `/public` are already Fleurmore-derived, but they come from `fleurmorelogo.jpg`, not the uploaded FM monogram. This replaces all of them with the new monogram and removes the leftover default `favicon.ico`.

## What changes

- Save the uploaded FM monogram into `/public` and generate every icon size from it:
  - `favicon.png` (64x64)
  - `icon-192.png`, `icon-512.png`
  - `apple-touch-icon.png` (180x180)
  - `favicon.ico` (multi-size 16/32/48) so clients that insist on `/favicon.ico` also get the monogram
- Update `head().links` in `src/routes/__root.tsx` so the PNG icon is the primary entry and no stale/unused icon reference remains.
- `public/site.webmanifest` already points at these filenames, so it keeps working with the new artwork.

## Note

Browsers and Google cache favicons aggressively. Tabs update after a hard refresh; search results update on the next crawl after publishing.

## Technical detail

Use ImageMagick to resize the monogram with `-background none -gravity center -extent` so it stays square and centered, writing each size into `public/`. The `.ico` is built as a multi-resolution file from the same source, overwriting the current 15 KB default.
