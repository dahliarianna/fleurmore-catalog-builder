import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PageHeader, images } from "@/components/shop-data";

export const Route = createFileRoute("/collections")({
  head: () => ({
    meta: [
      { title: "Wedding Floral Collections | Fleurmore" },
      { name: "description", content: "Explore Fleurmore's seasonal wedding lookbooks — moody bordeaux, airy pastels, terracotta and more. Every piece designed to ship together." },
      { property: "og:title", content: "Wedding Floral Collections | Fleurmore" },
      { property: "og:description", content: "Seasonal lookbooks, designed together, shipped together." },
    ],
  }),
  component: Collections,
});

const cols = [
  { name: "Noir", tagline: "Bordeaux, ink and ember", desc: "Deep burgundy calla lilies, dahlia, black ranunculus and trailing amaranthus. Made for candlelit fall ceremonies.", img: images.colNoir, palette: ["#3a0f16", "#7a1f2b", "#c9a84c", "#0d0d0d"] },
  { name: "Halcyon", tagline: "Airy pastels, cathedral light", desc: "Ivory garden roses, blush peonies, sweet peas and eucalyptus. A modern take on the classic spring wedding.", img: images.colAiry, palette: ["#f4e6df", "#f2c6c6", "#c9d4b5", "#e8dcc6"] },
  { name: "Sunbaked", tagline: "Terracotta, clay and sage", desc: "Rust roses, dried grasses, olive branches and pampas. Built for desert weddings and long farm-table receptions.", img: images.colTerra, palette: ["#b45a3c", "#e0a06b", "#8fa47a", "#f0e2cc"] },
];

const editorial = [
  { season: "Spring / Summer 2026", pieces: "84 pieces", palette: "Blush, ivory, garden green" },
  { season: "Fall / Winter 2026", pieces: "92 pieces", palette: "Bordeaux, burnt orange, cocoa" },
  { season: "Everlast Editorial", pieces: "48 pieces", palette: "Signature Fleurmore neutrals" },
  { season: "Build Your Own", pieces: "Mix any stem", palette: "You choose the palette" },
];

function Collections() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
      <PageHeader
        eyebrow="The Collections"
        title="Three seasons, one story."
        sub="Every Fleurmore collection is designed as a complete floral system — bouquets, bouts, centerpieces and installations, all engineered to ship, style and return together."
      />

      <section className="max-w-[1440px] mx-auto px-6 py-16 space-y-24">
        {cols.map((c, i) => (
          <div key={c.name} className={`grid lg:grid-cols-2 gap-10 lg:gap-16 items-center ${i % 2 ? "lg:[&>div:first-child]:order-2" : ""}`}>
            <div className="aspect-[4/5] bg-muted overflow-hidden">
              <img src={c.img} alt={c.name} loading="lazy" className="w-full h-full object-cover" />
            </div>
            <div>
              <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">Collection {String(i+1).padStart(2,"0")}</span>
              <h2 className="serif text-5xl lg:text-6xl mt-3">{c.name}</h2>
              <p className="serif text-xl text-muted-foreground mt-2">{c.tagline}</p>
              <p className="mt-6 leading-relaxed text-muted-foreground">{c.desc}</p>
              <div className="flex gap-2 mt-6">
                {c.palette.map((p) => <span key={p} className="w-10 h-10 border border-border" style={{ backgroundColor: p }} />)}
              </div>
              <div className="flex gap-3 mt-8">
                <Link to="/flowers" className="bg-primary text-primary-foreground px-6 py-3 text-xs tracking-widest uppercase hover:bg-bordeaux transition-colors">Shop {c.name}</Link>
                <a href="#" className="border border-primary px-6 py-3 text-xs tracking-widest uppercase hover:bg-primary hover:text-primary-foreground transition-colors">Download Lookbook</a>
              </div>
            </div>
          </div>
        ))}
      </section>

      <section className="bg-ivory">
        <div className="max-w-[1440px] mx-auto px-6 py-16">
          <h2 className="serif text-3xl lg:text-4xl mb-8">All lookbooks</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {editorial.map((e) => (
              <div key={e.season} className="bg-card border border-border p-6">
                <h3 className="serif text-xl mb-3">{e.season}</h3>
                <p className="text-xs uppercase tracking-widest text-muted-foreground">{e.pieces}</p>
                <p className="text-sm mt-2">{e.palette}</p>
                <Link to="/flowers" className="mt-4 inline-block text-xs uppercase tracking-widest border-b border-primary pb-0.5">Browse →</Link>
              </div>
            ))}
          </div>
        </div>
      </section>
      </main>
      <SiteFooter />
    </div>
  );
}
