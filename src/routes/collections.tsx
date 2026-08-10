import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PageHeader, images } from "@/components/shop-data";

export const Route = createFileRoute("/collections")({
  head: () => ({
    meta: [
      { title: "Wedding Floral Collections | Fleurmore" },
      { name: "description", content: "Three Fleurmore collections — Atelier, Solstice and Midnight." },
      { property: "og:title", content: "Wedding Floral Collections | Fleurmore" },
      { property: "og:description", content: "Timeless. Playful. Dramatic." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Collections,
});

const cols = [
  {
    name: "Atelier",
    tagline: "Linen, alabaster, and soft travertine",
    desc: "Cream garden roses, bleached ruscus, and crisp white ranunculus with delicate greenery accents. Designed for timeless black-tie affairs and understated elegance.",
    img: images.colAtelier,
    color: "ivory-white",
  },
  {
    name: "Solstice",
    tagline: "Marigold, poppy, and wild citrus",
    desc: "Coral peonies, vibrant golden ranunculus, tangerine dahlias, and fresh greenery. Built for vibrant outdoor celebrations, summer soirées, and joyful color-block palettes.",
    img: images.colAiry,
    color: "warm-sunset",
  },
  {
    name: "Midnight",
    tagline: "Plum, obsidian, and deep espresso",
    desc: "elvety dark calla lilies, moody chocolate cosmos, rich blackberry accents, and shadowy eucalyptus. Crafted for candlelit evening vows and dramatic winter receptions.",
    img: images.colTerra,
    color: "red-burgundy",
  },
];

function Collections() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
      <PageHeader
        eyebrow="The Collections"
        title="Timeless. Playful. Dramatic."
        sub="Full-suite floral design built around three distinct wedding moods. Looking for a specific palette instead? Shop by color."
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
