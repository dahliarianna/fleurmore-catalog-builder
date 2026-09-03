import { useEffect, useRef } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { findOrderByCheckoutId } from "@/lib/order-lookup.functions";
import {
  getPendingCheckout,
  clearPendingCheckout,
} from "@/lib/pending-checkout";

const POLL_MS = 5000;
/** Stop polling after this long in one visit; a later visit tries again. */
const POLL_WINDOW_MS = 1000 * 60 * 3;

/**
 * Brings the shopper back to /receipt?order=... after Shopify's hosted checkout.
 *
 * Shopify cannot redirect a hosted checkout to a custom storefront, so instead we
 * watch for the order the webhook records against the pending checkout's Meta
 * event id. As soon as it exists, we send the shopper to the receipt, which is
 * where the browser Purchase event fires — deduplicated against the server-side
 * Conversions API Purchase through that same shared event id.
 */
export function usePostCheckoutRedirect() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const startedAt = useRef<number>(Date.now());
  const busy = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (pathname === "/receipt" || pathname === "/checkout") return;

    let cancelled = false;
    let timer: ReturnType<typeof setInterval> | undefined;

    const check = async () => {
      if (cancelled || busy.current) return;
      const pending = getPendingCheckout();
      if (!pending) return;
      if (Date.now() - startedAt.current > POLL_WINDOW_MS) return;
      busy.current = true;
      try {
        const result = await findOrderByCheckoutId({ data: { eventId: pending.eventId } });
        if (cancelled || !result?.order) return;
        clearPendingCheckout();
        navigate({ to: "/receipt", search: { order: result.order } });
      } catch {
        // transient failure — the next poll retries
      } finally {
        busy.current = false;
      }
    };

    void check();
    timer = setInterval(() => void check(), POLL_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") void check();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [navigate, pathname]);
}
