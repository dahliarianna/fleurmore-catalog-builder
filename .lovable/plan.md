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

Shopify's "Send test notification" doesn't show you the result anywhere — the `userErrors: []` response you saw only means Shopify accepted the request and fired it. There's no delivery log in Shopify Admin, and right now our endpoint silently rejects bad signatures, so nothing shows up on our side either. I checked the server logs for the last hour and there are no entries for the endpoint at all.

So the plan adds one small code change to make verification visible:

- Log every incoming webhook hit in `src/routes/api/public/shopify-order.ts`: topic, order reference, and whether the signature passed or failed (never the secret itself).
- After the secret is updated, you press **Send test notification** again and I read the server logs: a signature-failure line means the secret still doesn't match; an accepted line means it's wired up and branded emails will fire on real orders.


## Notes

- The single Shopify signing key covers all webhooks in the store, so one secret is enough for all three topics.
- The endpoint at `src/routes/api/public/shopify-order.ts` already verifies `X-Shopify-Hmac-Sha256` against `SHOPIFY_WEBHOOK_SECRET`, so no code changes are needed — only the secret value has to be swapped.
- Emails only send once the sending domain (fleurmore.com) is verified; if that isn't done yet, we handle it right after this.
