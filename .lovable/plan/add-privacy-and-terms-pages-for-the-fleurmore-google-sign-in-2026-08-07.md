# Add /privacy and /terms pages for the Fleurmore Google sign-in app

Google requires a live Privacy Policy and Terms of Service URL on your own domain before it will show your branding on the consent screen. These two pages complete that requirement and also make the footer's dead Privacy/Terms links real.

## Privacy Policy (`/privacy`)

Written for how Fleurmore actually operates:

- Who we are: Fleurmore Floral Co., Houston studio, ships nationwide, contact support@fleurmore.com.
- What you give us: account details (email/password or Google name + email + profile photo), order and event-date details, shipping/billing address, favorites and saved collections, contact-form and welcome-offer sign-ups.
- What's collected automatically: device/browser, approximate location, page usage, and the cookies/local storage that keep you signed in and hold your cart, favorites, and event date.
- Payment handling: card data is entered on the hosted checkout provider's PCI-compliant pages; the 25% refundable rental deposit is held and released by the payment processor, never stored by us.
- How we use it: fulfilling rentals and purchases, production scheduling around the event date, deposit authorization and release, transactional emails (confirmed, in production, shipped, deposit released), support, opt-in marketing, fraud prevention.
- Who we share with: commerce/checkout and payments, hosting + database + auth, email delivery, shipping carriers, analytics, and legal requests. Explicit "we do not sell your personal information".
- A dedicated Google sign-in section: exactly what Google shares, that it's used only for authentication, and how to disconnect.
- Retention, your rights (access, correction, deletion, unsubscribe, state privacy laws), security, children, changes, contact.

## Terms of Service (`/terms`)

Covers the rental/purchase model specifically:

- Agreement, eligibility (18+), account responsibility.
- Products and pricing: rental price and purchase price shown as a range, handmade variation, USD excluding tax/shipping, pre-order items.
- Orders and lead times: orders are tied to your event date, the "order by" deadline and guaranteed arrival window, confirmation by email.
- Rentals: full rental fee at checkout, separate 25% refundable damage deposit authorized at booking, release within 5 days of an acceptable return, return-window and late-return rules, itemized damage deductions, no altering or subletting.
- Purchases: final sale once production begins, 3-day damaged-in-transit window.
- Payments, shipping (2–5 days before the event), and changes/cancellations — the cancellation section reuses the same policy text already shown on product pages so the two can never drift apart.
- Acceptable use and IP, disclaimers and liability cap, Texas governing law, changes, contact.

## Technical notes

- New routes `src/routes/privacy.tsx` and `src/routes/terms.tsx`, each with `SiteHeader` / `PageHeader` / `SiteFooter` and its own unique `head()` metadata (title, description, og:title, og:description, og:type, twitter:card).
- Each page renders an "On this page" anchor index above the sections, styled in the existing ivory/bordeaux serif system — no new tokens or hardcoded colors.
- Terms imports `PolicyList` from `src/components/policy.tsx` so the cancellation clauses stay single-sourced from `src/lib/lead-time.ts`.
- `SiteFooter.tsx`: the bottom-bar `Privacy` and `Terms` `<a href="#">` placeholders become real `<Link>`s. Accessibility and "Do Not Sell My Info" stay as-is for now.
- `sitemap[.]xml.ts`: add both new URLs.

After this ships you publish, then paste `https://fleurmore.com/privacy` and `https://fleurmore.com/terms` into your Google OAuth consent screen configuration.
