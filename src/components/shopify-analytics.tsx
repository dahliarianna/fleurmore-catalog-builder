import { useEffect, useRef } from "react";
import { useRouterState } from "@tanstack/react-router";
import { ensureShopifyCookies, pageKindForPath, reportShopifyPageView } from "@/lib/shopify-analytics";

/**
 * Reports storefront page/product/collection views to Shopify's own analytics
 * so Shopify Analytics and Live View reflect real browsing, not just checkout.
 * Purely additive: it never touches the Meta pixel or the checkout handoff.
 */
export function ShopifyAnalytics() {
  const location = useRouterState({ select: (s) => s.location });
  const lastKeyRef = useRef<string | null>(null);

  useEffect(() => {
    ensureShopifyCookies();
  }, []);

  useEffect(() => {
    const pathname = location.pathname;
    const search = typeof location.searchStr === "string" ? location.searchStr : "";
    const { pageType, handle } = pageKindForPath(pathname);
    const key = pageType === "search" ? `${pathname}${search}` : pathname;
    if (lastKeyRef.current === key) return;
    lastKeyRef.current = key;

    const searchString =
      pageType === "search"
        ? new URLSearchParams(search).get("q") || undefined
        : undefined;

    void reportShopifyPageView({
      pageType,
      ...(pageType === "collection" && handle ? { collectionHandle: handle } : {}),
      ...(searchString ? { searchString } : {}),
    });
  }, [location.pathname, location.searchStr]);

  return null;
}
