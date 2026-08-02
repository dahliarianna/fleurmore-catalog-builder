import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PageHeader, images } from "@/components/shop-data";

export const Route = createFileRoute("/collections")({
  head: () => ({
    meta: [
      { title: "Wedding Floral Collections | Fleurmore" },
      { name: "description", content: "Three Fleurmore collections — Noir, Halcyon and Sunbaked. Complete floral sets designed together and shipped together." },
      { property: "og:title", content: "Wedding Floral Collections | Fleurmore" },
      { property: "og:description", content: "Three seasonal collections, designed together, shipped together." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Collections,
});

const cols = [
  {
    name: "Noir",
    tagline: "Bordeaux, ink and ember",
    desc: "Deep burgundy calla lilies, dahlia and trailing amaranthus. Made for candlelit fall ceremonies.",
    img: images.colNoir,
    color: "red-burgundy",
  },
  {
    name: "Halcyon",
    tagline: "Airy pastels, cathedral light",
    desc: "Ivory garden roses, blush peonies, sweet peas and eucalyptus — a modern spring classic.",
    img: images.colAiry,
    color: "blush-pink",
  },
  {
    name: "Sunbaked",
    tagline: "Terracotta, clay and sage",
    desc: "Rust roses, dried grasses and olive branches. Built for desert weddings and farm-table receptions.",
    img: images.colTerra,
    color: "warm-sunset",
  },
];

function Collections() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
      <PageHeader
        eyebrow="The Collections"
        title="Three seasons, one story."
        sub="Each collection is a complete floral system — bouquets, bouts, centerpieces and installations engineered to ship, style and return together. Looking for a specific palette instead? Shop by color."
      />

      <section className="max-w-[1440px] mx-auto px-6 py-16">
        <div className="grid md:grid-cols-3 gap-8">
          {cols.map((c) => (
            <Link key={c.name} to="/flowers" search={{ color: c.color }} className="group block">
              <div className="aspect-[4/5] bg-muted overflow-hidden mb-5">
                <img src={c.img} alt={c.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              </div>
              <h2 className="serif text-3xl group-hover:text-bordeaux transition-colors">{c.name}</h2>
              <p className="serif text-lg text-muted-foreground mt-1">{c.tagline}</p>
              <p className="text-sm text-muted-foreground mt-3 leading-relaxed">{c.desc}</p>
              <span className="mt-4 inline-block text-xs uppercase tracking-widest border-b border-primary pb-0.5">Shop {c.name} →</span>
            </Link>
          ))}
        </div>

        <div className="text-center mt-16">
          <Link to="/shop-by-color" className="inline-block border border-primary px-8 py-3 text-sm uppercase tracking-widest hover:bg-primary hover:text-primary-foreground transition-colors">
            Browse every palette
          </Link>
        </div>
      </section>
      </main>
      <SiteFooter />
    </div>
  );
}
