import { useEffect } from "react";
import { useCartStore } from "@/stores/cartStore";
import { getPendingCheckout } from "@/lib/pending-checkout";

export function useCartSync() {
  const syncCart = useCartStore((state) => state.syncCart);

  useEffect(() => {
    // While a checkout handoff is still being resolved, keep the local cart:
    // the receipt itemises the completed order from it before it is cleared.
    const sync = () => {
      if (getPendingCheckout()) return;
      syncCart();
    };
    sync();
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") sync();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [syncCart]);
}
