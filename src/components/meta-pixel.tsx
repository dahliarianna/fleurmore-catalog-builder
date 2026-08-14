import { useEffect, useRef } from "react";
import { useRouterState } from "@tanstack/react-router";
import { sendMetaConversion } from "@/lib/meta-capi.functions";
import { supabase } from "@/integrations/supabase/client";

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

/**
 * Mirror the event to the Meta Conversions API with the same event id so Meta
 * deduplicates the browser/server pair. Failures are intentionally silent.
 */
async function mirrorToServer(event: string, eventId: string, params?: MetaPixelEventParams) {
  if (typeof window === "undefined") return;
  try {
    let email: string | undefined;
    try {
      const { data } = await supabase.auth.getSession();
      email = data.session?.user?.email ?? undefined;
    } catch {
      // signed out or auth unavailable
    }
    const customData = params ? { ...params } : undefined;
    if (customData) delete customData["eventID"];
    await sendMetaConversion({
      data: {
        eventName: event,
        eventId,
        eventSourceUrl: window.location.href,
        ...(customData && Object.keys(customData).length ? { customData } : {}),
        ...(email ? { email } : {}),
      },
    });
  } catch {
    // never surface tracking failures to shoppers
  }
}

/** Fire a standard Meta Pixel event only when the browser API is ready. */
export function trackMetaEvent(event: string, params?: MetaPixelEventParams) {
  if (typeof window === "undefined") return;
  const eventId = generateEventId(event);
  if (typeof window.fbq === "function") {
    try {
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
  void mirrorToServer(event, eventId, params);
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
