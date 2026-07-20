import { Link } from "@tanstack/react-router";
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

export type Product = { name: string; price: string; tag: string; img: string; cat: string; slug: string; blurb?: string; details?: string[] };

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const rawProducts: Omit<Product, "slug">[] = [
  { name: "Wren Cascade Bridal Bouquet", price: "$78 – $260", tag: "New Season", img: hero, cat: "Bridal", blurb: "A trailing, garden-gathered cascade of ivory roses, blush ranunculus, and soft trailing greenery — designed for a dramatic walk down the aisle.", details: ["Available in Petite, Standard, and Cascade sizes", "Colorway: Ivory + Blush", "Rental includes silk ribbon wrap", "Ships 2 days before your event"] },
  { name: "Ivory Anthurium Petite Bouquet", price: "$26", tag: "Bridesmaid Favorite", img: prodBridesmaid, cat: "Bridesmaid", blurb: "A modern petite posy of ivory anthurium, cream ranunculus, and softly-blushed roses — sized perfectly for the wedding party.", details: ["8\" diameter", "Colorway: Ivory + Cream", "Stem wrap in matte satin", "Order one per bridesmaid"] },
  { name: "Stella Bordeaux Bridal Bouquet", price: "$82 – $260", tag: "Available 9/1", img: prodBridal, cat: "Bridal", blurb: "A moody, romantic bouquet of deep bordeaux garden roses, black calla, and burgundy dahlias.", details: ["Available in Petite, Standard, Cascade", "Colorway: Bordeaux + Aubergine", "Trailing velvet ribbon", "Made-to-order — reserve early"] },
  { name: "Gemma Blended Floral Swag", price: "$72", tag: "Bestseller", img: prodSwag, cat: "Reception", blurb: "A lush sweetheart swag combining garden roses, ranunculus, and cascading eucalyptus.", details: ["Approx. 4 ft length", "Blush + Ivory + Sage", "Ties to any tabletop or arch corner", "Pair two for a full head table"] },
  { name: "Rowan Vaseless Centerpiece", price: "$58", tag: "Reception", img: prodCenter, cat: "Centerpieces", blurb: "A low, vaseless centerpiece designed to sit directly on the table — perfect for family-style dinners.", details: ["12\" wide, 6\" tall", "Blush, cream, and sage tones", "One per guest table", "Includes floral bar underneath"] },
  { name: "Linden Arch Florals", price: "$340", tag: "Ceremony", img: prodCeremony, cat: "Ceremony", blurb: "A statement asymmetric arch piece to frame your ceremony vows.", details: ["Two-corner install", "Approx. 4 ft x 3 ft", "Ivory, blush, and greenery", "Zip-ties + install guide included"] },
  { name: "Ashby Ivory Boutonniere", price: "$14", tag: "Lapel", img: prodBout, cat: "Boutonnieres", blurb: "A classic lapel piece with a single ivory spray rose and soft greenery.", details: ["Includes magnetic pin backing", "Ivory + Sage", "One per groomsman", "Ships in protective sleeve"] },
  { name: "June Cascading Cake Florals", price: "$44", tag: "Cake", img: prodCake, cat: "Cake", blurb: "Cascading florals designed to drape gracefully down a tiered wedding cake.", details: ["Food-safe placement guide included", "Blush + Ivory", "Fits 3-tier cakes", "Pair with matching sweetheart swag"] },
  { name: "Aisle Chair Posy", price: "$18", tag: "Ceremony", img: prodAisle, cat: "Aisle", blurb: "Petite aisle markers to tie onto ceremony chairs or pews.", details: ["Set of one — order per row", "6\" mini posy", "Silk ribbon ties included", "Matches all core colorways"] },
  { name: "Halcyon Blush Cascade", price: "$220", tag: "Bridal", img: prodBridal, cat: "Bridal", blurb: "A dreamy, airy cascade in the softest blush tones.", details: ["Cascade size only", "Blush + Cream", "Trailing silk ribbon", "Featured in the Halcyon Collection"] },
  { name: "Marigold Bud Vase Trio", price: "$32", tag: "Set of 3", img: prodCenter, cat: "Centerpieces", blurb: "A curated trio of amber glass bud vases with warm marigold and terracotta stems.", details: ["Set of 3 vases + florals", "Terracotta + Amber", "Group down long tables", "Vases are yours to keep"] },
  { name: "Ember Corsage", price: "$16", tag: "Wristlet", img: prodBout, cat: "Boutonnieres", blurb: "A warm-toned wristlet corsage on a stretch pearl band.", details: ["Pearl stretch band", "Terracotta + Cream", "Fits most wrists", "One per honored guest"] },
];

export const products: Product[] = rawProducts.map((p) => ({ ...p, slug: slugify(p.name) }));

export const filterTabs = ["All", "Bridal", "Bridesmaid", "Centerpieces", "Ceremony", "Boutonnieres", "Cake", "Reception", "Aisle"];

export function ProductCard({ p }: { p: Product }) {
  return (
    <Link to="/flowers/$slug" params={{ slug: p.slug }} className="group block">
      <div className="relative aspect-[4/5] bg-muted overflow-hidden mb-4">
        <img src={p.img} alt={p.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
        <span className="absolute top-3 left-3 bg-background/90 backdrop-blur px-2.5 py-1 text-[10px] tracking-widest uppercase">{p.tag}</span>
      </div>
      <div className="flex items-start justify-between gap-4">
        <h3 className="serif text-lg leading-snug">{p.name}</h3>
        <span className="text-sm text-muted-foreground shrink-0">{p.price}</span>
      </div>
      <span className="text-xs text-muted-foreground uppercase tracking-wider">{p.cat}</span>
    </Link>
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
