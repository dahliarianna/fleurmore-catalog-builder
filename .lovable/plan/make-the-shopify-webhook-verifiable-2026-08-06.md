# Make the Shopify Webhook Verifiable

Shopify never asks you to enter a secret when creating a webhook — it generates one signing key for the whole store, and our endpoint must use that value. You already have the right key saved as `SHOPIFY_WEBHOOK_SECRET`, so the setup side is done.

One housekeeping note: since that key was pasted into chat, it's worth rotating it in Shopify at some point and re-saving the new value — I can handle the re-save whenever you want.

## What to confirm on your side

The three webhooks exist, all pointing at `https://www.fleurmore.com/api/public/shopify-order`, format **JSON**. Whatever API version Shopify offers is fine — use **2025-10** if that's the only choice. The webhook version is independent of the `2025-07` version the storefront uses, and our endpoint reads the order fields it needs (id, name, email, tags, line items, note attributes, fulfillments) which are stable across both.

- Order creation
- Order updated
- Fulfillment creation

## Why you can't see the test notification

Shopify's "Send test notification" gives you no result anywhere — the `userErrors: []` response only means Shopify accepted the request and fired it. There's no delivery log in Shopify Admin, and our endpoint currently rejects bad signatures silently, so nothing shows on our side either. I checked the server logs and there are no entries for the endpoint at all.

## The change

Add logging to `src/routes/api/public/shopify-order.ts` so every webhook hit is observable:

- On each request, log the topic, order reference, and whether signature verification passed or failed (never the secret or customer PII).
- Log the outcome: which template was chosen, or why the hit was ignored (unrelated topic, no recipient, no rental for a deposit email).
- Keep the existing HMAC check and status codes exactly as they are.

## Then we verify

You press **Send test notification** again in Shopify, and I read the server logs: a signature-failure line means the key doesn't match; an accepted line means it's wired up and branded emails will fire on real orders.

## Notes

- One Shopify signing key covers all webhooks in the store, so a single secret serves all three topics.
- Test notifications carry a dummy order payload, so a successful test may log "no recipient" or send to a placeholder address — that still confirms the signature and routing work.
- Emails only deliver once the sending domain (fleurmore.com) is verified; if that isn't finished, we handle it right after this.
