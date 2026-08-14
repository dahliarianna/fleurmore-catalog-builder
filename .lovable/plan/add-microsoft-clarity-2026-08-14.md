# Add Microsoft Clarity

Add Microsoft Clarity session recording and heatmaps (project ID `xyfc2zls3j`) to every page of the site.

## What gets built

- A small `Clarity` component that loads the Clarity tag once on the client, mirroring how the Meta Pixel is already handled.
- Mount it in the root layout so it runs on all routes, alongside the existing Meta Pixel.
- Guard against double-loading during client-side navigation and in dev hot reloads, so recordings aren't duplicated.
- Only load in the browser (never during server rendering) so it doesn't break page loads.

## Technical notes

- New file `src/components/clarity.tsx`: `useEffect` that checks `window.clarity`/an injected-script flag before appending the async `https://www.clarity.ms/tag/xyfc2zls3j` script, matching the snippet's queueing behavior.
- Render `<Clarity />` in `src/routes/__root.tsx` next to `<MetaPixel />`. The router's `scripts` head option isn't used since the snippet needs the queue shim.
- No changes to Meta Pixel / Conversions API behavior.

## Verification

- Confirm the Clarity script tag is present and `window.clarity` is defined on the preview.
- Publish so recordings start flowing for live traffic; data appears in the Clarity dashboard within a few minutes.
