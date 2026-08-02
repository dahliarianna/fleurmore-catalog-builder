import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Search as SearchIcon } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { filterTabs, ProductCard, PageHeader, categoryGroups, priceLow } from "@/components/shop-data";
import { ColorFilter } from "@/components/ColorFilter";
import { colorFamilyByKey, countByFamily, matchesColors } from "@/lib/colors";
import { getAllProducts } from "@/lib/products.functions";

type FlowersSearch = { color?: string };

export const Route = createFileRoute("/flowers/")({
  validateSearch: (s: Record<string, unknown>): FlowersSearch => ({
    color: typeof s.color === "string" ? s.color : undefined,
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["shopify-products"],
      queryFn: () => getAllProducts(),
    });
  },
  head: () => ({
    meta: [
      { title: "Shop Wedding Flowers | Fleurmore" },
      { name: "description", content: "Rent designer bridal bouquets, bridesmaid posies, centerpieces, ceremony florals and more. Filter by color, delivered nationwide." },
      { property: "og:title", content: "Shop Wedding Flowers | Fleurmore" },
      { property: "og:description", content: "Every stem for the whole wedding, in one shoppable place." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FlowersIndex,
});

const PRICE_BUCKETS = [
  { label: "All prices", min: 0, max: Infinity },
  { label: "Under $30", min: 0, max: 30 },
  { label: "$30 – $80", min: 30, max: 80 },
  { label: "$80 – $200", min: 80, max: 200 },
  { label: "$200+", min: 200, max: Infinity },
];

type Sort = "featured" | "low" | "high" | "name";

function FlowersIndex() {
  const { color } = Route.useSearch();
  const [filter, setFilter] = useState<string>("All");
  const [q, setQ] = useState("");
  const [priceIdx, setPriceIdx] = useState(0);
  const [sort, setSort] = useState<Sort>("featured");
  const [colors, setColors] = useState<string[]>(color && colorFamilyByKey[color] ? [color] : []);

  const { data: products } = useSuspenseQuery({
    queryKey: ["shopify-products"],
    queryFn: () => getAllProducts(),
  });

  const counts = useMemo(() => countByFamily(products), [products]);

  const toggleColor = (key: string) =>
    setColors((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    const bucket = PRICE_BUCKETS[priceIdx];
    let list = products.filter((p) => {
      if (filter !== "All" && p.cat !== filter) return false;
      if (!matchesColors(p, colors)) return false;
      const low = priceLow(p.price);
      if (low < bucket.min || low > bucket.max) return false;
      if (term && ![p.name, p.cat, p.sub, p.blurb ?? "", p.tag].join(" ").toLowerCase().includes(term)) return false;
      return true;
    });
    if (sort === "low") list = [...list].sort((a, b) => priceLow(a.price) - priceLow(b.price));
    else if (sort === "high") list = [...list].sort((a, b) => priceLow(b.price) - priceLow(a.price));
    else if (sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [products, filter, q, priceIdx, sort, colors]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
      <PageHeader
        eyebrow="The Shop"
        title="Every stem for the whole wedding."
        sub="From your walking bouquet to the last aisle marker — browse every Fleurmore piece, filter by color or role, and build a coordinated floral set that arrives in one box."
      />

      <section className="max-w-[1440px] mx-auto px-6 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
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

        <div className="grid md:grid-cols-[1fr_auto_auto] gap-3 mb-5">
          <div className="relative">
            <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search this shop…"
              aria-label="Search this shop"
              className="w-full border border-border bg-transparent pl-10 pr-4 py-2.5 text-sm focus:border-bordeaux outline-none"
            />
          </div>
          <select
            value={priceIdx}
            onChange={(e) => setPriceIdx(parseInt(e.target.value))}
            aria-label="Filter by price range"
            className="border border-border bg-transparent px-4 py-2.5 text-xs uppercase tracking-widest"
          >
            {PRICE_BUCKETS.map((b, i) => <option key={b.label} value={i}>{b.label}</option>)}
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            aria-label="Sort products"
            className="border border-border bg-transparent px-4 py-2.5 text-xs uppercase tracking-widest"
          >
            <option value="featured">Sort: Featured</option>
            <option value="low">Price: Low → High</option>
            <option value="high">Price: High → Low</option>
            <option value="name">Name: A → Z</option>
          </select>
        </div>

        <div className="mb-8">
          <ColorFilter selected={colors} onToggle={toggleColor} counts={counts} />
        </div>

        <div className="flex flex-wrap gap-1 border-b border-border mb-10">
          {filterTabs.map((t) => (
            <button key={t} onClick={() => setFilter(t)}
              className={`px-5 py-3 text-sm tracking-wider uppercase transition-colors border-b-2 -mb-px ${
                filter === t ? "border-bordeaux text-bordeaux" : "border-transparent text-muted-foreground hover:text-foreground"
              }`}>{t}</button>
          ))}
          <div className="ml-auto flex items-center gap-4 text-xs text-muted-foreground py-3">
            <span>{shown.length} pieces</span>
          </div>
        </div>

        {shown.length === 0 ? (
          <p className="text-center text-muted-foreground py-16">No pieces match those filters — try clearing the search, color or price range.</p>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
            {shown.map((p) => <ProductCard key={p.slug} p={p} />)}
          </div>
        )}

        <div className="text-center mt-16">
          <Link to="/how-it-works" className="inline-block border border-primary px-8 py-3 text-sm uppercase tracking-widest hover:bg-primary hover:text-primary-foreground transition-colors">
            Not sure where to start? See how it works
          </Link>
        </div>
      </section>
      </main>
      <SiteFooter />
    </div>
  );
}
