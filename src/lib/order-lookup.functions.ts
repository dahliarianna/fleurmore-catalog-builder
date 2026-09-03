import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/**
 * Resolves the order number for a just-completed checkout from the Meta purchase
 * event id the storefront wrote onto the Shopify cart. Returns nothing but the
 * order number so it is safe to call without a session (guest checkout).
 */
export const findOrderByCheckoutId = createServerFn({ method: "GET" })
  .inputValidator((data) =>
    z
      .object({ eventId: z.string().min(8).max(128) })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("orders")
      .select("order_number, shopify_order_id")
      .eq("meta_event_id", data.eventId)
      .order("placed_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error || !row) return { order: null as string | null };
    return { order: (row.order_number ?? row.shopify_order_id ?? null) as string | null };
  });
