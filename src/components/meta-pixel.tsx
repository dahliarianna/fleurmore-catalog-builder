import { useEffect, useRef } from "react";
import { useRouterState } from "@tanstack/react-router";

export const PIXEL_ID = "2004180390245798";

export interface MetaPixelEventParams {
  [key: string]: unknown;
}

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

function generateEventId(event: string): string {
  return `${event}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Fire a standard Meta Pixel event only when the browser API is ready. */
export function trackMetaEvent(event: string, params?: MetaPixelEventParams) {
  if (typeof window === "undefined") return;
  if (typeof window.fbq !== "function") return;
  try {
    const eventId = generateEventId(event);
    window.fbq(
      "track",
      event,
      { ...params, eventID: eventId },
      { eventID: eventId },
    );
  } catch (e) {
    console.error("Meta Pixel tracking error:", e);
  }
}

/** Fire a custom Meta Pixel event only when the browser API is ready. */
export function trackMetaCustomEvent(event: string, params?: MetaPixelEventParams) {
  if (typeof window === "undefined") return;
  if (typeof window.fbq !== "function") return;
  try {
    const eventId = generateEventId(event);
    window.fbq(
      "trackCustom",
      event,
      { ...params, eventID: eventId },
      { eventID: eventId },
    );
  } catch (e) {
    console.error("Meta Pixel tracking error:", e);
  }
}

/**
 * Client-side route-change tracking for TanStack Router.
 * The base pixel code in the document head fires the initial PageView;
 * this component fires PageView only when the pathname actually changes
 * (ignoring query-string-only updates such as filters).
 */
export function MetaPixel() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const lastPathnameRef = useRef<string>(pathname);
  const isFirst = useRef(true);

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      lastPathnameRef.current = pathname;
      return;
    }
    if (pathname === lastPathnameRef.current) return;
    lastPathnameRef.current = pathname;
    trackMetaEvent("PageView");
  }, [pathname]);

  return null;
}
