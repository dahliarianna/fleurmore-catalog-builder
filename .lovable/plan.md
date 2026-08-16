# Setting the External Redirect theme's customRedirects

## Short answer: I can't do this one

My Shopify access is limited to products, variants, price rules, and discount codes, plus store metadata (domain, storefront token, admin link). There is no theme / asset / `settings_data.json` capability in that toolset, so I cannot write the `customRedirects` value programmatically. It has to be set on the Shopify side.

## Exact change to make

Target: theme `165582733562` ("External Redirect") on `fleurmore.myshopify.com`.
Setting name: `customRedirects` (a theme setting, currently an empty string).
New value:

```text
/products>/flowers
```

Format is `from>to`, multiple rules separated by `<br/>`. Optionally add collections too:

```text
/products>/flowers<br/>/collections>/collections
```

## Route around the broken theme editor

The customizer UI being dead (and the 500) is a Shopify-side glitch. Two ways that avoid it entirely:

1. Edit the theme file directly — Admin > Online Store > Themes > find "External Redirect" > ... > **Edit code** > `config/settings_data.json`, then set the `customRedirects` key inside `current` to `/products>/flowers` and Save. The code editor is a separate surface from the customizer and usually still loads when the customizer breaks.
2. If Edit code is also unresponsive: try an incognito window with extensions disabled, or a different browser. If it still fails, it's a Shopify platform issue for their support.

Verification after saving: open
`https://fleurmore.myshopify.com/products/florence-verdant-white`
and confirm it lands on `https://fleurmore.com/flowers/florence-verdant-white` rather than the bare root.

## Recommended alternative (no Shopify work at all)

Point the Meta catalog feed's `link` field directly at `https://fleurmore.com/flowers/{handle}`. Shoppers then skip the myshopify hop entirely, Meta crawls a 200 instead of a redirect chain, and the theme setting stops mattering. `/products/{handle}` on our own domain already 308s to `/flowers/{handle}` via `src/routes/products.$slug.ts`, so existing catalog links keep working meanwhile.

## Code changes in this project

None required for this issue.
