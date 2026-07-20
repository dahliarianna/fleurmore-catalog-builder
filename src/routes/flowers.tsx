import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { products, filterTabs, ProductCard, PageHeader, categoryGroups } from "@/components/shop-data";

export const Route = createFileRoute("/flowers")({
  head: () => ({
    meta: [
      { title: "Shop Wedding Flowers | Fleurmore" },
      { name: "description", content: "Rent designer bridal bouquets, bridesmaid posies, centerpieces, ceremony florals and more. Delivered nationwide, returned in one prepaid box." },
      { property: "og:title", content: "Shop Wedding Flowers | Fleurmore" },
      { property: "og:description", content: "Every stem for the whole wedding, in one shoppable place." },
    ],
  }),
  component: Flowers,
});

function Flowers() {
  const [filter, setFilter] = useState<string>("All");
  const shown = filter === "All" ? products : products.filter((p) => p.cat === filter);
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <PageHeader
        eyebrow="The Shop"
        title="Every stem for the whole wedding."
        sub="From your walking bouquet to the last aisle marker — browse every Fleurmore piece, filter by role, and build a coordinated floral set that arrives in one box."
      />

      <section className="max-w-[1440px] mx-auto px-6 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-6 mb-16">
          {categoryGroups.map((g) => (
            <div key={g.title} className="border border-border p-6 bg-card">
              <h3 className="serif text-2xl mb-1">{g.title}</h3>
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-4">{g.sub}</p>
              <ul className="space-y-1.5 text-sm">
                {g.items.map((i) => (
                  <li key={i.slug}>
                    <Link to="/flowers/category/$slug" params={{ slug: i.slug }} className="hover:text-bordeaux">
                      {i.label} →
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>


        <div className="flex flex-wrap gap-1 border-b border-border mb-8">
          {filterTabs.map((t) => (
            <button key={t} onClick={() => setFilter(t)}
              className={`px-5 py-3 text-sm tracking-wider uppercase transition-colors border-b-2 -mb-px ${
                filter === t ? "border-bordeaux text-bordeaux" : "border-transparent text-muted-foreground hover:text-foreground"
              }`}>{t}</button>
          ))}
          <div className="ml-auto flex items-center gap-4 text-xs text-muted-foreground py-3">
            <span>{shown.length} pieces</span>
            <select className="bg-transparent border border-border px-3 py-1.5 uppercase tracking-widest">
              <option>Sort: Featured</option><option>Price: Low → High</option><option>Price: High → Low</option><option>Newest</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
          {shown.map((p) => <ProductCard key={p.name} p={p} />)}
        </div>

        <div className="text-center mt-16">
          <Link to="/how-it-works" className="inline-block border border-primary px-8 py-3 text-sm uppercase tracking-widest hover:bg-primary hover:text-primary-foreground transition-colors">
            Not sure where to start? See how it works
          </Link>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
