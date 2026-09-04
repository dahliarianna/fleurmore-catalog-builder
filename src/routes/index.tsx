import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  Truck, Recycle, Sparkles, CalendarDays, Star, ArrowRight,
} from "lucide-react";
import { SmartImage } from "@/components/smart-image";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { filterTabs, images, ProductCard } from "@/components/shop-data";
import { getAllProducts, getCollectionByHandle } from "@/lib/products.functions";
import heroAsset from "@/assets/hero-fleurmore.jpg.asset.json";

const heroBride = heroAsset.url;

const bouquetQuery = {
  queryKey: ["shopify-collection", "bouquet"],
  queryFn: () => getCollectionByHandle({ data: { handle: "bouquet" } }),
};

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData({
        queryKey: ["shopify-products"],
        queryFn: () => getAllProducts(),
      }),
      context.queryClient.ensureQueryData(bouquetQuery),
    ]);
  },
  head: () => ({
    meta: [
      { title: "Fleurmore | Rent Wedding Flowers, Keep the Memories" },
      { name: "description", content: "Fleurmore delivers designer wedding florals to your door for a fraction of fresh. Bouquets, centerpieces, ceremony decor and more — rented, returned, remembered." },
      { name: "facebook-domain-verification", content: "7ghamghqcjzr6rz11pvmbpzgs7gp8x" },
      { property: "og:title", content: "Fleurmore | Rent Wedding Flowers, Keep the Memories" },
      { property: "og:description", content: "Fleurmore delivers designer wedding florals to your door for a fraction of fresh. Bouquets, centerpieces, ceremony decor and more — rented, returned, remembered." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://fleurmore.com/" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Fleurmore | Rent Wedding Flowers, Keep the Memories" },
      { name: "twitter:description", content: "Fleurmore delivers designer wedding florals to your door for a fraction of fresh. Bouquets, centerpieces, ceremony decor and more — rented, returned, remembered." },
      { property: "og:image", content: "https://fleurmore.com/fleurmorelogo.jpg" },
      { name: "twitter:image", content: "https://fleurmore.com/fleurmorelogo.jpg" },
    ],
    links: [
      { rel: "canonical", href: "https://fleurmore.com/" },
      { rel: "preload", as: "image", href: heroAsset.url, fetchPriority: "high" },
    ],
  }),
  component: Home,
});

const categoryStrip = [
  "Centerpieces", "Aisle & Ceremony", "Sweetheart & Stage",
  "Bar & Accent", "Entryway",
];

const collections = [
  { name: "Atelier", tagline: "Linen, alabaster, and soft travertine", img: images.colAtelier },
  { name: "Solstice", tagline: "Marigold, poppy, and wild citrus", img: images.colAiry },
  { name: "Midnight", tagline: "Plum, obsidian, and deep espresso", img: images.colTerra },
];

function Home() {
  const [filter, setFilter] = useState("All");
  const { data: products } = useSuspenseQuery({
    queryKey: ["shopify-products"],
    queryFn: () => getAllProducts(),
  });
  const shown = filter === "All" ? products : products.filter((p) => p.cat === filter);
  const { data: bouquets } = useSuspenseQuery(bouquetQuery);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>

      <section className="relative">
        <div className="max-w-[1440px] mx-auto grid lg:grid-cols-2 gap-0">
          <div className="relative h-[42vh] min-h-[260px] sm:h-[52vh] lg:h-auto lg:min-h-[560px] bg-muted overflow-hidden">
            <img
              src={heroBride}
              alt="Model in a sage-green lace gown reclining among white and green hydrangea and orchid arrangements, holding a wrapped Fleurmore bouquet"
              width={1920}
              height={1072}
              loading="eager"
              fetchPriority="high"
              decoding="sync"
              style={{ aspectRatio: "1920 / 1072" }}
              className="absolute inset-0 w-full h-full object-cover object-[40%_center]"
            />
          </div>


          <div className="flex flex-col justify-center px-8 lg:px-16 py-16 lg:py-24 bg-ivory">
            <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux mb-6">Spring / Summer 2026 Lookbook</span>
            <h1 className="serif text-5xl lg:text-7xl leading-[1.02] mb-6">
              Keep the<br />memory.<br /><em className="text-bordeaux">Return the flowers.</em>
            </h1>
            <p className="text-muted-foreground max-w-md mb-8 leading-relaxed">
              Fleurmore is the modern floral solution for anyone seeking designer event florals without the last-minute panic, or the landfill afterward.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/collections" className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 text-sm tracking-wider uppercase hover:bg-bordeaux transition-colors">
                Shop the Lookbook <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/how-it-works" className="inline-flex items-center gap-2 border border-primary px-6 py-3 text-sm tracking-wider uppercase hover:bg-primary hover:text-primary-foreground transition-colors">
                How It Works
              </Link>
            </div>
            <div className="mt-10 flex items-center gap-6 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">{Array.from({length:5}).map((_,i)=><Star key={i} className="w-3.5 h-3.5 fill-bordeaux stroke-bordeaux" />)}</div>
              <span>4.9 </span>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-card">
        <div className="max-w-[1440px] mx-auto px-6 py-4 flex items-center gap-2 overflow-x-auto overflow-y-hidden no-scrollbar snap-x snap-mandatory [touch-action:pan-x] [overscroll-behavior-x:contain] [overscroll-behavior-y:none]">
          <span className="text-xs uppercase tracking-widest text-muted-foreground shrink-0 mr-4">Shop by piece</span>
          {categoryStrip.map((c) => (
            <Link key={c} to="/flowers" className="shrink-0 snap-start text-xs tracking-wider uppercase px-4 py-2 border border-border hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors">
              {c}
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-6 py-14 grid md:grid-cols-4 gap-8 text-center">
        {[
          { icon: Sparkles, t: "Designer Grade", d: "Museum-quality florals styled by our in-house designers." },
          { icon: Truck, t: "Door to Door", d: "Delivered ahead of your event. Returns in the same box, prepaid." },
          { icon: Recycle, t: "Circular by Design", d: "Every rental keeps 40+ stems out of landfills." },
          { icon: CalendarDays, t: "Reserve 18 Months Out", d: "Lock your palette early. Adjust anytime for free." },
        ].map((v) => (
          <div key={v.t} className="flex flex-col items-center gap-3">
            <v.icon className="w-6 h-6 text-bordeaux" strokeWidth={1.25} />
            <h2 className="serif text-xl">{v.t}</h2>
            <p className="text-sm text-muted-foreground max-w-xs">{v.d}</p>
          </div>
        ))}
      </section>

      <section id="shop" className="bg-ivory">
        <div className="max-w-[1440px] mx-auto px-6 py-14 lg:py-16">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-6 lg:mb-10">
            <div>
              <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">The Shop</span>
              <h2 className="serif text-3xl lg:text-5xl mt-2 lg:mt-3">Our most reserved pieces</h2>
            </div>
            {/* On mobile the link lives under the grid so the header stays clean. */}
            <Link to="/flowers" className="hidden lg:inline-block text-sm uppercase tracking-widest border-b border-primary pb-1 self-start lg:self-auto">View all pieces →</Link>
          </div>

          {/* Single scrollable row on mobile instead of three ragged wrapped rows. */}
          <div className="-mx-6 mb-8 border-b border-border lg:mx-0">
            <div className="no-scrollbar flex snap-x snap-mandatory gap-1 overflow-x-auto px-6 lg:flex-wrap lg:px-0">
              {filterTabs.map((t) => (
                <button key={t} onClick={() => setFilter(t)}
                  className={`shrink-0 snap-start whitespace-nowrap px-4 py-3 text-[13px] tracking-wider uppercase transition-colors border-b-2 -mb-px lg:px-5 lg:text-sm ${
                    filter === t ? "border-bordeaux text-bordeaux" : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
            {shown.slice(0, 9).map((p) => <ProductCard key={p.slug} p={p} />)}
          </div>

          <Link
            to="/flowers"
            className="mt-10 flex h-12 items-center justify-center rounded-full border border-primary text-xs uppercase tracking-[0.18em] lg:hidden"
          >
            View all pieces →
          </Link>
        </div>

      </section>

      {bouquets && bouquets.products.length > 0 && (
        <section className="max-w-[1440px] mx-auto px-6 py-20">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">New at Fleurmore</span>
              <h2 className="serif text-4xl lg:text-5xl mt-3">Bouquets, now available</h2>
              <p className="text-muted-foreground mt-4 leading-relaxed">
                Not planning a big event yet? Our new hand-tied bouquets bring the same designer stems to an ordinary
                Tuesday, birthdays, anniversaries, thank-yous, or just because.
              </p>
            </div>
            <Link
              to="/collections/$handle"
              params={{ handle: "bouquet" }}
              preload="intent"
              className="text-sm uppercase tracking-widest border-b border-primary pb-1 self-start lg:self-auto whitespace-nowrap"
            >
              Shop bouquets →
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
            {bouquets.products.slice(0, 4).map((p) => <ProductCard key={p.slug} p={p} />)}
          </div>
        </section>
      )}

      <section className="max-w-[1440px] mx-auto px-6 py-20">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">The Collections</span>
          <h2 className="serif text-4xl lg:text-5xl mt-3">Timeless. Playful. Dramatic.</h2>
          {/* <p className="text-muted-foreground mt-4">Pick the palette that speaks first. Every collection ships as a coordinated set — bouquets, bouts, centerpieces and installations, all designed together.</p> */}
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {collections.map((c) => (
            <Link key={c.name} to="/collections" className="group block">
              <div className="relative aspect-[3/4] overflow-hidden bg-muted">
                <SmartImage src={c.img} alt={`${c.name} collection wedding florals`} width={900} sizes="(max-width: 768px) 100vw, 33vw" wrapperClassName="w-full h-full" className="group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/60 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 text-primary-foreground">
                  <h3 className="serif text-3xl">{c.name}</h3>
                  <p className="text-sm opacity-90 mt-1">{c.tagline}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs tracking-widest uppercase border-b border-primary-foreground/70 pb-0.5">Enter the collection →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      </main>
      <SiteFooter />
    </div>
  );
}
