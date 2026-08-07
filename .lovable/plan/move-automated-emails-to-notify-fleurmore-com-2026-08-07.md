# Move automated emails to notify@fleurmore.com

Keep `support@fleurmore.com` for human tech/customer support only. All automated emails (account emails and order emails) send from a dedicated notification address instead.

## What changes

- **From address**: automated emails show `Fleurmore <notify@fleurmore.com>` instead of `support@fleurmore.com`.
- **Replies**: if a customer hits Reply, it still goes to `support@fleurmore.com`, so a real person sees it.
- **Footer**: the contact line inside the emails keeps showing `support@fleurmore.com` as the way to reach you.

Nothing about deliverability changes — emails still send over the verified `notify.fleurmore.com` sending domain, which stays invisible to customers.

## Which emails are affected

- Account emails: confirm signup, sign-in link, password reset, invitation, email change, verification code.
- Order emails: order confirmed, in production, shipped, deposit released.

## Technical details

- `src/routes/lovable/email/auth/webhook.ts`: change `from` to `` `${SITE_NAME} <notify@${FROM_DOMAIN}>` ``. `SENDER_DOMAIN` and `FROM_DOMAIN` constants stay as scaffolded.
- `src/lib/email-templates/send-email.ts`: change `from` to `notify@${FROM_DOMAIN}`; leave the `reply_to` default at `support@${FROM_DOMAIN}`.
- `src/lib/email-templates/brand.tsx`: leave `support: 'support@fleurmore.com'` unchanged so the footer contact stays.
- Auth handler options do not accept a reply-to field, so account emails inherit the platform default; the from-address change is the substantive part there.
- Typecheck after the edits. The new address takes effect on the live site after publishing.
