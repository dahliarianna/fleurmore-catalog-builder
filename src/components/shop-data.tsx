import { SmartImage } from "@/components/smart-image";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Eye, Heart, ShoppingCart } from "lucide-react";
import { useFavorites } from "@/components/favorites";
import { ProductActionSheet } from "@/components/add-to-cart-flow";
import { QuickViewSheet } from "@/components/quick-view";
import { Highlight } from "@/components/search-highlight";

import type { MappedProduct } from "@/lib/shopify";
import { stockLabel } from "@/lib/lead-time";

import hero from "@/assets/collection-noir.jpg";
import prodBridal from "@/assets/prod-bridal.jpg";
import prodBridesmaid from "@/assets/prod-bridesmaid.jpg";
import prodCenter from "@/assets/prod-centerpiece.jpg";
import prodCeremony from "@/assets/prod-ceremony.jpg";
import prodBout from "@/assets/prod-boutonniere.jpg";
import prodCake from "@/assets/prod-cake.jpg";
import prodSwag from "@/assets/prod-swag.jpg";
import prodAisle from "@/assets/prod-aisle.jpg";
import colAtelier from "@/assets/productshot_fb1177.jpg";
import colAiry from "@/assets/collection-airy.jpg";
import colTerra from "@/assets/collection-terra.jpg";
import journal1 from "@/assets/productshot_001.png";
import journal2 from "@/assets/productshotalt_004.png";
import journal3 from "@/assets/productshot_002.png";



export const images = {
  hero, prodBridal, prodBridesmaid, prodCenter, prodCeremony,
  prodBout, prodCake, prodSwag, prodAisle, colAtelier, colAiry, colTerra,
  journal1, journal2, journal3
};

export type Product = MappedProduct;

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export type CategoryGroup = { title: string; sub: string; items: { label: string; slug: string }[] };

export const categoryGroups: CategoryGroup[] = [
  { title: "Centerpieces", sub: "Low, tall & statement table pieces", items: [
    { label: "Low Centerpieces", slug: "low-centerpieces" },
    { label: "Tall Centerpieces", slug: "tall-centerpieces" },
    { label: "Pedestal Arrangements", slug: "pedestal-arrangements" },
    // { label: "Bud Vase Clusters", slug: "bud-vase-clusters" },
  ]},
  { title: "Ceremony", sub: "Along the aisle & at the focal point", items: [
    { label: "Aisle Arrangements", slug: "aisle-arrangements" },
    { label: "Ceremony Arrangements", slug: "altar-arrangements" },
  ]},
  { title: "Head Table & Stage", sub: "Head table & focal point pieces", items: [
    { label: "Sweetheart Table", slug: "sweetheart-table" },
    { label: "Stage Arrangements", slug: "stage-arrangements" },
    { label: "Podium Pieces", slug: "podium-pieces" },
  ]},
  { title: "Bar & Accent", sub: "Bar tops, cake & accent pieces", items: [
    { label: "Bar Arrangements", slug: "bar-arrangements" },
    // { label: "Cake Florals", slug: "cake-florals" },
  ]},
  { title: "Entryway", sub: "Welcome tables & entry statements", items: [
    { label: "Welcome Table", slug: "welcome-table" },
    { label: "Entry Arrangements", slug: "entry-arrangements" },
    { label: "Floral Columns", slug: "floral-columns" },
  ]},
];

export const eventGroups: { title: string; sub: string; slug: string }[] = [
  { title: "Weddings", sub: "Ceremonies, receptions & parties", slug: "weddings" },
  { title: "Corporate", sub: "Galas, conferences & brand events", slug: "corporate" },
  { title: "Social & Parties", sub: "Birthdays, showers & celebrations", slug: "social-parties" },
];

export const subcatMeta: Record<string, { label: string; group: string; blurb: string }> =
  Object.fromEntries(
    categoryGroups.flatMap((g) =>
      g.items.map((i) => [i.slug, { label: i.label, group: g.title, blurb: g.sub }])
    )
  );

export const filterTabs = ["All", "Centerpieces", "Ceremony", "Head Table & Stage", "Bar & Accent", "Entryway"];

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

export function StockBadge({
  shipsInstantly,
  giftBouquet = false,
  className = "",
}: {
  shipsInstantly: boolean;
  giftBouquet?: boolean;
  className?: string;
}) {
  // Bouquets are stocked but ship in 12-15 business days, so they get the
  // neutral treatment rather than the "Available now" green-light styling.
  const instantLook = shipsInstantly && !giftBouquet;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] tracking-[0.14em] uppercase backdrop-blur ${
        instantLook
          ? "bg-bordeaux/90 text-primary-foreground"
          : "bg-ivory/90 text-foreground/70 ring-1 ring-border"
      } ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${instantLook ? "bg-primary-foreground" : "bg-bordeaux/60"}`} />
      {stockLabel({ shipsInstantly, giftBouquet })}
    </span>
  );
}


export function ProductCard({
  p,
  highlight,
  matchNote,
}: {
  p: MappedProduct;
  /** Search words to highlight in the product name. */
  highlight?: string[];
  /** Small "matched in …" line explaining why this product was returned. */
  matchNote?: string;
}) {
  const { isFav, toggle } = useFavorites();
  const [sheet, setSheet] = useState<null | "cart" | "quick">(null);
  const fav = isFav(p.slug);
  const stop = (e: React.MouseEvent) => { e.preventDefault(); e.stopPropagation(); };

  const actions = [
    { key: "cart", icon: ShoppingCart, label: `Add ${p.name} to cart`, run: () => setSheet("cart"), active: false },
    { key: "fav", icon: Heart, label: fav ? "Remove from favorites" : "Add to favorites", run: () => toggle(p.slug), active: fav },
    { key: "quick", icon: Eye, label: `Quick look at ${p.name}`, run: () => setSheet("quick"), active: false },
  ] as const;

  return (
    <div className="group relative flex h-full flex-col">
      <Link to="/flowers/$slug" params={{ slug: p.slug }} className="flex h-full flex-1 flex-col" preload="intent">
        <div className="relative aspect-[4/5] bg-ivory overflow-hidden mb-4 ring-1 ring-border transition-all duration-500 group-hover:ring-bordeaux/60 group-hover:shadow-[0_18px_40px_-24px_color-mix(in_oklab,var(--bordeaux)_45%,transparent)]">
          <SmartImage
            src={p.img}
            alt={p.name}
            width={640}
            wrapperClassName="w-full h-full"
            className="group-hover:scale-105 transition-transform duration-700"
          />
          <span className="pointer-events-none absolute top-0 left-0 w-4 h-4 border-t border-l border-bordeaux/50" />
          <span className="pointer-events-none absolute top-0 right-0 w-4 h-4 border-t border-r border-bordeaux/50" />
          <span className="pointer-events-none absolute bottom-0 left-0 w-4 h-4 border-b border-l border-bordeaux/50" />
          <span className="pointer-events-none absolute bottom-0 right-0 w-4 h-4 border-b border-r border-bordeaux/50" />

        </div>


        <div className="mt-1 flex-1">
          <h3 className="serif text-lg leading-snug line-clamp-2 min-h-[2.75rem]">
            <Highlight text={p.name} words={highlight} />
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">{formatPriceRange(p.price, p.buyPrice)}</p>
          <p className="mt-1 text-[10px] tracking-[0.16em] uppercase text-muted-foreground/80">
            {stockLabel({ shipsInstantly: p.shipsInstantly, giftBouquet: p.giftBouquet })}
          </p>
          {matchNote && (
            <p className="mt-1 text-[10px] tracking-[0.12em] uppercase text-bordeaux/70">{matchNote}</p>
          )}
        </div>
      </Link>

      {/* Corner actions live outside the Link so a tap can never navigate by accident.
          The wrapper mirrors the image box so they sit in the photo's bottom-right corner. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 aspect-[4/5] z-20 flex items-end justify-end p-2.5">
        <div
          className="pointer-events-auto flex flex-col items-center gap-1.5
            transition-all duration-300 ease-out
            md:opacity-0 md:translate-x-1.5 md:group-hover:opacity-100 md:group-hover:translate-x-0 md:focus-within:opacity-100 md:focus-within:translate-x-0"
        >
          {actions.map(({ key, icon: Icon, label, run, active }) => (
            <button
              key={key}
              type="button"
              onClick={(e) => { stop(e); run(); }}
              aria-label={label}
              aria-pressed={key === "fav" ? active : undefined}
              title={label}
              className={`grid h-8 w-8 shrink-0 touch-manipulation select-none place-items-center rounded-full shadow-sm ring-1 backdrop-blur
                transition-all duration-200 hover:scale-105 active:scale-90
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bordeaux
                ${active
                  ? "bg-bordeaux text-primary-foreground ring-bordeaux"
                  : "bg-background/95 text-foreground ring-border hover:bg-bordeaux hover:text-primary-foreground hover:ring-bordeaux"}`}
            >
              <Icon className={`h-[15px] w-[15px] ${active ? "fill-current" : ""}`} strokeWidth={1.5} />
            </button>
          ))}
        </div>
      </div>

      {sheet === "cart" && <ProductActionSheet p={p} onClose={() => setSheet(null)} />}
      {sheet === "quick" && (
        <QuickViewSheet
          p={p}
          priceLabel={formatPriceRange(p.price, p.buyPrice)}
          onAddToCart={() => setSheet("cart")}
          onClose={() => setSheet(null)}
        />
      )}


    </div>
  );
}


export function PageHeader({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <section className="bg-ivory border-b border-border">
      <div className="max-w-[1440px] mx-auto px-6 py-16 lg:py-24 text-center">
        <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">{eyebrow}</span>
        <h1 className="serif text-4xl lg:text-6xl mt-4">{title}</h1>
        {/* {sub && <p className="text-muted-foreground max-w-2xl mx-auto mt-5">{sub}</p>} */}
      </div>
    </section>
  );
}
