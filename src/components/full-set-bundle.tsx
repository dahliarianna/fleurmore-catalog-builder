import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useCartStore } from "@/stores/cartStore";
import {
  FULL_SET_DISCOUNT_CODE,
  FULL_SET_DISCOUNT_PERCENT,
  bundleTotals,
  fullSetPartners,
  isCenterpiece,
  money,
} from "@/lib/merchandising";
import { defaultSellingPlanId, type MappedProduct } from "@/lib/shopify";

/**
 * Bundle offer shown on centerpiece pages: the centerpiece plus a matching
 * aisle arrangement and entryway piece from the same collection, 10% off.
 */
export function ReserveFullSet({
  product,
  allProducts,
}: {
  product: MappedProduct;
  allProducts: MappedProduct[];
}) {
  const addItems = useCartStore((s) => s.addItems);
  const [busy, setBusy] = useState(false);

  if (!isCenterpiece(product)) return null;
  const { aisle, entry } = fullSetPartners(product, allProducts);
  if (!aisle || !entry) return null;

  const set = [product, aisle, entry];
  const { full, discounted, saving } = bundleTotals(set);
  const currency = product.currencyCode || "USD";

  const addSet = async () => {
    if (busy) return;
    setBusy(true);
    await addItems(
      set.map((p) => ({
        variantId: p.rentVariantId,
        productId: p.rentVariantId,
        slug: p.slug,
        name: p.name,
        price: p.price,
        img: p.img,
        qty: 1,
        mode: "rent" as const,
        selectedOptions: [],
        sellingPlanId: defaultSellingPlanId(p, "rent"),
          shipsInstantly: p.shipsInstantly,
      })),
      FULL_SET_DISCOUNT_CODE,
    );
    const applied = useCartStore.getState().discountCode === FULL_SET_DISCOUNT_CODE;
    setBusy(false);
    toast.success("Full set added to your reservation", {
      description: applied
        ? `${FULL_SET_DISCOUNT_PERCENT}% off applied — you save ${money(saving, currency)}.`
        : "Add your event date at checkout to finalise the reservation.",
      position: "top-center",
    });
  };

  return (
    <section className="max-w-[1440px] mx-auto px-6 pb-4">
      <div className="rounded-3xl border border-border bg-ivory/70 px-6 py-7 sm:px-8">
        <div className="flex items-center gap-2 text-bordeaux">
          <Sparkles className="w-4 h-4" strokeWidth={1.5} />
          <h2 className="serif text-2xl text-foreground">Reserve the Full Set</h2>
        </div>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Centerpieces alone rarely tell the whole story. Add a matching aisle arrangement and
          entryway piece from the same collection, and save {FULL_SET_DISCOUNT_PERCENT}% when you
          reserve all three together.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {set.map((p, i) => (
            <div key={p.slug} className="flex gap-3">
              <div className="w-16 shrink-0 overflow-hidden rounded-xl bg-background ring-1 ring-border">
                <img src={p.img} alt={p.name} className="w-full h-full object-cover aspect-[4/5]" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] tracking-[0.16em] uppercase text-muted-foreground">
                  {i === 0 ? "Your centerpiece" : i === 1 ? "Aisle" : "Entryway"}
                </p>
                <Link
                  to="/flowers/$slug"
                  params={{ slug: p.slug }}
                  className="serif text-sm leading-snug line-clamp-2 hover:text-bordeaux transition-colors"
                >
                  {p.name}
                </Link>
                <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                  {money(p.rentAmount, currency)}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm">
            <span className="text-muted-foreground line-through tabular-nums">
              {money(full, currency)}
            </span>
            <span className="ml-3 serif text-2xl tabular-nums">{money(discounted, currency)}</span>
            <span className="ml-2 text-[11px] tracking-[0.14em] uppercase text-bordeaux">
              Save {money(saving, currency)}
            </span>
          </div>
          <button
            type="button"
            onClick={addSet}
            disabled={busy}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-bordeaux to-primary text-primary-foreground px-7 py-3.5 text-xs uppercase tracking-widest shadow-sm hover:shadow-lg hover:brightness-110 active:scale-[0.98] disabled:opacity-40 transition-all"
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add the Full Set"}
          </button>
        </div>
      </div>
    </section>
  );
}
