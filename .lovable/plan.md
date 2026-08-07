# Branded Fleurmore sign-up & sign-in emails

Right now account emails (confirm your email, password reset, magic link) go out through the
default system sender `no-reply@auth.lovable.cloud` with generic wording like "Thanks for signing
up for Fleurmore Bloom Builder app!". Both the sender and the wording come from the built-in
fallback templates, which is why they don't match the brand.

Your sending domain `notify.fleurmore.com` is already verified, so we can move these emails onto
Fleurmore's own templates.

## What changes

- **Sender**: emails come from `Fleurmore <support@fleurmore.com>` instead of the
  `no-reply@auth.lovable.cloud` address, matching the order emails already sending today.
- **Wording**: no more "Bloom Builder app". Copy is written for Fleurmore shoppers, e.g.
  - Confirm email subject: "Confirm your Fleurmore account"
  - Body: "Welcome to Fleurmore — confirm your email to save florals, build collections and track
    your order." with a bordeaux "Confirm my email" button.
  - Password reset: "Reset your Fleurmore password", with the reset link and a note that it
    expires and can be ignored if they didn't request it.
  - Magic link, invite, email-change and re-authentication get the same treatment.
- **Look**: ivory background, bordeaux serif heading, the FM monogram logo at the top, and a
  footer with fleurmore.com and support@fleurmore.com — same visual language as the order
  confirmation emails.

Displayed brand name will be **Fleurmore** in headings and signatures, with **fleurmore.com**
used in the footer link only (not as the name in sentences).

## Technical notes

- Scaffold the managed auth email templates, which creates `src/lib/email-templates/` entries for
  the six auth actions (signup, invite, magiclink, recovery, email_change, reauthentication) plus
  the auth webhook route at `/lovable/email/auth/webhook`.
- Restyle those templates against the existing `src/lib/email-templates/brand.tsx` shell so auth
  and order emails are visually identical; keep `Body` background white per email-client rules.
- Keep all six action entries in the route's `emails` map with Fleurmore subjects.
- Sender domain, API key and send URL stay as scaffolded (they resolve to the verified
  `notify.fleurmore.com`).
- Publish afterwards so the webhook route is live; until then the default templates keep sending.
