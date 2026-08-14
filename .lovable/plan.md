# Fix the Meta Pixel warning and confirm events reach Events Manager

## What's actually happening

Verified on the live site (fleurmore.com): the base pixel code, the `fbq('init', '2004180390245798')` call, the initial `PageView`, and the `<noscript>` fallback are all present and loading `fbevents.js`. So the browser side is wired.

Two separate things to address:

1. **"Events fired too close together" on product pages.** The base code fires `PageView` as the page loads, and the product page's `ViewContent` fires in the same tick during hydration. Pixel Helper flags near-simultaneous events as a possible duplicate/misfire. It is a warning, not a broken event, but we can make it clean.

2. **Events Manager not showing data.** Nothing in the code explains this — the pixel is present and Pixel Helper confirms events fire, which means requests reach Facebook. This is almost always a reporting/setup issue on the Meta side rather than a code issue, so the plan includes both a code hardening step and the exact checks to run in Events Manager.

## Code changes

1. **Defer and de-duplicate `ViewContent`**
   - In the product page, fire `ViewContent` after a short delay (a frame plus a small timeout) so it lands clearly after `PageView`, and clear the timer on unmount/product change so switching products fast doesn't double-fire.
   - Add a guard so the same product doesn't fire `ViewContent` twice within one session view (e.g. re-render or router revalidation).

2. **Give every event a unique `eventID`**
   - Extend the pixel helper to attach a generated `eventID` to each `fbq('track', ...)` call. Facebook uses this for de-duplication, which removes duplicate warnings and is also the correct foundation if a server-side Conversions API is ever added.

3. **Only fire route-change `PageView` on real path changes**
   - The route-change tracker currently keys off pathname; also ignore transitions where the pathname is unchanged (query-string-only changes such as filter chips) so filtering a list doesn't emit extra `PageView`s.

4. **Small consistency pass on event parameters**
   - Use `content_type: "product"`, `content_ids`, `value`, and `currency` on `ViewContent`, `AddToCart`, `InitiateCheckout`, and `Purchase` so Events Manager marks the events as fully set up rather than "missing parameters" (which can make them look absent in some views).

## Then verify in Events Manager

After publishing, check in this order:

1. Events Manager > Data sources > select the pixel whose ID ends in **...245798**. If the pixel you have open has a different ID, that is why you see nothing.
2. Open the **Test events** tab, paste `https://fleurmore.com`, and browse a product. Test events appear within seconds — this is the definitive proof the pixel is connected.
3. The **Overview / Aggregated events** tabs are delayed (often 20 minutes to a few hours) and only show data once traffic exists, so a fresh pixel looks empty there even when it is working.
4. Confirm `fleurmore.com` is added and verified under Business Settings > Brand safety > Domains, and that the pixel is assigned to the right ad account/business — an unverified domain or a pixel owned by a different business account shows activity in Pixel Helper but not in the Events Manager view you have open.
5. Disable any ad blocker / tracking protection in the browser you test from.

## Success criteria

- Pixel Helper shows `PageView` then `ViewContent` on a product page with no duplicate/too-close warning.
- Each event carries a unique event ID.
- No extra `PageView` when only filters or query params change.
- Test events in Events Manager show live activity from fleurmore.com.
