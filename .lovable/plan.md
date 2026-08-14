# Why Events Manager still shows "50% complete"

## Short answer

That progress card is Meta's own onboarding checklist, not a health check of your site. It has two steps:

1. **Set up Meta Pixel** — complete (green check in your screenshot).
2. **Set up events** — Meta only ticks this when *you* finish its guided flow (the blue "Set up events" button opens either the Event Setup Tool or the manual/partner event setup wizard) **or** when it has recorded standard web events attributed to that setup path.

Because your events are hard-coded in the site (and mirrored through the Conversions API) rather than created through Meta's wizard, that second step can sit unticked forever even while events flow normally. It is a checklist, not a warning — and it does not affect delivery, optimization, or attribution.

Supporting evidence: your Event Match Quality scores (4.4 and 5.0 in the earlier screenshots) can only be calculated from events Meta has actually received, so the pixel and Conversions API are both connected.

## One thing worth verifying before we call it cosmetic

Checking the live site from a headless browser, the pixel initializes correctly and the browser event counter increments on page load (PageView fires, ID `2004180390245798` registered) — but the outbound `facebook.com/tr` request was not observable in that environment. This may simply be how that automated browser behaves; it is **not confirmed** either way. So step 1 below is verification, not a fix.

## Plan

### 1. Confirm real event delivery (no code change)
- Add a **Test Event Code** from Events Manager -> Test events; I store it as a secret, so the Conversions API tags events with it.
- Open the site in your normal browser, visit a product, add to cart, start checkout.
- In Test events you should see each event twice at first (Browser + Server) collapsing into one row via the shared event ID. That tells us with certainty whether the browser half is delivering.

### 2. If the browser half is missing, fix it
Likely candidates, checked in order: consent/tracking-prevention gating in Safari-family browsers, event firing before `fbq('init')` on the very first paint, or the event being dropped for a malformed parameter. Fix in `src/components/meta-pixel.tsx` and re-verify in Test events.

### 3. Tick the checklist step (optional, cosmetic)
In Events Manager -> Overview -> "Set up events", open the flow and choose the manual/"I've already set up events on my website" path, or simply dismiss the card with the `...` menu. No site change is required for this.

### 4. Set Aggregated Event Measurement priority
While in Events Manager -> Settings, order your events for iOS/AEM (Purchase highest, then InitiateCheckout, AddToCart, ViewContent, PageView). This is a Meta-side setting and genuinely does affect iOS reporting — more consequential than the 50% card.

## Technical notes

- No functional gap has been identified in the code so far: `PageView`, `ViewContent`, `AddToCart`, `InitiateCheckout`, `Purchase`, `Search`, `CompleteRegistration` all fire from the browser and mirror to the Conversions API with a shared `event_id`, and `Purchase` is additionally sent server-side from the Shopify order webhook with full billing details.
- `META_TEST_EVENT_CODE` support already exists in the Conversions API relay; supplying the value is all that is needed.
