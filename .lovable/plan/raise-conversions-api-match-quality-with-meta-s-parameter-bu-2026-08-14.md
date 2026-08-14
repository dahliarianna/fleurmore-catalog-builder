# Raise Conversions API match quality with Meta's parameter builder

Events Manager currently scores the Conversions API side 4.4–5.0/10 and flags "your server is not sending Click ID (fbc)". Today the server relay only sends IP, user agent, `_fbp`/`_fbc` cookies (when they happen to exist) and a hashed email for signed-in shoppers. Nothing captures `fbclid` from ad clicks, and no name/phone/address/external ID is ever sent.

## What will change

**1. Capture the click ID as early as possible (biggest win)**
A small client helper runs on the first page load and, whenever a visitor arrives with `?fbclid=...`, writes a properly formatted `_fbc` cookie (`fb.1.<timestamp>.<fbclid>`) on the fleurmore.com domain, and ensures a `_fbp` browser ID cookie exists if the pixel hasn't set one yet. Values are never lowercased or reformatted afterwards. This makes `fbc`/`fbp` available on every later event, including Purchase.

**2. Use Meta's official server-side parameter builder**
Add `capi-param-builder-nodejs` (Meta's open-source SDK) inside the Conversions API relay. It takes the raw cookies, the request IP, and any customer info, then does the normalization, SHA-256 hashing, and appendix tagging for us instead of our hand-rolled hashing — which is what Meta measures the library's benefit by. If the package turns out to be incompatible with the serverless runtime, the fallback is to keep our own hashing but add Meta's normalization rules and the appendix format; the sent parameters stay identical either way.

**3. Send more match keys**
- `external_id`: the signed-in shopper's account ID (hashed) — a strong stable identifier.
- `em`, `fn`, `ln`, `ph`, `ct`, `st`, `zp`, `country`: sent when we actually know them, from the account profile on the storefront and from the Shopify order on the webhook.
- `fbc` / `fbp`: forwarded from the cookies on every event.

**4. Server-side Purchase from the Shopify order webhook**
Shopify is the only place that holds the full billing/shipping details, so the existing order webhook will also fire a Conversions API Purchase with email, phone, first/last name, city, state, zip, country, order value and currency, keyed by the Shopify order ID so it deduplicates against the browser Purchase on the receipt page. This is where the match-quality score improves most.

**5. IP handling**
Keep reading the caller's real IP server-side (never hashed), preferring the IPv6 address when the request carries one.

Everything stays silent on failure — no shopper-facing errors, no change to the browser pixel behaviour, and no PII is ever logged.

## Technical notes

- New `src/lib/meta-params.ts` (browser-safe): fbclid → `_fbc` cookie capture, `_fbp` ensure, cookie readers. Called from `MetaPixel` in an effect on first mount so it runs on the landing page.
- `src/lib/meta-capi.functions.ts` stays a thin server-fn wrapper; the builder/normalization logic moves into a new `src/lib/meta-capi.server.ts` (required by the server-fn splitting rule). The input validator gains optional `externalId`, `phone`, `firstName`, `lastName`, `city`, `state`, `zip`, `country`, still allowlist-gated on event name and size-capped.
- `src/components/meta-pixel.tsx` passes the Supabase user id as `externalId` alongside the email it already reads.
- `src/routes/api/public/shopify-order.ts` calls the same server-side helper directly (not the RPC stub) after signature verification, for `orders/create` / `orders/paid` only.
- Existing shared `event_id` dedupe, `action_source: "website"`, and `META_TEST_EVENT_CODE` support are unchanged. No new secrets needed.

## Verification

In Events Manager → Test events, each event should show "Browser and Server" with `fbc`, `fbp`, IP, user agent and — for a click-through visit — a Click ID present on the server row. Event match quality should climb over the following days as real traffic flows; Purchase should show the largest jump once orders arrive through the webhook.
