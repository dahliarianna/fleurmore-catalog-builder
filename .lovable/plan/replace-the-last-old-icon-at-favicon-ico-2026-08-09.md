# Replace the last old icon at /favicon.ico

Confirmed cause of the wrong icon in Google results: `public/favicon.ico` is still the old 47 KB default file and is still referenced in the site head as `rel="shortcut icon"`. Crawlers that prefer `/favicon.ico` keep serving that file even though every other icon is already the Fleurmore monogram.

## What changes

- Regenerate `public/favicon.ico` from the Fleurmore FM monogram as a multi-size icon (16/32/48 px), so any client that insists on `/favicon.ico` gets Fleurmore.
- Leave the PNG, Apple touch, and manifest icons untouched — they are already Fleurmore.
- Leave the remaining "lovable" references in the codebase alone: they are internal platform plumbing (auth client, error reporting, email preview routes), not user-visible branding.

## Note on timing

Google caches favicons and link previews. After publishing, the new icon appears in search results only once Google re-crawls the site; the site itself and browser tabs update right away.

## Technical detail

Convert the existing monogram source (`public/icon-512.png`) into a multi-resolution `.ico` with ImageMagick, overwriting `public/favicon.ico`. The `head().links` entries in `src/routes/__root.tsx` already point at both `/favicon.png` and `/favicon.ico`, so no code changes are needed.
