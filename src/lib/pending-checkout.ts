/**
 * Tracks the checkout handoff so the shopper can be returned to /receipt with a
 * real order number once Shopify has recorded the order.
 *
 * Shopify's hosted checkout cannot be told to redirect back to a custom
 * storefront, so the storefront remembers the Meta purchase event id it sent to
 * Shopify as a cart attribute. The order webhook stores that same id, which lets
 * the storefront look the order up when the shopper comes back to the site.
 */

const KEY = "fm_pending_checkout";
/** Give up after this long: anything older is almost certainly an abandoned checkout. */
const MAX_AGE_MS = 1000 * 60 * 45;

export interface PendingCheckout {
  eventId: string;
  at: number;
}

export function markPendingCheckout(eventId?: string): void {
  if (typeof window === "undefined" || !eventId) return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ eventId, at: Date.now() }));
  } catch {
    // storage unavailable — the server-side Purchase still covers the order
  }
}

export function getPendingCheckout(): PendingCheckout | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingCheckout;
    if (!parsed?.eventId || typeof parsed.at !== "number") return null;
    if (Date.now() - parsed.at > MAX_AGE_MS) {
      clearPendingCheckout();
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearPendingCheckout(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // nothing to clear
  }
}
