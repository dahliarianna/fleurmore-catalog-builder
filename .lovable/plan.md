# Where the myshopify.com → fleurmore.com redirect comes from

## Finding: it is not in this project's code

I searched the whole codebase for the Shopify domain and for any redirect logic. The only places this project references the store are:

- `src/lib/shopify.ts` — the Storefront API domain constant (`fleurmore-catalog-builder-kw5ji-s9dc6dhh.myshopify.com`) used for API calls and cart/checkout.
- `src/routes/products.$slug.ts` — a redirect **on fleurmore.com only**: `/products/{handle}` → `/flowers/{handle}` (308).

Nothing in this project can redirect a request made to `*.myshopify.com`; that traffic never reaches our server.

## What is actually happening

Live checks just now:

1. `https://fleurmore-catalog-builder-kw5ji-s9dc6dhh.myshopify.com/products/florence-verdant-white`
   returns `301` with `x-redirect-reason: primary_domain_redirection` to
   `https://fleurmore.myshopify.com/products/florence-verdant-white`.
   So the store's primary domain is `fleurmore.myshopify.com`.

2. `https://fleurmore.myshopify.com/products/florence-verdant-white` returns **200** and serves a minimal Shopify theme (`theme;desc="165582733562"`). Its HTML contains a client-side redirect script:

```text
storefrontConfigHostname = "go.to.lovable.app/?t=<token>"
redirectUrl = new URL(storefrontUrl)   // pathname is "/" — the original path is dropped
customRedirectsStr = ""                // empty: no path mapping configured
window.location.replace(redirectUrl)
```

That script (part of the Lovable headless redirect theme installed **in the Shopify store**, not in this repo) sends every myshopify URL to the storefront host, which resolves to `https://fleurmore.com/` — the bare root. The path is discarded because `redirectUrl` starts from the storefront URL and only keeps the path when a `customRedirects` rule matches.

The same theme also emits `<link rel="canonical" href="https://go.to.lovable.app/?t=...">` on product pages, which is undesirable for SEO.

## The fix (Shopify-side, not code)

The theme already supports path mapping through its `customRedirects` setting, formatted as `from>to` entries separated by `<br/>`. It is currently empty. Setting it to:

```text
/products>/flowers
```

makes `https://fleurmore.myshopify.com/products/florence-verdant-white` land on
`https://fleurmore.com/flowers/florence-verdant-white`.

Optionally add `/collections>/collections` if collection URLs matter too.

Because this value lives in the Shopify theme's settings (theme `165582733562` on `fleurmore.myshopify.com`), it has to be changed in the Shopify admin theme customizer / theme settings for that redirect theme — there is no file in this project to edit. I can point you to the exact field in the admin.

Also worth doing while in there: keep `/products/{handle}` links working on our own domain (already handled by `src/routes/products.$slug.ts`), and consider pointing Meta's catalog links directly at `https://fleurmore.com/flowers/{handle}` so shoppers skip the double hop entirely.

## Proposed next steps

1. Set the redirect theme's custom-redirects setting to `/products>/flowers` in Shopify admin (I'll guide you; no code change).
2. Re-test the myshopify product URL and confirm it lands on `/flowers/{handle}`.
3. If desired, switch the Meta catalog feed's link field to `https://fleurmore.com/flowers/{handle}` as the canonical destination.

No changes to this project's code are required for this issue.
