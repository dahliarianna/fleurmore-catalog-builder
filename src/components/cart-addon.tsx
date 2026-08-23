import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Plus } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { getAllProducts } from "@/lib/products.functions";
import { defaultSellingPlanId } from "@/lib/shopify";
import { barAccentFor, money } from "@/lib/merchandising";

/**
 * Cart upsell above the checkout button: one bar accent matching the
 * collection of the pieces already reserved.
 */
export function CartAddOn() {
  const items = useCartStore((s) => s.items);
  const addItem = useCartStore((s) => s.addItem);
  const [busy, setBusy] = useState(false);

  const { data: allProducts = [] } = useQuery({
    queryKey: ["shopify-products"],
    queryFn: () => getAllProducts(),
    staleTime: 5 * 60 * 1000,
  });

  const slugs = items.map((i) => i.slug);
  const pick = barAccentFor(slugs, allProducts);
  if (!pick) return null;

  const currency = pick.currencyCode || "USD";

  const add = async () => {
    if (busy) return;
    setBusy(true);
    await addItem({
      variantId: pick.rentVariantId,
      productId: pick.rentVariantId,
      slug: pick.slug,
      name: pick.name,
      price: pick.price,
      img: pick.img,
      qty: 1,
      mode: "rent",
      selectedOptions: [],
      sellingPlanId: defaultSellingPlanId(pick, "rent"),
      shipsInstantly: pick.shipsInstantly,
    });
    setBusy(false);
  };

  return (
    <div className="rounded-2xl border border-border bg-ivory/70 p-4">
      <p className="serif text-lg">One More Thing?</p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        A small bar accent finishes the room. Add one from your collection for{" "}
        {money(pick.rentAmount, currency)}.
      </p>
      <div className="mt-3 flex items-center gap-3">
        <div className="w-12 shrink-0 overflow-hidden rounded-lg bg-background ring-1 ring-border">
          <img src={pick.img} alt={pick.name} className="w-full h-full object-cover aspect-[4/5]" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="serif text-sm leading-snug line-clamp-2">{pick.name}</p>
          <p className="text-xs text-muted-foreground tabular-nums">
            {money(pick.rentAmount, currency)}
          </p>
        </div>
        <button
          type="button"
          onClick={add}
          disabled={busy}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-primary/60 px-4 py-2.5 text-[10px] uppercase tracking-widest hover:bg-primary hover:text-primary-foreground active:scale-[0.97] disabled:opacity-40 transition-all"
        >
          {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
          Add to Reservation
        </button>
      </div>
    </div>
  );
}
