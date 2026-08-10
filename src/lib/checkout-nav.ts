/**
 * Sends the shopper to Shopify's hosted checkout.
 *
 * Desktop keeps the new-tab behaviour so the storefront stays open, while
 * small screens navigate in place — mobile browsers commonly block popups,
 * which made the checkout button look like it did nothing.
 */
export function goToCheckout(url: string) {
  if (!url) return;

  const isSmallScreen =
    typeof window !== "undefined" &&
    window.matchMedia("(max-width: 767px)").matches;

  if (isSmallScreen) {
    window.location.href = url;
    return;
  }

  const opened = window.open(url, "_blank");
  if (!opened) window.location.href = url; // popup blocked
}
