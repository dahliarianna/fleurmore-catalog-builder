/**
 * Shopify-side behavioural analytics for this headless storefront.
 *
 * Shopify only sees a visitor once they reach the hosted checkout, so its
 * Analytics/Live View showed almost no traffic. Here we report page views,
 * product views and add-to-cart to Shopify's own analytics ingestion using
 * Shopify's official `@shopify/hydrogen-react` helpers (the supported path for
 * custom/headless storefronts).
 *
 * Rules:
 * - Browser only, fully additive, and silent on failure. Nothing here may
 *   affect the Meta pixel or the real Shopify checkout handoff.
 * - The hydrogen-react bundle is imported dynamically so it never enters the
 *   SSR/worker graph.
 */

/** gid of the connected Shopify shop (fleurmore-catalog-builder). */
const SHOP_ID = "gid://shopify/Shop/85319057658";
const CURRENCY = "USD";
/** Headless sales channel id for this storefront. */
const STOREFRONT_ID = "12875497473";

const SHOPIFY_Y = "_shopify_y";
const SHOPIFY_S = "_shopify_s";
const YEAR_SECONDS = 3600 * 24 * 360;
const SESSION_SECONDS = 1800;

export interface AnalyticsProduct {
  productGid: string;
  variantGid?: string;
  name: string;
  brand: string;
  price: string;
  quantity?: number;
  variantName?: string;
}

function isBrowser() {
  return typeof window !== "undefined" && typeof document !== "undefined";
}

function readCookie(name: string): string {
  return document.cookie.match(new RegExp(`\\b${name}=([^;]+)`))?.[1] || "";
}

function writeCookie(name: string, value: string, maxAge: number) {
  const host = window.location.hostname;
  const parts = host.split(".");
  // Share the token across www/apex so the session matches at checkout.
  const domain =
    parts.length >= 2 && !/^\d+$/.test(parts[parts.length - 1])
      ? `; domain=.${parts.slice(-2).join(".")}`
      : "";
  document.cookie = `${name}=${value}; path=/; max-age=${maxAge}; SameSite=Lax${domain}`;
}

function uuid(): string {
  const time = Math.abs(Date.now() >>> 0)
    .toString(16)
    .padStart(8, "0");
  const hash = "xxxx-4xxx-xxxx-xxxxxxxxxxxx".replace(/x/g, () =>
    ((Math.random() * 16) | 0).toString(16),
  );
  return `${time}-${hash.toUpperCase()}`;
}

/**
 * Ensure the Shopify unique-visitor (`_shopify_y`) and session (`_shopify_s`)
 * tokens exist and keep the session token fresh, matching Shopify's own cookie
 * lifetimes so events group into real sessions.
 */
export function ensureShopifyCookies(): { uniqueToken: string; visitToken: string } {
  if (!isBrowser()) return { uniqueToken: "", visitToken: "" };
  try {
    const uniqueToken = readCookie(SHOPIFY_Y) || uuid();
    const visitToken = readCookie(SHOPIFY_S) || uuid();
    writeCookie(SHOPIFY_Y, uniqueToken, YEAR_SECONDS);
    writeCookie(SHOPIFY_S, visitToken, SESSION_SECONDS);
    return { uniqueToken, visitToken };
  } catch {
    return { uniqueToken: "", visitToken: "" };
  }
}

async function basePayload() {
  const { getClientBrowserParameters } = await import("@shopify/hydrogen-react");
  ensureShopifyCookies();
  return {
    ...getClientBrowserParameters(),
    shopId: SHOP_ID,
    currency: CURRENCY,
    storefrontId: STOREFRONT_ID,
    acceptedLanguage: "en",
    hasUserConsent: true,
    analyticsAllowed: true,
    marketingAllowed: true,
    saleOfDataAllowed: true,
  };
}

type PageKind = "index" | "product" | "collection" | "search" | "page" | "cart" | "article";

/** Report a storefront page view (plus product/collection/search context). */
export async function reportShopifyPageView(input: {
  pageType: PageKind;
  resourceId?: string;
  collectionHandle?: string;
  searchString?: string;
  products?: AnalyticsProduct[];
  totalValue?: number;
}): Promise<void> {
  if (!isBrowser()) return;
  try {
    const { sendShopifyAnalytics, AnalyticsEventName, ShopifySalesChannel } = await import(
      "@shopify/hydrogen-react"
    );
    await sendShopifyAnalytics({
      eventName: AnalyticsEventName.PAGE_VIEW,
      payload: {
        ...(await basePayload()),
        shopifySalesChannel: ShopifySalesChannel.headless,
        pageType: input.pageType,
        ...(input.resourceId ? { resourceId: input.resourceId } : {}),
        ...(input.collectionHandle ? { collectionHandle: input.collectionHandle } : {}),
        ...(input.searchString ? { searchString: input.searchString } : {}),
        ...(input.products ? { products: input.products } : {}),
        ...(typeof input.totalValue === "number" ? { totalValue: input.totalValue } : {}),
      } as never,
    });
  } catch (e) {
    console.debug("Shopify page view not reported", e);
  }
}

/** Report an add-to-cart against the Storefront API cart that checkout uses. */
export async function reportShopifyAddToCart(input: {
  cartId: string;
  products: AnalyticsProduct[];
  totalValue: number;
}): Promise<void> {
  if (!isBrowser() || !input.cartId) return;
  try {
    const { sendShopifyAnalytics, AnalyticsEventName, ShopifySalesChannel } = await import(
      "@shopify/hydrogen-react"
    );
    await sendShopifyAnalytics({
      eventName: AnalyticsEventName.ADD_TO_CART,
      payload: {
        ...(await basePayload()),
        shopifySalesChannel: ShopifySalesChannel.headless,
        // Shopify's analytics cart_token is the cart id without the ?key= part,
        // so events line up with the cart that checkout receives.
        cartId: input.cartId.split("?")[0],
        products: input.products,
        totalValue: input.totalValue,
      } as never,
    });
  } catch (e) {
    console.debug("Shopify add to cart not reported", e);
  }
}

/** Map a storefront pathname onto Shopify's page-type vocabulary. */
export function pageKindForPath(pathname: string): { pageType: PageKind; handle?: string } {
  if (pathname === "/") return { pageType: "index" };
  const product = pathname.match(/^\/flowers\/([^/]+)$/);
  if (product && product[1] !== "category") return { pageType: "product", handle: product[1] };
  const collection = pathname.match(/^\/collections\/([^/]+)$/);
  if (collection) return { pageType: "collection", handle: collection[1] };
  if (pathname.startsWith("/flowers/category/")) {
    return { pageType: "collection", handle: pathname.split("/").pop() };
  }
  if (pathname === "/flowers" || pathname === "/collections") return { pageType: "collection" };
  if (pathname === "/search") return { pageType: "search" };
  if (pathname === "/checkout") return { pageType: "cart" };
  if (pathname.startsWith("/journal/")) return { pageType: "article" };
  return { pageType: "page" };
}
