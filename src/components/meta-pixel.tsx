import { useEffect, useRef } from "react";
import { useRouterState } from "@tanstack/react-router";

export const PIXEL_ID = "2004180390245798";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

/** Fire a standard Meta Pixel event only when the browser API is ready. */
export function trackMetaEvent(event: string, params?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  if (typeof window.fbq !== "function") return;
  try {
    window.fbq("track", event, params);
  } catch (e) {
    console.error("Meta Pixel tracking error:", e);
  }
}

/** Fire a custom Meta Pixel event only when the browser API is ready. */
export function trackMetaCustomEvent(event: string, params?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  if (typeof window.fbq !== "function") return;
  try {
    window.fbq("trackCustom", event, params);
  } catch (e) {
    console.error("Meta Pixel tracking error:", e);
  }
}

/**
 * Client-side route-change tracking for TanStack Router.
 * The base pixel code in the document head fires the initial PageView;
 * this component fires PageView on subsequent client-side navigations.
 */
export function MetaPixel() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isFirst = useRef(true);

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }
    trackMetaEvent("PageView");
  }, [pathname]);

  return null;
}
