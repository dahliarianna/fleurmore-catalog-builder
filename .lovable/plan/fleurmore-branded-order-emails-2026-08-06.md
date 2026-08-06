# Fleurmore Branded Order Emails

Build Fleurmore's own automated emails, sent from your domain with the bordeaux logo, instead of relying on Shopify's presets.

## What you'll get

Four branded emails, matching the site's ivory/blush/bordeaux look and logo:

1. **Order confirmed** — items (rental vs purchase), event date, "order by" info, rental fee + 25% refundable deposit line, link to the receipt page.
2. **In production** — florals being assembled, expected ship window based on the event date.
3. **Shipped** — tracking link, "arrives X days before your event" line, care reminder.
4. **Deposit released** — refundable deposit returned, amount and timing, or amount deducted if applicable.

Each links back to the Order Status page on fleurmore.com and shows support@fleurmore.com as the reply address.

## What I need to set up first

- Turn on Lovable Cloud (the backend that sends email) — I'll do this.
- Set up **fleurmore.com** as your sending domain. This adds a few DNS records at your domain provider; I'll surface the exact setup step for you to approve. Emails start delivering once those records verify.

## How the emails get triggered

Orders live in Shopify, so Shopify has to tell the site when something happens. I'll add a secure webhook endpoint to the site that listens for order events and fulfillment updates, verifies the signature, and sends the right email once per event.

One manual step for you afterwards: in Shopify Admin → Settings → Notifications → Webhooks, add the endpoint URL for "Order creation" and "Fulfillment update". I'll give you the exact URL and where to paste it. Production status and deposit release are driven off the order tags the site already uses.

## Not included (and why)

Welcome-subscriber, unused-discount reminder, and abandoned-cart emails are marketing campaigns, not order emails — Lovable's email system doesn't send those, and mixing them in hurts deliverability for your order emails. Leave those three as Shopify Email automations (or a dedicated marketing tool); I can still walk you through switching them on there. Back-in-stock can be added later as a request-based notification.

## Technical notes

- Enable Cloud, then provision the email domain, then scaffold `src/lib/email-templates/` (registry + server-only send helper + preview route).
- Four React Email templates in `src/lib/email-templates/`, inline styles, white body, bordeaux accents, logo hosted from the site.
- New server route `src/routes/api/public/shopify-order.ts`: HMAC-verifies `X-Shopify-Hmac-Sha256` against a stored webhook secret, parses the topic, and calls `sendTemplateEmail` with an idempotency key derived from the order + topic so retries don't double-send.
- Money and deposit figures reuse `src/lib/deposit.ts`; arrival/lead-time copy reuses `src/lib/lead-time.ts`, so email numbers always match the product pages.
- No email queue, cron, or email tables — delivery, retries, and unsubscribe are handled by the platform.
