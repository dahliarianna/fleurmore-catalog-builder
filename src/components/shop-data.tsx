import { Link } from "@tanstack/react-router";
import { Heart, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { useFavorites } from "@/components/favorites";
import type { MappedProduct } from "@/lib/shopify";
import hero from "@/assets/hero-bride.jpg";
import prodBridal from "@/assets/prod-bridal.jpg";
import prodBridesmaid from "@/assets/prod-bridesmaid.jpg";
import prodCenter from "@/assets/prod-centerpiece.jpg";
import prodCeremony from "@/assets/prod-ceremony.jpg";
import prodBout from "@/assets/prod-boutonniere.jpg";
import prodCake from "@/assets/prod-cake.jpg";
import prodSwag from "@/assets/prod-swag.jpg";
import prodAisle from "@/assets/prod-aisle.jpg";
import colNoir from "@/assets/collection-noir.jpg";
import colAiry from "@/assets/collection-airy.jpg";
import colTerra from "@/assets/collection-terra.jpg";

export const images = {
  hero, prodBridal, prodBridesmaid, prodCenter, prodCeremony,
  prodBout, prodCake, prodSwag, prodAisle, colNoir, colAiry, colTerra,
};

export type Product = MappedProduct;

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export type CategoryGroup = { title: string; sub: string; items: { label: string; slug: string }[] };

export const categoryGroups: CategoryGroup[] = [
  { title: "Bridal", sub: "For the walk down the aisle", items: [
    { label: "Bridal Bouquets", slug: "bridal-bouquets" },
    { label: "Petite Bouquets", slug: "petite-bouquets" },
    { label: "Cascade Bouquets", slug: "cascade-bouquets" },
    { label: "Hand-tied Bouquets", slug: "hand-tied-bouquets" },
  ]},
  { title: "Wedding Party", sub: "For everyone standing with you", items: [
    { label: "Bridesmaid Bouquets", slug: "bridesmaid-bouquets" },
    { label: "Flower Girl Posies", slug: "flower-girl-posies" },
    { label: "Boutonnieres", slug: "boutonnieres" },
    { label: "Corsages & Wristlets", slug: "corsages-wristlets" },
  ]},
  { title: "Ceremony", sub: "For the aisle and altar", items: [
    { label: "Arch Florals", slug: "arch-florals" },
    { label: "Aisle Markers", slug: "aisle-markers" },
    { label: "Altar Arrangements", slug: "altar-arrangements" },
    { label: "Chuppah Pieces", slug: "chuppah-pieces" },
  ]},
  { title: "Reception", sub: "For every table and detail", items: [
    { label: "Centerpieces", slug: "centerpieces" },
    { label: "Sweetheart Swags", slug: "sweetheart-swags" },
    { label: "Bar Florals", slug: "bar-florals" },
    { label: "Welcome Signs", slug: "welcome-signs" },
  ]},
];

export const subcatMeta: Record<string, { label: string; group: string; blurb: string }> =
  Object.fromEntries(
    categoryGroups.flatMap((g) =>
      g.items.map((i) => [i.slug, { label: i.label, group: g.title, blurb: g.sub }])
    )
  );

export const filterTabs = ["All", "Bridal", "Wedding Party", "Ceremony", "Reception", "Cake & Extras"];

export function priceLow(p: string): number {
  const m = p.match(/\$(\d+(?:\.\d+)?)/);
  return m ? parseFloat(m[1]) : 0;
}

const money = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;

/** Renders "$62 – $155" from the rental and purchase prices, low value first. */
export function formatPriceRange(rentPrice?: string, buyPrice?: string): string {
  const values = [rentPrice, buyPrice]
    .filter((v): v is string => !!v && /\$\d/.test(v))
    .map(priceLow)
    .filter((n) => n > 0);
  if (values.length === 0) return rentPrice || buyPrice || "";
  const low = Math.min(...values);
  const high = Math.max(...values);
  return low === high ? money(low) : `${money(low)} – ${money(high)}`;
}

export function StockBadge({ shipsInstantly, className = "" }: { shipsInstantly: boolean; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] tracking-[0.14em] uppercase backdrop-blur ${
        shipsInstantly
          ? "bg-bordeaux/90 text-primary-foreground"
          : "bg-ivory/90 text-foreground/70 ring-1 ring-border"
      } ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${shipsInstantly ? "bg-primary-foreground" : "bg-bordeaux/60"}`} />
      {shipsInstantly ? "Ships instantly" : "Made to order"}
    </span>
  );
}

export function ProductCard({ p }: { p: MappedProduct }) {
  const { isFav, toggle } = useFavorites();
  const addItem = useCartStore((s) => s.addItem);
  const fav = isFav(p.slug);
  return (
    <div className="group relative flex h-full flex-col">
      <button
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(p.slug); }}
        aria-label={fav ? "Remove from favorites" : "Add to favorites"}
        className="absolute top-3 right-3 z-10 w-9 h-9 grid place-items-center bg-background/90 backdrop-blur rounded-full hover:bg-background transition-colors"
      >
        <Heart className={`w-4 h-4 ${fav ? "fill-bordeaux text-bordeaux" : "text-foreground"}`} />
      </button>
      <Link to="/flowers/$slug" params={{ slug: p.slug }} className="block flex-1" preload="intent">
        <div className="relative aspect-[4/5] bg-ivory overflow-hidden mb-4 ring-1 ring-border transition-all duration-500 group-hover:ring-bordeaux/60 group-hover:shadow-[0_18px_40px_-24px_color-mix(in_oklab,var(--bordeaux)_45%,transparent)]">
          <div className="relative w-full h-full overflow-hidden bg-muted">
            <img src={p.img} alt={p.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
          </div>
          <span className="pointer-events-none absolute top-0 left-0 w-4 h-4 border-t border-l border-bordeaux/50" />
          <span className="pointer-events-none absolute top-0 right-0 w-4 h-4 border-t border-r border-bordeaux/50" />
          <span className="pointer-events-none absolute bottom-0 left-0 w-4 h-4 border-b border-l border-bordeaux/50" />
          <span className="pointer-events-none absolute bottom-0 right-0 w-4 h-4 border-b border-r border-bordeaux/50" />
          <span className="absolute top-4 left-4 bg-background/90 backdrop-blur px-2.5 py-1 text-[10px] tracking-widest uppercase">{p.tag}</span>
          <StockBadge shipsInstantly={p.shipsInstantly} className="absolute bottom-3 left-3" />
        </div>
        <div className="flex items-start justify-between gap-4">
          <h3 className="serif text-lg leading-snug">{p.name}</h3>
          <span className="text-sm text-muted-foreground shrink-0">{p.price}</span>
        </div>
        <div className="mt-1 flex items-center justify-between gap-3">
          <span className="text-xs text-muted-foreground uppercase tracking-wider">{p.cat}</span>
          <span className="text-xs text-muted-foreground">Buy {p.buyPrice}</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault(); e.stopPropagation();
              addItem({ variantId: p.rentVariantId, productId: p.id, slug: p.slug, name: p.name, price: p.price, img: p.img, qty: 1, mode: "rent", selectedOptions: [] });
            }}
            aria-label={`Rent ${p.name}`}
            className="group/btn inline-flex items-center justify-center gap-1.5 rounded-full border border-primary/60 bg-background px-3 py-2 text-[11px] uppercase tracking-widest shadow-sm hover:bg-primary hover:text-primary-foreground hover:shadow-md active:scale-[0.97] transition-all duration-300"
          >
            <ShoppingBag className="w-3 h-3 transition-transform group-hover/btn:-translate-y-0.5" /> {p.shipsInstantly ? "Rent" : "Rent"}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault(); e.stopPropagation();
              addItem({ variantId: p.buyVariantId, productId: p.id, slug: p.slug, name: p.name, price: p.buyPrice, img: p.img, qty: 1, mode: "buy", selectedOptions: [] });
            }}
            aria-label={`Buy ${p.name} now`}
            className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-bordeaux to-primary text-primary-foreground px-3 py-2 text-[11px] uppercase tracking-widest shadow-sm hover:shadow-lg hover:brightness-110 active:scale-[0.97] transition-all duration-300"
          >
            {p.shipsInstantly ? "Buy Now" : "Reserve"}
          </button>
        </div>
      </Link>
    </div>
  );
}

export function PageHeader({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <section className="bg-ivory border-b border-border">
      <div className="max-w-[1440px] mx-auto px-6 py-16 lg:py-24 text-center">
        <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">{eyebrow}</span>
        <h1 className="serif text-4xl lg:text-6xl mt-4">{title}</h1>
        {sub && <p className="text-muted-foreground max-w-2xl mx-auto mt-5">{sub}</p>}
      </div>
    </section>
  );
}
