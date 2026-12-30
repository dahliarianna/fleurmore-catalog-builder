import { Link } from "@tanstack/react-router";
import { X, Mail } from "lucide-react";
import type { MappedProduct } from "@/lib/shopify";
import { formatPriceRange } from "@/components/shop-data";

/**
 * Enquiry sheet — replaces the former add-to-cart flow.
 * Directs visitors to the contact page to place an enquiry.
 */
export function ProductActionSheet({
  p,
  onClose,
}: {
  p: MappedProduct;
  onClose: () => void;
  initialMode?: "rent" | "buy";
}) {
  return (
    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center sm:p-4">
      <div className="absolute inset-0 bg-foreground/50 backdrop-blur-md" onClick={onClose} />
      <div className="relative w-full sm:max-w-[26rem] bg-card border border-border rounded-t-3xl sm:rounded-2xl shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 grid place-items-center rounded-full bg-background/80 backdrop-blur hover:bg-muted transition-colors"
          aria-label="Close"
        >
          <X className="w-4 h-4" strokeWidth={1.5} />
        </button>

        <div className="flex gap-4 px-5 pt-5 sm:px-7">
          <div className="w-20 shrink-0 overflow-hidden rounded-xl bg-ivory ring-1 ring-border">
            <img src={p.img} alt={p.name} className="w-full h-full object-cover aspect-[4/5]" />
          </div>
          <div className="min-w-0 pr-8">
            <h3 className="serif text-xl leading-snug">{p.name}</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {formatPriceRange(p.price, p.buyPrice)}
            </p>
            <p className="mt-1 text-[11px] tracking-[0.14em] uppercase text-bordeaux">
              {p.shipsInstantly ? "Ready to ship" : "Made to order"}
            </p>
          </div>
        </div>

        <div className="px-5 pt-5 pb-6 sm:px-7 space-y-4">
          <p className="text-sm leading-relaxed text-muted-foreground">
            To reserve this piece or ask about availability, pricing, and event dates, reach our
            design team directly.
          </p>
          <Link
            to="/contact"
            onClick={onClose}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-bordeaux to-primary text-primary-foreground px-6 py-3.5 text-xs uppercase tracking-widest shadow-sm hover:shadow-lg hover:brightness-110 active:scale-[0.98] transition-all duration-300"
          >
            <Mail className="w-4 h-4" strokeWidth={1.5} /> Enquire about this piece
          </Link>
          <Link
            to="/flowers/$slug"
            params={{ slug: p.slug }}
            onClick={onClose}
            className="block text-center text-[11px] tracking-[0.16em] uppercase text-muted-foreground hover:text-bordeaux transition-colors"
          >
            View full details
          </Link>
        </div>
      </div>
    </div>
  );
}
