# Fleurmore branding on the Google sign-in screen

The screen you're seeing ("Fleurmore Bloom Builder" with a Lovable logo) is Google's
own consent screen. Its name and logo come from the Google OAuth app used for sign-in —
right now that's Lovable's shared, managed OAuth app, which is why it shows their logo
and the old project name. Nothing in our code can change that text.

To show the Fleurmore logo and just "Fleurmore", the sign-in has to run through a Google
OAuth app that belongs to Fleurmore. That's a one-time setup in Google, then a paste of
two values into the backend auth settings.

## What we'll do

1. I add real `/privacy` and `/terms` pages (Google's consent screen requires working
   links for both) and wire the footer's placeholder Privacy/Terms links to them.
2. You create a Google OAuth app for Fleurmore (steps below) and paste its Client ID and
   Client Secret into Cloud → Users → Auth Settings → Sign-in methods → Google.
3. I verify the sign-in flow end to end afterwards (email/password and Google) and fix
   anything that breaks in `/auth`.

## Privacy Policy (`/privacy`) — what it will actually say

Written to match how Fleurmore really operates, not boilerplate:

- What we collect: name, email, phone, shipping address, event date and palette notes
  you enter; order history; favorites and saved collections; email-signup addresses from
  the welcome offer; basic device/usage data.
- Payment data: card details are entered on Shopify's checkout and processed by Shopify's
  payment provider — Fleurmore never receives or stores card numbers. The 25% refundable
  rental deposit is authorized and released through that same checkout.
- Accounts and sign-in: email/password or Google. Signing in with Google shares only your
  name, email address and profile picture with us — never your Google password or contacts.
- Service providers named plainly: Shopify (store, checkout, fulfillment), our hosting and
  database provider, and our email sender (`notify@fleurmore.com` on fleurmore.com).
- How we use it: to fulfill and ship orders, send order-status and deposit emails, run the
  account portal, and (only if you opt in) send occasional offers.
- We do not sell personal information.
- Your rights: request access, correction or deletion by writing to support@fleurmore.com;
  unsubscribe links in every marketing email; deleting your account removes profile,
  favorites and collections (order records are kept as required for tax/records).
- Cookies and local storage: session cookies for sign-in, plus local storage for cart,
  favorites, saved collections and the event date.
- Children: not intended for under-16s.
- Contact + "last updated" date.

## Terms of Service (`/terms`) — what it will actually say

- Who we are and what we sell: made-to-order silk/faux florals, available to **buy** or
  to **rent**, shipped nationwide from the Houston, Texas studio.
- Orders and pre-orders: made-to-order pieces have a production lead time; the product page
  shows an "Order by" date and arrival window based on your event date. We ship to arrive
  before the event date you give us — accurate event dates are your responsibility.
- Prices are shown as a range (rental low, purchase high); prices, taxes and shipping are
  calculated at Shopify checkout.
- Rentals: full rental fee charged up front, plus a separate **25% refundable damage
  deposit** authorized at booking and released within 5 days of the return being inspected.
  Return window, return shipping, and what counts as normal wear vs. damage/loss.
- Changes and cancellations: mirrors the policy already shown on product pages
  (`src/components/policy.tsx`) so the two never disagree.
- Substitutions: florals are handmade, so exact stems/shades may vary slightly.
- Accounts: you're responsible for your credentials; we may suspend accounts for abuse.
- Intellectual property: site imagery, product photography and copy are Fleurmore's.
- Disclaimers, limitation of liability, governing law (Texas), and how we notify you of
  changes to the terms, plus contact + "last updated" date.

I'll note on both pages that they're general terms rather than legal advice; have counsel
review before you rely on them for a dispute.



Once switched, the consent screen reads "Sign in to Fleurmore" with your FM monogram,
and the Lovable branding disappears. No code changes are needed for the switch itself.

## Consent screen values

- App name: `Fleurmore`, support email: support@fleurmore.com
- Authorized domain: `fleurmore.com`
- Application home page: `https://fleurmore.com`
- Privacy policy: `https://fleurmore.com/privacy`
- Terms of service: `https://fleurmore.com/terms`


## Steps on your side (Google Cloud Console)

1. Create/select a project, open **APIs & Services → OAuth consent screen**.
   - App name: `Fleurmore`
   - Support email: support@fleurmore.com
   - App logo: the FM monogram (Google requires a square PNG, 120x120 or larger)
   - Authorized domains: `fleurmore.com`
   - Scopes: `openid`, `userinfo.email`, `userinfo.profile`
2. **Credentials → Create credentials → OAuth client ID → Web application**.
   - Authorized redirect URI: copy it verbatim from the Google section of Cloud →
     Users → Auth Settings (I'll point you at it when you're there).
3. Copy the Client ID + Client Secret into that same Google section and save.

Note: if you upload a logo, Google may require brand verification before it displays
publicly; the app name changes immediately either way.

## Technical notes

- New routes `src/routes/privacy.tsx` and `src/routes/terms.tsx`, using `SiteHeader` /
  `SiteFooter` and the existing ivory/bordeaux type scale, each with its own `head()`
  meta. `src/components/SiteFooter.tsx` Privacy/Terms `href="#"` become real links.
- `src/routes/auth.tsx` keeps calling `lovable.auth.signInWithOAuth("google", { redirect_uri: ... })`;
  swapping to your own credentials is a provider-config change, not a code change.
- Do not remove the managed provider config until the new credentials are saved, or
  Google sign-in will error with "Unsupported provider" in between.
- Privacy/Terms must be published before Google will accept the links.
- After the switch I'll run a live sign-in check on the preview and confirm the session
  hydrates and the post-sign-in redirect still lands on `/account`.

