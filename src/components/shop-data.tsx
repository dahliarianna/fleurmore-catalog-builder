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

export type Product = { name: string; price: string; tag: string; img: string; cat: string };

export const products: Product[] = [
  { name: "Wren Cascade Bridal Bouquet", price: "$78 – $260", tag: "New Season", img: hero, cat: "Bridal" },
  { name: "Ivory Anthurium Petite Bouquet", price: "$26", tag: "Bridesmaid Favorite", img: prodBridesmaid, cat: "Bridesmaid" },
  { name: "Stella Bordeaux Bridal Bouquet", price: "$82 – $260", tag: "Available 9/1", img: prodBridal, cat: "Bridal" },
  { name: "Gemma Blended Floral Swag", price: "$72", tag: "Bestseller", img: prodSwag, cat: "Reception" },
  { name: "Rowan Vaseless Centerpiece", price: "$58", tag: "Reception", img: prodCenter, cat: "Centerpieces" },
  { name: "Linden Arch Florals", price: "$340", tag: "Ceremony", img: prodCeremony, cat: "Ceremony" },
  { name: "Ashby Ivory Boutonniere", price: "$14", tag: "Lapel", img: prodBout, cat: "Boutonnieres" },
  { name: "June Cascading Cake Florals", price: "$44", tag: "Cake", img: prodCake, cat: "Cake" },
  { name: "Aisle Chair Posy", price: "$18", tag: "Ceremony", img: prodAisle, cat: "Aisle" },
  { name: "Halcyon Blush Cascade", price: "$220", tag: "Bridal", img: prodBridal, cat: "Bridal" },
  { name: "Marigold Bud Vase Trio", price: "$32", tag: "Set of 3", img: prodCenter, cat: "Centerpieces" },
  { name: "Ember Corsage", price: "$16", tag: "Wristlet", img: prodBout, cat: "Boutonnieres" },
];

export const filterTabs = ["All", "Bridal", "Bridesmaid", "Centerpieces", "Ceremony", "Boutonnieres", "Cake", "Reception", "Aisle"];

export function ProductCard({ p }: { p: Product }) {
  return (
    <a href="#" className="group">
      <div className="relative aspect-[4/5] bg-muted overflow-hidden mb-4">
        <img src={p.img} alt={p.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
        <span className="absolute top-3 left-3 bg-background/90 backdrop-blur px-2.5 py-1 text-[10px] tracking-widest uppercase">{p.tag}</span>
      </div>
      <div className="flex items-start justify-between gap-4">
        <h3 className="serif text-lg leading-snug">{p.name}</h3>
        <span className="text-sm text-muted-foreground shrink-0">{p.price}</span>
      </div>
      <span className="text-xs text-muted-foreground uppercase tracking-wider">{p.cat}</span>
    </a>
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
