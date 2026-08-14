# Meta Pixel cleanup + Facebook domain verification

## What we are doing

1. Add the Facebook domain-verification meta tag to the homepage.
2. Harden the existing Meta Pixel implementation so product pages don't fire `PageView` and `ViewContent` at the exact same moment (which causes Pixel Helper to flag a warning).
3. Add de-duplication event IDs and confirm Events Manager can see live events.

## Verified current state

- The base pixel code and `fbq('init', '2004180390245798')` are present in `src/routes/__root.tsx` and the live `fleurmore.com` source.
- `src/routes/index.tsx` currently has no `head()` function, so the Facebook domain verification tag cannot be placed there yet.

## Changes

### 1. Facebook domain verification tag on the homepage

In `src/routes/index.tsx`, add a `head()` option that returns the verification meta tag in `meta`:

```
{ name: "facebook-domain-verification", content: "7ghamghqcjzr6rz11pvmbpzgs7gp8x" }
```

Also add the standard homepage metadata while editing: unique title, description, Open Graph tags, and canonical link.

### 2. De-duplicate the pixel PageView / ViewContent timing

In `src/components/meta-pixel.tsx`:

- Update `trackMetaEvent` to accept and pass an optional `eventID` to `fbq('track', event, params, { eventID })`. This is Facebook's official way to prevent duplicate warnings and enable future server-side CAPI.
- Generate a simple unique event ID per call (e.g., `eventID: `${event}-${Date.now()}-${Math.random().toString(36).slice(2)}``).

In `src/routes/flowers.$slug.tsx`:

- Wrap the `ViewContent` call in a small `setTimeout` (~120 ms) so it clearly follows the initial `PageView`.
- Clear the timeout on product change or unmount so fast navigation doesn't double-fire.
- Add a `firedRef` so the same product can't trigger `ViewContent` twice in one session (e.g., during revalidation).

In `src/components/meta-pixel.tsx` `MetaPixel` component:

- Ignore pathname changes when only the query string changed (filtering/sorting), so `PageView` doesn't fire on every filter chip click.

### 3. Consistency pass for event parameters

Make sure `ViewContent`, `AddToCart`, `InitiateCheckout`, and `Purchase` always carry `content_type`, `content_ids`, `value`, and `currency` so Events Manager marks them as complete rather than parameter-missing.

## After publishing

1. Open Meta Business > Events Manager > Test events.
2. Enter `https://fleurmore.com` and visit a product page.
3. Live events should appear within seconds.
4. If the Overview tab is empty, that is normal for a new pixel; it can take 20 minutes to several hours for aggregated data to show.
5. Ensure the browser used has no ad blocker / tracking protection enabled during the test.

## Success criteria

- `facebook-domain-verification` meta tag is visible in the homepage `<head>` source.
- Pixel Helper shows `PageView` then `ViewContent` on product pages without a duplicate/too-close warning.
- Every `track` call includes a unique `eventID`.
- Filtering/sorting does not trigger extra `PageView` events.
- Events Manager Test events show activity from `fleurmore.com`.
