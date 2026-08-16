# Product URL Alias Plan

## Current Routing

This app uses TanStack Start file-based routing under `src/routes/`.

- **Product detail route:** `/flowers/:slug` is defined in `src/routes/flowers.$slug.tsx` via:
  ```tsx
  export const Route = createFileRoute("/flowers/$slug")({ ... })
  ```
  It loads the product by `params.slug`, renders the full product page (gallery, pricing, Rent/Buy CTAs, event date picker, policies, etc.), and sets product SEO/JSON-LD metadata.
- **Product list/index:** `/flowers/` is defined in `src/routes/flowers.index.tsx`.
- **Product layout:** `/flowers` is defined in `src/routes/flowers.tsx` as a simple `<Outlet />` wrapper.
- **Sitemap:** `src/routes/sitemap[.]xml.ts` only emits `/flowers/${slug}` URLs as canonical product URLs.
- **No `/products` route:** there is no `src/routes/products.$slug.tsx`, `src/routes/products.tsx`, or any other `/products` file. The generated route tree contains no `/products` path.

## Problem

Meta/Facebook product catalog links are configured to use `/products/{handle}`, but the site only serves `/flowers/{handle}`. Anyone (or any crawler) following a `/products/{handle}` link gets a 404, making the Meta catalog unloadable.

## Proposed Safest Fix

Add a server-side redirect route at `/products/:slug` that permanently redirects to `/flowers/:slug` with an HTTP 308 (or 301) status.

### Why this is the safest option

- **No duplication of page logic:** the product page component, loader, and SEO metadata stay in one place (`flowers.$slug.tsx`).
- **SEO-friendly:** a 308/301 tells crawlers the canonical URL is `/flowers/{slug}`, preserving link equity and avoiding duplicate content.
- **Works for Meta crawlers:** they follow HTTP redirects and will land on the real product page.
- **No client-side hydration risk:** client-side redirects can cause SSR/hydration mismatches and may be missed by bots; server redirects are immediate and reliable.
- **No internal link changes needed:** existing links keep using `/flowers/{slug}`; the sitemap can keep listing canonical `/flowers/{slug}` URLs.

### Implementation

Create a new server-only route file:

**File:** `src/routes/products.$slug.ts`

```ts
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/products/$slug")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        return new Response(null, {
          status: 308,
          headers: {
            Location: `https://fleurmore.com/flowers/${params.slug}`,
          },
        });
      },
    },
  },
});
```

TanStack Start will generate the matching route in `routeTree.gen.ts` automatically. The route has no React component, so it will not render anything; it will only issue the redirect for every GET request to `/products/{handle}`.

### Files to change

1. **Create:** `src/routes/products.$slug.ts` — the redirect handler.

### Files NOT to change

- `src/routes/flowers.$slug.tsx` — keep the canonical product page here.
- `src/routes/sitemap[.]xml.ts` — keep emitting canonical `/flowers/{slug}` URLs; no need to list redirects in the sitemap.
- Internal product links across the site — they already use `/flowers/{slug}`.

### Verification

After the change, a request to `https://fleurmore.com/products/{handle}` should return a `308 Permanent Redirect` with `Location: https://fleurmore.com/flowers/{handle}`, and the final page should render the same product detail page as before.
