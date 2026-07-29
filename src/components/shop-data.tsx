import { Link } from "@tanstack/react-router";
import { Heart, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart";
import { useFavorites } from "@/components/favorites";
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

export type Product = { name: string; price: string; tag: string; img: string; cat: string; sub: string; slug: string; blurb?: string; details?: string[]; gallery?: string[] };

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
  { title: "Cake & Extras", sub: "For the little finishing touches", items: [
    { label: "Cake Florals", slug: "cake-florals" },
    { label: "Toss Petals", slug: "toss-petals" },
    { label: "Bud Vases", slug: "bud-vases" },
    { label: "Ribbons & Greenery", slug: "ribbons-greenery" },
  ]},
];

export const subcatMeta: Record<string, { label: string; group: string; blurb: string }> =
  Object.fromEntries(
    categoryGroups.flatMap((g) =>
      g.items.map((i) => [i.slug, { label: i.label, group: g.title, blurb: g.sub }])
    )
  );

const rawProducts: Omit<Product, "slug">[] = [
  // Bridal Bouquets
  { name: "Stella Bordeaux Bridal Bouquet", price: "$82 – $260", tag: "Available 9/1", img: prodBridal, cat: "Bridal", sub: "bridal-bouquets", blurb: "A moody, romantic bouquet of deep bordeaux garden roses, black calla, and burgundy dahlias.", details: ["Available in Petite, Standard, Cascade", "Colorway: Bordeaux + Aubergine", "Trailing velvet ribbon", "Made-to-order — reserve early"] },
  { name: "Juliet Garden Bridal Bouquet", price: "$88 – $240", tag: "Bestseller", img: prodBridal, cat: "Bridal", sub: "bridal-bouquets", blurb: "Overflowing garden roses, sweet peas, and hellebore in a romantic, gathered style.", details: ["Petite / Standard / Grand", "Blush + Cream + Sage", "Silk chiffon ribbon", "Delivered fresh, 48h ahead"] },
  { name: "Ines Ivory Classic", price: "$92 – $255", tag: "Timeless", img: hero, cat: "Bridal", sub: "bridal-bouquets", blurb: "A perfectly round, ivory-on-ivory bouquet built on cream O'Hara and white ranunculus.", details: ["Round, hand-tied silhouette", "Ivory monochrome", "Satin ribbon wrap", "Best paired with our ivory boutonniere"] },

  // Petite Bouquets
  { name: "Ivory Anthurium Petite Bouquet", price: "$26", tag: "Bridesmaid Favorite", img: prodBridesmaid, cat: "Bridal", sub: "petite-bouquets", blurb: "A modern petite posy of ivory anthurium, cream ranunculus, and softly-blushed roses.", details: ["8\" diameter", "Colorway: Ivory + Cream", "Stem wrap in matte satin", "Order one per bridesmaid"] },
  { name: "Petite Blush Nosegay", price: "$28", tag: "New", img: prodBridesmaid, cat: "Bridal", sub: "petite-bouquets", blurb: "A delicate 7-inch nosegay of blush garden roses and astilbe.", details: ["7\" nosegay", "Blush + Cream", "Silk ribbon tie", "Great for micro weddings"] },
  { name: "Petite Terracotta Posy", price: "$30", tag: "Warm Tones", img: prodBout, cat: "Bridal", sub: "petite-bouquets", blurb: "A small, warm-toned posy of terracotta roses, marigold, and dried grasses.", details: ["8\" posy", "Terracotta + Amber", "Suede ribbon", "Pairs with our Sunbaked Collection"] },

  // Cascade Bouquets
  { name: "Wren Cascade Bridal Bouquet", price: "$78 – $260", tag: "New Season", img: hero, cat: "Bridal", sub: "cascade-bouquets", blurb: "A trailing, garden-gathered cascade of ivory roses, blush ranunculus, and soft trailing greenery.", details: ["Petite / Standard / Cascade", "Ivory + Blush", "Silk ribbon wrap", "Ships 2 days before your event"] },
  { name: "Halcyon Blush Cascade", price: "$220", tag: "Bridal", img: prodBridal, cat: "Bridal", sub: "cascade-bouquets", blurb: "A dreamy, airy cascade in the softest blush tones.", details: ["Cascade size only", "Blush + Cream", "Trailing silk ribbon", "Featured in the Halcyon Collection"] },
  { name: "Noir Trailing Cascade", price: "$245", tag: "Moody", img: prodBridal, cat: "Bridal", sub: "cascade-bouquets", blurb: "A trailing cascade of deep plum, bordeaux, and inky calla.", details: ["Cascade size", "Bordeaux + Plum", "Velvet ribbon trail", "From the Noir Collection"] },

  // Hand-tied Bouquets
  { name: "Field Hand-tied Bouquet", price: "$64", tag: "Loose Style", img: prodBridesmaid, cat: "Bridal", sub: "hand-tied-bouquets", blurb: "A gathered, wildflower-style bouquet with a loose, garden-picked feel.", details: ["10\" hand-tied", "Blush + Butter + Sage", "Raffia wrap option", "Feels effortless in every photo"] },
  { name: "Sage Hand-tied Bouquet", price: "$68", tag: "Greenery", img: prodBridesmaid, cat: "Bridal", sub: "hand-tied-bouquets", blurb: "A textural hand-tied bouquet built on eucalyptus, olive, and cream roses.", details: ["10\" hand-tied", "Sage + Ivory", "Silk ribbon", "Perfect for outdoor ceremonies"] },

  // Bridesmaid Bouquets
  { name: "Petite Ivory Bridesmaid", price: "$26", tag: "Wedding Party", img: prodBridesmaid, cat: "Wedding Party", sub: "bridesmaid-bouquets", blurb: "A matched bridesmaid posy in ivory and cream, sized to complement the bridal bouquet.", details: ["8\" posy", "Ivory + Cream", "Order one per bridesmaid", "Matches Ines Ivory Classic"] },
  { name: "Blush Bridesmaid Posy", price: "$28", tag: "Wedding Party", img: prodBridesmaid, cat: "Wedding Party", sub: "bridesmaid-bouquets", blurb: "A soft blush posy of garden roses, spray roses, and light greenery.", details: ["8\" posy", "Blush + Cream", "Satin wrap", "Bulk pricing at 4+"] },
  { name: "Bordeaux Bridesmaid Posy", price: "$28", tag: "Wedding Party", img: prodBridal, cat: "Wedding Party", sub: "bridesmaid-bouquets", blurb: "A deep bordeaux posy that pairs with the Stella Bordeaux bridal.", details: ["8\" posy", "Bordeaux + Aubergine", "Velvet ribbon", "Bulk pricing at 4+"] },

  // Flower Girl Posies
  { name: "Little Flower Girl Posy", price: "$18", tag: "Mini", img: prodAisle, cat: "Wedding Party", sub: "flower-girl-posies", blurb: "A tiny hand-tied posy sized just right for small hands.", details: ["5\" posy", "Ivory + Blush", "Ribbon tie", "Ships with matching hair pin option"] },
  { name: "Petal Wand", price: "$14", tag: "Playful", img: prodAisle, cat: "Wedding Party", sub: "flower-girl-posies", blurb: "A wand of ribbons and florals — a fun alternative to a basket.", details: ["10\" wand", "Blush + Ivory ribbons", "One per flower girl", "Great for photos"] },

  // Boutonnieres
  { name: "Ashby Ivory Boutonniere", price: "$14", tag: "Lapel", img: prodBout, cat: "Wedding Party", sub: "boutonnieres", blurb: "A classic lapel piece with a single ivory spray rose and soft greenery.", details: ["Magnetic pin backing", "Ivory + Sage", "One per groomsman", "Ships in protective sleeve"] },
  { name: "Bordeaux Boutonniere", price: "$14", tag: "Moody", img: prodBout, cat: "Wedding Party", sub: "boutonnieres", blurb: "A deep bordeaux spray rose lapel piece with dark foliage.", details: ["Magnetic pin backing", "Bordeaux + Plum", "Ships in sleeve", "Pairs with Stella Bordeaux"] },
  { name: "Wildflower Boutonniere", price: "$16", tag: "Textured", img: prodBout, cat: "Wedding Party", sub: "boutonnieres", blurb: "A textural boutonniere with astilbe, wax flower, and dried grasses.", details: ["Magnetic pin backing", "Butter + Sage", "Rustic style", "Great for outdoor weddings"] },

  // Corsages & Wristlets
  { name: "Ember Corsage", price: "$16", tag: "Wristlet", img: prodBout, cat: "Wedding Party", sub: "corsages-wristlets", blurb: "A warm-toned wristlet corsage on a stretch pearl band.", details: ["Pearl stretch band", "Terracotta + Cream", "Fits most wrists", "One per honored guest"] },
  { name: "Ivory Pin Corsage", price: "$16", tag: "Classic", img: prodBout, cat: "Wedding Party", sub: "corsages-wristlets", blurb: "A pin-style corsage in soft ivory for mothers and grandmothers.", details: ["Pin backing", "Ivory + Sage", "Ships in sleeve", "Order one per honored guest"] },

  // Arch Florals
  { name: "Linden Arch Florals", price: "$340", tag: "Ceremony", img: prodCeremony, cat: "Ceremony", sub: "arch-florals", blurb: "A statement asymmetric arch piece to frame your ceremony vows.", details: ["Two-corner install", "Approx. 4 ft x 3 ft", "Ivory, blush, and greenery", "Zip-ties + install guide included"] },
  { name: "Full Arbor Garland", price: "$420", tag: "Statement", img: prodCeremony, cat: "Ceremony", sub: "arch-florals", blurb: "A full-length garland to wrap a wooden or metal arch.", details: ["8 ft garland", "Ivory + Blush + Sage", "Install ties included", "Best with 2 people to install"] },
  { name: "Corner Arch Cluster", price: "$180", tag: "Compact", img: prodCeremony, cat: "Ceremony", sub: "arch-florals", blurb: "A single corner cluster for a lighter, budget-friendly ceremony moment.", details: ["Single corner piece", "Approx. 2 ft x 2 ft", "Ivory + Sage", "Simple zip-tie install"] },

  // Aisle Markers
  { name: "Aisle Chair Posy", price: "$18", tag: "Ceremony", img: prodAisle, cat: "Ceremony", sub: "aisle-markers", blurb: "Petite aisle markers to tie onto ceremony chairs or pews.", details: ["Order one per row", "6\" mini posy", "Silk ribbon ties included", "Matches all core colorways"] },
  { name: "Hanging Ribbon Marker", price: "$12", tag: "Simple", img: prodAisle, cat: "Ceremony", sub: "aisle-markers", blurb: "Soft trailing silk ribbons in your palette to mark the aisle chairs.", details: ["Set of 2 ribbons", "Custom color", "Great for outdoor aisles", "Reusable after the day"] },

  // Altar Arrangements
  { name: "Altar Urn Pair", price: "$280", tag: "Altar", img: prodCeremony, cat: "Ceremony", sub: "altar-arrangements", blurb: "A pair of tall, statement urns to flank the altar or arch.", details: ["Set of 2 urns", "Approx. 3.5 ft tall", "Blush + Ivory + Greenery", "Includes ceramic urns"] },
  { name: "Meadow Altar Ground Piece", price: "$160", tag: "Ground", img: prodCeremony, cat: "Ceremony", sub: "altar-arrangements", blurb: "A wild, meadow-style ground arrangement for a bohemian altar.", details: ["Approx. 3 ft wide", "Butter + Sage + Terracotta", "Sits directly on floor", "Great for outdoor ceremonies"] },

  // Chuppah Pieces
  { name: "Chuppah Corner Cluster", price: "$220", tag: "Chuppah", img: prodCeremony, cat: "Ceremony", sub: "chuppah-pieces", blurb: "A single chuppah corner floral cluster with trailing greenery.", details: ["Single corner", "Ivory + Blush + Sage", "Zip-tie install", "Order 2 or 4 for symmetry"] },
  { name: "Chuppah Top Garland", price: "$260", tag: "Chuppah", img: prodCeremony, cat: "Ceremony", sub: "chuppah-pieces", blurb: "A running garland to drape across the top beam of a chuppah.", details: ["6 ft garland", "Ivory + Sage", "Install ties included", "Best paired with corner clusters"] },

  // Centerpieces
  { name: "Rowan Vaseless Centerpiece", price: "$58", tag: "Reception", img: prodCenter, cat: "Reception", sub: "centerpieces", blurb: "A low, vaseless centerpiece designed to sit directly on the table.", details: ["12\" wide, 6\" tall", "Blush, cream, and sage tones", "One per guest table", "Includes floral bar underneath"] },
  { name: "Tall Compote Centerpiece", price: "$92", tag: "Statement", img: prodCenter, cat: "Reception", sub: "centerpieces", blurb: "A tall compote arrangement with a soft, airy silhouette.", details: ["18\" tall", "Blush + Ivory", "Ceramic compote included", "One per round table"] },
  { name: "Runner Garland", price: "$78", tag: "Long Tables", img: prodSwag, cat: "Reception", sub: "centerpieces", blurb: "A long floral runner-garland for family-style tables.", details: ["6 ft length", "Ivory + Blush + Sage", "Sits directly on linen", "Combine multiple for long tables"] },

  // Sweetheart Swags
  { name: "Gemma Blended Floral Swag", price: "$72", tag: "Bestseller", img: prodSwag, cat: "Reception", sub: "sweetheart-swags", blurb: "A lush sweetheart swag combining garden roses, ranunculus, and cascading eucalyptus.", details: ["Approx. 4 ft length", "Blush + Ivory + Sage", "Ties to any tabletop or arch corner", "Pair two for a full head table"] },
  { name: "Petite Sweetheart Swag", price: "$54", tag: "Compact", img: prodSwag, cat: "Reception", sub: "sweetheart-swags", blurb: "A shorter version of our signature swag, perfect for a two-top sweetheart table.", details: ["Approx. 2.5 ft length", "Blush + Ivory", "Zip-tie install", "Ships in one box"] },

  // Bar Florals
  { name: "Bar Front Garland", price: "$140", tag: "Bar", img: prodSwag, cat: "Reception", sub: "bar-florals", blurb: "A statement garland to run across the front of your bar.", details: ["8 ft garland", "Blush + Ivory + Sage", "Ties easily to bar edge", "Great for photos"] },
  { name: "Bar Corner Cluster", price: "$68", tag: "Compact", img: prodSwag, cat: "Reception", sub: "bar-florals", blurb: "A pair of corner clusters for the bar top.", details: ["Set of 2 clusters", "Blush + Ivory", "Sits on bar top", "Adds an easy floral moment"] },

  // Welcome Signs
  { name: "Welcome Sign Floral Frame", price: "$110", tag: "Signage", img: prodSwag, cat: "Reception", sub: "welcome-signs", blurb: "A floral corner spray to accent your welcome sign or seating chart.", details: ["Single corner spray", "Ivory + Blush + Sage", "Ties or pins to sign", "Order 2 for symmetry"] },
  { name: "Welcome Sign Full Garland", price: "$180", tag: "Statement", img: prodSwag, cat: "Reception", sub: "welcome-signs", blurb: "A full floral garland to frame the top of a welcome sign.", details: ["4 ft garland", "Ivory + Blush + Sage", "Ties easily to easel", "Great first impression"] },

  // Cake Florals
  { name: "June Cascading Cake Florals", price: "$44", tag: "Cake", img: prodCake, cat: "Cake & Extras", sub: "cake-florals", blurb: "Cascading florals designed to drape gracefully down a tiered wedding cake.", details: ["Food-safe placement guide", "Blush + Ivory", "Fits 3-tier cakes", "Pair with matching sweetheart swag"] },
  { name: "Cake Top Cluster", price: "$28", tag: "Simple", img: prodCake, cat: "Cake & Extras", sub: "cake-florals", blurb: "A small floral topper for a single or two-tier cake.", details: ["Sits on top tier", "Food-safe wrap", "Ivory + Blush", "Ships with placement guide"] },

  // Toss Petals
  { name: "Rose Petal Toss Bag", price: "$22", tag: "Send-off", img: prodAisle, cat: "Cake & Extras", sub: "toss-petals", blurb: "A generous bag of fresh rose petals for a romantic send-off.", details: ["Serves ~20 guests", "Blush + Ivory + Cream", "Compostable", "Order one per 20 guests"] },
  { name: "Dried Lavender Toss", price: "$24", tag: "Aromatic", img: prodAisle, cat: "Cake & Extras", sub: "toss-petals", blurb: "Fragrant dried lavender in individual cones for guests.", details: ["Set of 20 cones", "Lavender + Cream ribbon", "Long-lasting", "Beautiful in photos"] },

  // Bud Vases
  { name: "Marigold Bud Vase Trio", price: "$32", tag: "Set of 3", img: prodCenter, cat: "Cake & Extras", sub: "bud-vases", blurb: "A curated trio of amber glass bud vases with warm marigold and terracotta stems.", details: ["Set of 3 vases + florals", "Terracotta + Amber", "Group down long tables", "Vases are yours to keep"] },
  { name: "Clear Glass Bud Vase Set", price: "$36", tag: "Set of 5", img: prodCenter, cat: "Cake & Extras", sub: "bud-vases", blurb: "A set of five clear glass bud vases with mixed single-stem florals.", details: ["Set of 5 vases + florals", "Blush + Ivory + Sage", "Cluster or spread down tables", "Vases are yours to keep"] },

  // Ribbons & Greenery
  { name: "Silk Ribbon Trailing Set", price: "$18", tag: "Ribbons", img: prodAisle, cat: "Cake & Extras", sub: "ribbons-greenery", blurb: "A set of hand-dyed silk ribbons for bouquets, signage, or invitations.", details: ["Set of 3 ribbons", "Custom color", "2 yd each", "Reusable"] },
  { name: "Loose Greenery Bundle", price: "$28", tag: "Greenery", img: prodSwag, cat: "Cake & Extras", sub: "ribbons-greenery", blurb: "A bundle of loose eucalyptus and olive for scattering across tables.", details: ["Covers 2 long tables", "Eucalyptus + Olive", "Ships in one box", "Great budget accent"] },
];

export const products: Product[] = rawProducts.map((p) => ({ ...p, slug: slugify(p.name) }));

export const filterTabs = ["All", "Bridal", "Wedding Party", "Ceremony", "Reception", "Cake & Extras"];

export function priceLow(p: string): number {
  const m = p.match(/\$(\d+(?:\.\d+)?)/);
  return m ? parseFloat(m[1]) : 0;
}

/** Purchase price — keeping a piece is priced at roughly 2.5x the rental. */
export function buyPriceValue(p: string): number {
  return Math.round(priceLow(p) * 2.5);
}

export function buyPriceLabel(p: string): string {
  return `$${buyPriceValue(p)}${/–|-/.test(p) ? "+" : ""}`;
}


export function galleryFor(p: Product): string[] {
  const pool = products.filter((x) => x.cat === p.cat && x.img !== p.img).map((x) => x.img);
  const extras = Array.from(new Set(pool)).slice(0, 3);
  return [p.img, ...extras, p.img];
}

export function ProductCard({ p }: { p: Product }) {
  const { isFav, toggle } = useFavorites();
  const { add } = useCart();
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
        <div className="relative aspect-[4/5] bg-muted overflow-hidden mb-4">
          <img src={p.img} alt={p.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
          <span className="absolute top-3 left-3 bg-background/90 backdrop-blur px-2.5 py-1 text-[10px] tracking-widest uppercase">{p.tag}</span>
        </div>
        <div className="flex items-start justify-between gap-4">
          <h3 className="serif text-lg leading-snug">{p.name}</h3>
          <span className="text-sm text-muted-foreground shrink-0">{p.price}</span>
        </div>
        <div className="mt-1 flex items-center justify-between gap-3">
          <span className="text-xs text-muted-foreground uppercase tracking-wider">{p.cat}</span>
          <span className="text-xs text-muted-foreground">Buy {buyPriceLabel(p.price)}</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); add({ slug: p.slug, name: p.name, price: p.price, img: p.img }, 1, "rent"); }}
            aria-label={`Rent ${p.name}`}
            className="inline-flex items-center justify-center gap-1.5 border border-primary px-3 py-2 text-[11px] uppercase tracking-widest hover:bg-primary hover:text-primary-foreground transition-colors"
          >
            <ShoppingBag className="w-3 h-3" /> Rent
          </button>
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); add({ slug: p.slug, name: p.name, price: buyPriceLabel(p.price), img: p.img }, 1, "buy"); }}
            aria-label={`Buy ${p.name} now`}
            className="inline-flex items-center justify-center px-3 py-2 text-[11px] uppercase tracking-widest bg-bordeaux text-primary-foreground hover:opacity-90 transition-opacity"
          >
            Buy Now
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
