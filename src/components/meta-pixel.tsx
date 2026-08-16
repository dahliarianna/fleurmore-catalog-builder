import { useEffect, useRef } from "react";
import { useRouterState } from "@tanstack/react-router";
import { sendMetaConversion } from "@/lib/meta-capi.functions";
import { captureMetaParams } from "@/lib/meta-params";
import { supabase } from "@/integrations/supabase/client";

export const PIXEL_ID = "2004180390245798";
const ALLOWED_HOSTS = ["fleurmore.com", "www.fleurmore.com"];

export interface MetaPixelEventParams {
  [key: string]: unknown;
}

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

export function isProductionMetaDomain(): boolean {
  if (typeof window === "undefined") return false;
  return ALLOWED_HOSTS.includes(window.location.hostname);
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
    const { fbp, fbc } = captureMetaParams();
    let email: string | undefined;
    let externalId: string | undefined;
    try {
      const session = await Promise.race([
        supabase.auth.getSession().then((r) => r.data.session),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500)),
      ]);
      email = session?.user?.email ?? undefined;
      externalId = session?.user?.id ?? undefined;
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
        ...(externalId ? { externalId } : {}),
        ...(fbp ? { fbp } : {}),
        ...(fbc ? { fbc } : {}),
      },
    });
  } catch (e) {
    console.debug("Meta CAPI mirror skipped", e);
  }

}

/** Fire a standard Meta Pixel event only when the browser API is ready and on production domains. */
export function trackMetaEvent(
  event: string,
  params?: MetaPixelEventParams,
  explicitEventId?: string,
) {
  if (typeof window === "undefined") return;
  if (!isProductionMetaDomain()) return;
  const eventId = explicitEventId || generateEventId(event);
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


/** Fire a custom Meta Pixel event only when the browser API is ready and on production domains. */
export function trackMetaCustomEvent(event: string, params?: MetaPixelEventParams) {
  if (typeof window === "undefined") return;
  if (!isProductionMetaDomain()) return;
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
 * Client-side PageView tracking for TanStack Router.
 * The base pixel code in the head only calls fbq('init'); this component fires
 * the initial PageView (so browser + Conversions API share one event id) and
 * again whenever the pathname changes (ignoring query-string-only updates).
 */
export function MetaPixel() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const lastPathnameRef = useRef<string | null>(null);

  // Capture fbclid/_fbc and _fbp on the landing page, before any event fires.
  useEffect(() => {
    captureMetaParams();
  }, []);

  useEffect(() => {
    if (!isProductionMetaDomain()) return;
    if (pathname === lastPathnameRef.current) return;
    lastPathnameRef.current = pathname;
    trackMetaEvent("PageView");
  }, [pathname]);


  return null;
}
