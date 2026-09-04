/**
 * Image URL helpers.
 *
 * Shopify's CDN can resize on the fly via a `width` query param, and it already
 * negotiates modern formats (WebP/AVIF) from the browser's Accept header. Grid
 * thumbnails were previously loading the full-size original (often 2000px+ /
 * 1-3 MB) into a ~400px box, so we now request a rendition close to the real
 * display size.
 */

const SHOPIFY_CDN = "cdn.shopify.com";

/** True when the URL is served by Shopify's image CDN (supports resizing). */
export function isShopifyCdn(url: string): boolean {
  return typeof url === "string" && url.includes(SHOPIFY_CDN);
}

/**
 * Return `url` resized to `width` device pixels when the host supports it.
 * Non-Shopify URLs (bundled assets, uploads) are returned untouched.
 */
export function cdnImage(url: string | undefined | null, width: number): string {
  if (!url) return "";
  if (!isShopifyCdn(url)) return url;
  try {
    const u = new URL(url);
    u.searchParams.set("width", String(Math.round(width)));
    return u.toString();
  } catch {
    return url;
  }
}

/** Build a `srcset` string so the browser can pick the cheapest rendition. */
export function cdnSrcSet(
  url: string | undefined | null,
  widths: number[] = [320, 480, 640, 900, 1200],
): string | undefined {
  if (!url || !isShopifyCdn(url)) return undefined;
  return widths.map((w) => `${cdnImage(url, w)} ${w}w`).join(", ");
}

/**
 * A tiny (20px wide) rendition used as a blurred placeholder while the real
 * image decodes. Costs ~1 KB and paints almost immediately.
 */
export function cdnBlurUrl(url: string | undefined | null): string | undefined {
  if (!url || !isShopifyCdn(url)) return undefined;
  return cdnImage(url, 20);
}
