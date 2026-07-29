import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PageHeader, images } from "@/components/shop-data";

export const Route = createFileRoute("/shop-by-color")({
  head: () => ({
    meta: [
      { title: "Shop Wedding Flowers by Color | Fleurmore" },
      { name: "description", content: "Find your wedding palette. Shop Fleurmore rental florals by color — blush, bordeaux, terracotta, white and more." },
      { property: "og:title", content: "Shop by Color | Fleurmore" },
      { property: "og:description", content: "Rent wedding florals in the exact palette you've been pinning." },
    ],
  }),
  component: ShopByColor,
});

const palettes = [
  { name: "Blush & Ivory", desc: "The signature Fleurmore palette — soft, timeless, forever photogenic.", swatches: ["#f4e6df","#f2c6c6","#e8dcc6","#c9a89a"], img: images.colAiry, count: 62 },
  { name: "Bordeaux & Wine", desc: "Deep, moody, romantic — engineered for candlelight and late-fall ceremonies.", swatches: ["#3a0f16","#7a1f2b","#5c2018","#c9a84c"], img: images.colNoir, count: 48 },
  { name: "Terracotta & Sage", desc: "Warm rust and dusty green — a desert-wedding classic.", swatches: ["#b45a3c","#e0a06b","#8fa47a","#f0e2cc"], img: images.colTerra, count: 41 },
  { name: "White & Green", desc: "Minimal, sculptural, absolutely timeless.", swatches: ["#ffffff","#ecefe6","#c9d4b5","#4a6741"], img: images.prodCeremony, count: 55 },
  { name: "Sunset Pastels", desc: "Peach, coral and buttercream — golden hour, bottled.", swatches: ["#f7c59f","#f4a261","#f8d7a1","#e76f51"], img: images.prodBridal, count: 37 },
  { name: "Midnight & Plum", desc: "Ink blues, deep plums, and sculptural black stems.", swatches: ["#1a1a2e","#3a2352","#5b2a6b","#c0a3d1"], img: images.colNoir, count: 29 },
];

function ShopByColor() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
      <PageHeader
        eyebrow="Shop by Color"
        title="Your palette is the plan."
        sub="Fleurmore ships every stem to a designer-approved palette. Start with the color story you love — we'll build the rest of the wedding around it."
      />
      <section className="max-w-[1440px] mx-auto px-6 py-16 grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {palettes.map((p) => (
          <Link to="/flowers" key={p.name} className="group block">
            <div className="relative aspect-[4/5] bg-muted overflow-hidden mb-4">
              <img src={p.img} alt={p.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute bottom-3 left-3 flex gap-1">
                {p.swatches.map((s) => <span key={s} className="w-8 h-8 border border-background/60" style={{backgroundColor: s}} />)}
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <h3 className="serif text-2xl group-hover:text-bordeaux transition-colors">{p.name}</h3>
              <span className="text-xs uppercase tracking-widest text-muted-foreground">{p.count} pieces</span>
            </div>
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{p.desc}</p>
          </Link>
        ))}
      </section>

      <section className="bg-primary text-primary-foreground">
        <div className="max-w-[1440px] mx-auto px-6 py-16 text-center">
          <h2 className="serif text-3xl lg:text-4xl mb-4">Can't find your exact palette?</h2>
          <p className="text-primary-foreground/70 max-w-xl mx-auto mb-6">Send us your mood board and we'll build a custom set from any Fleurmore stem in the catalog.</p>
          <Link to="/contact" className="inline-block bg-blush text-primary px-8 py-3 text-sm uppercase tracking-widest hover:bg-background transition-colors">Request a custom palette</Link>
        </div>
      </section>
      </main>
      <SiteFooter />
    </div>
  );
}
