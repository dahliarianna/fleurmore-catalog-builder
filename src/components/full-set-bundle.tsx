import { Link } from "@tanstack/react-router";
import { Sparkles, Mail } from "lucide-react";
import {
  bundleTotals,
  fullSetPartners,
  isCenterpiece,
  money,
} from "@/lib/merchandising";
import type { MappedProduct } from "@/lib/shopify";

/**
 * Full-set bundle teaser on centerpiece pages.
 * Formerly added all three pieces to the Shopify cart; now directs the
 * visitor to enquire via the contact page.
 */
export function ReserveFullSet({
  product,
  allProducts,
}: {
  product: MappedProduct;
  allProducts: MappedProduct[];
}) {
  if (!isCenterpiece(product)) return null;
  const { aisle, entry } = fullSetPartners(product, allProducts);
  if (!aisle || !entry) return null;

  const set = [product, aisle, entry];
  const { full, discounted, saving } = bundleTotals(set);
  const currency = product.currencyCode || "USD";

  return (
    <section className="max-w-[1440px] mx-auto px-6 pb-4">
      <div className="rounded-3xl border border-border bg-ivory/70 px-6 py-7 sm:px-8">
        <div className="flex items-center gap-2 text-bordeaux">
          <Sparkles className="w-4 h-4" strokeWidth={1.5} />
          <h2 className="serif text-2xl text-foreground">Complete the Full Set</h2>
        </div>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Centerpieces alone rarely tell the whole story. Pair yours with a matching aisle
          arrangement and entryway piece from the same collection. Enquire for bundle pricing.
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
          <Link
            to="/contact"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-bordeaux to-primary text-primary-foreground px-7 py-3.5 text-xs uppercase tracking-widest shadow-sm hover:shadow-lg hover:brightness-110 active:scale-[0.98] transition-all"
          >
            <Mail className="w-4 h-4" strokeWidth={1.5} /> Enquire about the Full Set
          </Link>
        </div>
      </div>
    </section>
  );
}
