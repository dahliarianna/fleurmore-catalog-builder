# Meta Conversions API (server-side tracking)

## Goal
Send the same key events the browser Pixel already sends (PageView, ViewContent, AddToCart, InitiateCheckout, Purchase, Search, CompleteRegistration) from the server too, so events still land when ad blockers or iOS privacy settings suppress the browser pixel — and let Meta deduplicate the pair using the shared event ID.

## What you'll need to provide
A **Conversions API access token** from Meta Events Manager → Data Sources → your pixel → Settings → Conversions API → Generate access token. This is a real secret and will be stored in the encrypted secret store (never in code). I'll request it with the secure form after you approve this plan.

The Pixel ID (`2004180390245798`) stays in code — it's public.

## How it will work
1. **Shared event ID.** The pixel helper already generates an `eventID` per event. It will be returned to the caller so the same ID goes to the server call. Same `event_name` + same `event_id` = one event in Meta, not two.

2. **Server endpoint.** A server function (`src/lib/meta-capi.functions.ts`) receives `{ eventName, eventId, eventSourceUrl, customData, userData }` and POSTs to Meta's Graph API `/v21.0/<pixel_id>/events` with the access token read inside the handler. It reads the caller's IP (`x-forwarded-for`) and user agent from the request headers server-side — those are required for good match quality and can't be trusted from the client.

3. **User data hashing.** When a shopper is signed in, their email is SHA-256 hashed on the server before being sent (Meta requires normalized + hashed PII). Never sent in plain text, never logged. `fbp`/`fbc` cookies are read from the request and forwarded as-is (they aren't hashed by design).

4. **One call site change.** `trackMetaEvent` in `src/components/meta-pixel.tsx` will, after firing the browser pixel, also fire the server function with the same event ID. Every existing call site keeps working unchanged — no edits needed in `flowers.$slug.tsx`, `checkout.tsx`, `receipt.tsx`, `search.tsx`, `add-to-cart-flow.tsx`, or `auth.tsx`.

5. **Failure is silent.** If Meta returns an error or the token is missing, the server logs it and returns `{ ok: false }`; the storefront never shows an error and browser tracking is unaffected.

## Technical notes
- The endpoint is an authenticated-optional `createServerFn` (POST) — it's callable by anyone, so it validates `event_name` against an allowlist of the seven events above and caps payload sizes, so it can't be used to inject arbitrary events into your ad data.
- `action_source: "website"`, `event_time` set server-side from the request clock (Meta rejects events older than 7 days or in the future).
- Optional `META_TEST_EVENT_CODE` secret support so you can watch events land in Events Manager → Test events before going live.

## Verification
After deploy, in Events Manager → Test events you should see each event twice initially (Browser + Server), collapsing into a single deduplicated event once the shared event ID is confirmed. The Overview tab will then show "Server" as an active connection method for the pixel.
