/**
 * Sends the shopper to Shopify's hosted checkout in the same tab.
 *
 * A single-tab handoff keeps the flow linear on every device: the shopper
 * never ends up juggling a stale storefront tab, and mobile browsers never
 * silently block a popup.
 */
export function goToCheckout(url: string) {
  if (!url) return;
  window.location.href = url;
}
