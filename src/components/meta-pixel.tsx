import { useEffect, useRef } from "react";
import { useRouterState } from "@tanstack/react-router";
import { sendMetaConversion } from "@/lib/meta-capi.functions";
import { captureMetaParams } from "@/lib/meta-params";
import { recordMetaEvent } from "@/lib/meta-event-log";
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

/** Diagnostic-only: mirror the call into the local dedupe monitor log. */
function logForMonitor(
  event: string,
  eventId: string,
  suppressed: boolean,
  mirrored: boolean,
  params?: MetaPixelEventParams,
) {
  const rawIds = params?.["content_ids"];
  const contentIds = Array.isArray(rawIds) ? rawIds.map((v) => String(v)).slice(0, 20) : [];
  const rawValue = params?.["value"];
  recordMetaEvent({
    event,
    eventId,
    at: Date.now(),
    suppressed,
    mirrored,
    path: window.location.pathname,
    contentIds,
    ...(typeof rawValue === "number" ? { value: rawValue } : {}),
  });
}

/** Fire a standard Meta Pixel event only when the browser API is ready and on production domains. */
export function trackMetaEvent(
  event: string,
  params?: MetaPixelEventParams,
  explicitEventId?: string,
) {
  if (typeof window === "undefined") return;
  if (!isProductionMetaDomain()) {
    logForMonitor(event, explicitEventId || generateEventId(event), true, false, params);
    return;
  }
  const eventId = explicitEventId || generateEventId(event);
  if (typeof window.fbq === "function") {
    try {
      // eventID belongs in the options object only: duplicating it inside custom
      // data pollutes the event payload Meta stores.
      window.fbq("track", event, { ...params }, { eventID: eventId });
    } catch (e) {
      console.error("Meta Pixel tracking error:", e);
    }
  }
  logForMonitor(event, eventId, false, true, params);
  void mirrorToServer(event, eventId, params);
}


/** Fire a custom Meta Pixel event only when the browser API is ready and on production domains. */
export function trackMetaCustomEvent(event: string, params?: MetaPixelEventParams) {
  if (typeof window === "undefined") return;
  if (!isProductionMetaDomain()) return;
  if (typeof window.fbq !== "function") return;
  try {
    const eventId = generateEventId(event);
    window.fbq("trackCustom", event, { ...params }, { eventID: eventId });
    logForMonitor(event, eventId, false, false, params);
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

  // Inject the base pixel client-side so it can't be lost during hydration.
  useEffect(() => {
    if (!isProductionMetaDomain()) return;
    const w = window as Window & {
      _fbq?: unknown;
      __fleurmorePixelInit?: boolean;
    };
    if (!w.fbq) {
      const n = function (...args: unknown[]) {
        const self = n as unknown as {
          callMethod?: (...a: unknown[]) => void;
          queue: unknown[];
        };
        if (self.callMethod) self.callMethod.apply(self, args);
        else self.queue.push(args);
      } as unknown as {
        (...args: unknown[]): void;
        push: unknown;
        loaded: boolean;
        version: string;
        queue: unknown[];
      };
      n.push = n;
      n.loaded = true;
      n.version = "2.0";
      n.queue = [];
      w.fbq = n as unknown as Window["fbq"];
      if (!w._fbq) w._fbq = n;
    }
    if (!document.querySelector('script[src*="connect.facebook.net/en_US/fbevents.js"]')) {
      const s = document.createElement("script");
      s.async = true;
      s.src = "https://connect.facebook.net/en_US/fbevents.js";
      const first = document.getElementsByTagName("script")[0];
      first?.parentNode?.insertBefore(s, first) ?? document.head.appendChild(s);
    }
    if (!w.__fleurmorePixelInit) {
      w.__fleurmorePixelInit = true;
      w.fbq?.("init", PIXEL_ID);
    }
  }, []);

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
