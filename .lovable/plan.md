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

