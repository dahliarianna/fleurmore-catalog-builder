# Welcome Email Popup

A full-screen welcome offer modal that appears shortly after a first-time visitor lands on Fleurmore — modeled on the reference layout, but branded as Fleurmore.

## What the visitor sees

- Centered white modal, close (X) in the top-right, dismissable by clicking the backdrop or pressing Esc.
- FLEURMORE wordmark at the top (site serif type, bordeaux-green brand color) — not the reference brand name.
- Headline: "Spend $500+ / Get $50 Off" in large serif type.
- Email input + full-width "Continue" button.
- "No, I'll Pay Full Price" text link underneath to dismiss.
- After a valid submit: the modal switches to a short thank-you state confirming the offer is on its way, then closes.

## Behavior

- Shows once per visitor: a flag in local storage suppresses it after dismiss or signup, so it doesn't nag on every page.
- Appears ~3 seconds after load so it doesn't fight the hero video.
- Email is validated (trimmed, real email format, length capped) with an inline error message for bad input.
- Mobile-friendly: padded full-width layout, large tap targets, scrolls if the viewport is short.

## Where the email goes

Emails are saved to a new subscribers table in the backend so you have the list, with duplicate addresses handled gracefully (re-submitting the same address is not an error).

Note: sending the actual $50 discount code by email is a marketing send, which Fleurmore's built-in email system does not do. The collected list is what you export or connect to Shopify Email / a marketing tool for the welcome-offer send. I can also generate a real $50-off-$500 discount code in Shopify so the offer is honorable at checkout — say the word and I'll add that.

## Technical notes

- New `src/components/welcome-offer.tsx` (dialog built on the existing shadcn dialog + brand tokens), mounted once in `src/routes/__root.tsx` next to `CartDrawer`.
- Client gate via `localStorage` key `fleurmore_welcome_offer`, timer in `useEffect`, rendered only after hydration to avoid SSR mismatch.
- Zod validation client-side; insert through a server function (`src/lib/subscribers.functions.ts`) so the browser never writes arbitrary rows.
- Migration: `public.email_subscribers` (id, email unique, source, created_at) with RLS enabled, GRANTs for `service_role`, insert handled by the server function; no public read.
