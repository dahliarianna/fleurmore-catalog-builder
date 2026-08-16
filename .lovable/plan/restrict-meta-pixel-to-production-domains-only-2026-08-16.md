# Restrict Meta Pixel to production domains only

## What we are doing

Gate the Meta/Facebook Pixel so it only initializes and fires events on `fleurmore.com` and `www.fleurmore.com`. It must remain silent on Lovable preview URLs, `localhost`, `lovable.dev`, and any other staging/preview hostnames.

## Verified current state

- The Pixel ID is exported from `src/components/meta-pixel.tsx` (`PIXEL_ID = "2004180390245798"`).
- The base pixel loader and `fbq('init', ...)` live in the inline script inside the `head()` of `src/routes/__root.tsx`.
- The `<noscript>` fallback image for JavaScript-disabled browsers also lives in `src/routes/__root.tsx`.
- `trackMetaEvent`, `trackMetaCustomEvent`, and the `MetaPixel` component that fires `PageView` on route changes all live in `src/components/meta-pixel.tsx`.
- A server-side Conversions API mirror exists in `src/lib/meta-capi.server.ts`, but this is not affected by the browser hostname check.

## Changes

### 1. Add a shared hostname helper

In `src/components/meta-pixel.tsx`, add a small helper that all Pixel code can reuse:

```ts
const ALLOWED_HOSTS = ["fleurmore.com", "www.fleurmore.com"];

export function isProductionMetaDomain(): boolean {
  if (typeof window === "undefined") return false;
  return ALLOWED_HOSTS.includes(window.location.hostname);
}
```

### 2. Gate the base pixel initialization in `src/routes/__root.tsx`

Wrap the inline script block so it only downloads the Meta SDK and calls `fbq('init', ...)` when the hostname is in the allowed list. The script currently is:

```js
!function(f,b,e,v,n,t,s)
{...}
(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
if(!window.__fleurmorePixelInit){window.__fleurmorePixelInit=true;fbq('init', '...');}
```

Update it to:

```js
(function(){
  const allowedHosts = ["fleurmore.com", "www.fleurmore.com"];
  if (!allowedHosts.includes(window.location.hostname)) return;
  !function(f,b,e,v,n,t,s)
  {...}
  (window, document,'script',
  'https://connect.facebook.net/en_US/fbevents.js');
  if(!window.__fleurmorePixelInit){window.__fleurmorePixelInit=true;fbq('init', '...');}
})();
```

### 3. Remove or conditionally render the `<noscript>` fallback image

The `<noscript>` image cannot read `window.location.hostname`, so it would fire on preview URLs if left in place. Since this fallback only serves JavaScript-disabled browsers, remove it to keep the restriction clean and avoid test traffic.

### 4. Gate all `fbq('track', ...)` and CAPI mirror calls

In `src/components/meta-pixel.tsx`:

- In `trackMetaEvent`: return early if `!isProductionMetaDomain()` before calling `window.fbq(...)` or `mirrorToServer(...)`.
- In `trackMetaCustomEvent`: return early if `!isProductionMetaDomain()`.
- In `MetaPixel` component: return early from the route-change `useEffect` before calling `trackMetaEvent("PageView")` if the hostname is not allowed.

This also prevents the Conversions API browser-side mirror from firing on preview/localhost.

### 5. Do not affect other scripts

Google Analytics, Microsoft Clarity, and other tags are in separate scripts/components and are not touched by these changes. Only the Meta Pixel script, the `<noscript>` fallback, and the `MetaPixel` component are modified.

## Success criteria

- On `fleurmore.com` and `www.fleurmore.com`, the Pixel base code loads, `fbq('init')` runs, and `PageView`/`ViewContent`/etc. events fire as before.
- On Lovable preview URLs (`*.lovable.app`), `localhost`, `lovable.dev`, and any other host, the Pixel script is a no-op, `fbq` is never initialized, and no events are sent to Meta.
- No other analytics or tracking scripts are impacted.
- TypeScript check and build pass without errors.
