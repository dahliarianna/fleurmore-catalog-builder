# Fix the Shopify Webhook Secret

You're right — Shopify never asks you to enter a secret when creating a webhook. Shopify generates the signing key itself, and we have to use *their* value, not one you invent.

## What to do (5 minutes, no code changes)

1. In Shopify Admin go to **Settings → Notifications → Webhooks**.
2. Scroll to the bottom of that page. Below the webhook list there's a line like *"Your webhooks will be signed with"* followed by a long string (it may be hidden behind a "click to reveal" link).
3. Copy that string exactly — no spaces, no quotes.
4. Paste it into the project's `SHOPIFY_WEBHOOK_SECRET` secret, replacing the random value you created. I'll open the secure form for that once you approve.
5. Confirm the three webhooks exist, all pointing at `https://www.fleurmore.com/api/public/shopify-order`, format **JSON**, API version **2025-07**:
   - Order creation
   - Order updated
   - Fulfillment creation

## Then we verify

- From Shopify's webhook list, use **Send test notification** on the Order creation webhook.
- I check the endpoint logs: a `401 Invalid signature` means the secret still doesn't match; a `200` means it's wired up and branded emails will fire on real orders.

## Notes

- The single Shopify signing key covers all webhooks in the store, so one secret is enough for all three topics.
- The endpoint at `src/routes/api/public/shopify-order.ts` already verifies `X-Shopify-Hmac-Sha256` against `SHOPIFY_WEBHOOK_SECRET`, so no code changes are needed — only the secret value has to be swapped.
- Emails only send once the sending domain (fleurmore.com) is verified; if that isn't done yet, we handle it right after this.
