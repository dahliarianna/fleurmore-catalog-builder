import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Search as SearchIcon, ChevronDown, Check, Zap } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { filterTabs, ProductCard, PageHeader, eventGroups, priceLow } from "@/components/shop-data";
import { ColorFilter } from "@/components/ColorFilter";
import { colorFamilyByKey, countByFamily, matchesColors } from "@/lib/colors";
import { getAllProducts } from "@/lib/products.functions";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";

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

const SORT_OPTIONS: { value: Sort; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "low", label: "Price: Low → High" },
  { value: "high", label: "Price: High → Low" },
  { value: "name", label: "Name: A → Z" },
];

function DropdownFilter<T extends string | number>({
  label,
  value,
  options,
  onChange,
  isDefault,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  isDefault?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);
  const active = !isDefault;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="h-10 inline-flex items-center gap-2 border border-border bg-transparent px-4 text-xs uppercase tracking-widest hover:border-bordeaux transition-colors"
        >
          <span className={active ? "text-bordeaux" : "text-muted-foreground"}>
            {active ? selected?.label : label}
          </span>
          <ChevronDown className={`w-3.5 h-3.5 ${active ? "text-bordeaux" : "text-muted-foreground"} transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-52 p-3">
        <div className="flex items-center justify-between px-1 pb-2 mb-1 border-b border-border">
          <span className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{label}</span>
          {active && (
            <button
              type="button"
              onClick={() => { onChange(options[0].value); setOpen(false); }}
              className="text-[11px] uppercase tracking-widest underline underline-offset-4 text-muted-foreground hover:text-foreground"
            >
              Clear
            </button>
          )}
        </div>
        <div className="py-1">
          {options.map((o) => {
            const on = o.value === value;
            return (
              <button
                key={String(o.value)}
                type="button"
                onClick={() => { onChange(o.value); setOpen(false); }}
                aria-pressed={on}
                className="w-full flex items-center gap-3 rounded-sm px-2 py-2 text-sm hover:bg-muted/50 transition-colors text-left"
              >
                <span className={`flex h-4 w-4 items-center justify-center rounded-full border ${on ? "border-bordeaux bg-bordeaux" : "border-border"}`}>
                  {on && <Check className="w-2.5 h-2.5 text-primary-foreground" />}
                </span>
                <span className={on ? "text-foreground font-medium" : "text-foreground"}>{o.label}</span>
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function FlowersIndex() {
  const { color } = Route.useSearch();
  const [filter, setFilter] = useState<string>("All");
  const [eventFilter, setEventFilter] = useState<string>("All");
  const [q, setQ] = useState("");
  const [priceIdx, setPriceIdx] = useState(0);
  const [sort, setSort] = useState<Sort>("featured");
  const [colors, setColors] = useState<string[]>(color && colorFamilyByKey[color] ? [color] : []);
  const [instantOnly, setInstantOnly] = useState(false);
  const [visibleCount, setVisibleCount] = useState(16);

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
      if (eventFilter !== "All" && p.cat !== eventFilter && p.sub !== eventFilter) return false;
      if (instantOnly && !p.shipsInstantly) return false;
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
  }, [products, filter, q, priceIdx, sort, colors, instantOnly]);

  // Reset to first page whenever filters change
  const shownKey = `${filter}|${eventFilter}|${q}|${priceIdx}|${sort}|${colors.join(",")}|${instantOnly}`;
  const [prevKey, setPrevKey] = useState(shownKey);
  if (prevKey !== shownKey) {
    setPrevKey(shownKey);
    if (visibleCount !== 16) setVisibleCount(16);
  }

  const visibleProducts = shown.slice(0, visibleCount);
  const hasMore = visibleCount < shown.length;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
      <PageHeader
        eyebrow="The Shop"
        title="Florals for every moment."
        sub="Centerpieces, aisle pieces, stage arrangements, personal florals and more — shop by piece or by event type, filter by color, and build a coordinated set that arrives in one box."
      />

      <section className="max-w-[1440px] mx-auto px-6 py-16">
        {/* Shop by Event */}
        <div className="mb-16">
          <h2 className="text-[11px] tracking-[0.24em] uppercase text-muted-foreground mb-5">Shop by Event</h2>
          <div className="grid sm:grid-cols-3 gap-3">
            {eventGroups.map((e) => (
              <button
                key={e.slug}
                type="button"
                onClick={() => setEventFilter(eventFilter === e.title ? "All" : e.title)}
                className={`w-full text-left border p-5 transition-colors ${
                  eventFilter === e.title
                    ? "border-bordeaux bg-bordeaux/5"
                    : "border-border bg-card hover:border-bordeaux/50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="serif text-xl">{e.title}</h3>
                    <p className="text-xs uppercase tracking-widest text-muted-foreground mt-0.5">{e.sub}</p>
                  </div>
                  <span className={`text-xs uppercase tracking-widest transition-colors ${eventFilter === e.title ? "text-bordeaux" : "text-muted-foreground"}`}>
                    {eventFilter === e.title ? "Active →" : "Browse →"}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 mb-5">
          <div className="relative flex-1 min-w-[200px] h-10">
            <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search this shop…"
              aria-label="Search this shop"
              className="w-full h-full border border-border bg-transparent pl-10 pr-4 text-sm focus:border-bordeaux outline-none"
            />
          </div>
          <ColorFilter selected={colors} onToggle={toggleColor} counts={counts} />
          <DropdownFilter
            label="Price"
            value={priceIdx}
            options={PRICE_BUCKETS.map((b, i) => ({ value: i, label: b.label }))}
            onChange={(i) => setPriceIdx(i)}
            isDefault={priceIdx === 0}
          />
          <DropdownFilter
            label="Sort"
            value={sort}
            options={SORT_OPTIONS}
            onChange={(v) => setSort(v)}
            isDefault={sort === "featured"}
          />
        </div>

        <div className="flex flex-wrap gap-1 border-b border-border mb-10">
          {filterTabs.map((t) => (
            <button key={t} onClick={() => setFilter(t)}
              className={`px-5 py-3 text-sm tracking-wider uppercase transition-colors border-b-2 -mb-px ${
                filter === t ? "border-bordeaux text-bordeaux" : "border-transparent text-muted-foreground hover:text-foreground"
              }`}>{t}</button>
          ))}
          <div className="ml-auto flex items-center gap-4 text-xs text-muted-foreground py-3">
            <button
              type="button"
              onClick={() => setInstantOnly((v) => !v)}
              aria-pressed={instantOnly}
              className={`inline-flex items-center gap-1.5 border px-3 py-1 transition-all duration-200 active:scale-95 ${
                instantOnly
                  ? "border-bordeaux bg-bordeaux text-primary-foreground"
                  : "border-border text-muted-foreground hover:border-bordeaux hover:text-bordeaux hover:bg-bordeaux/5"
              }`}
            >
              <Zap className="w-3 h-3" strokeWidth={1.75} />
              <span className="uppercase tracking-widest">Ships instantly</span>
            </button>
            {eventFilter !== "All" && (
              <button
                type="button"
                onClick={() => setEventFilter("All")}
                className="flex items-center gap-1 text-bordeaux hover:underline"
              >
                {eventFilter} ✕
              </button>
            )}
            <span>{shown.length} pieces</span>
          </div>
        </div>

        {shown.length === 0 ? (
          <p className="text-center text-muted-foreground py-16">No pieces match those filters — try clearing the search, color or price range.</p>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
            {visibleProducts.map((p) => <ProductCard key={p.slug} p={p} />)}
          </div>
        )}

        <div className="text-center mt-16">
          {hasMore && (
            <button
              type="button"
              onClick={() => setVisibleCount((n) => n + 16)}
              className="inline-block border border-primary px-10 py-3 text-sm uppercase tracking-widest hover:bg-primary hover:text-primary-foreground transition-colors mb-4"
            >
              Load more — {shown.length - visibleCount} remaining
            </button>
          )}
          <div className={hasMore ? "mt-4" : ""}>
            <Link to="/how-it-works" className="inline-block text-sm uppercase tracking-widest border-b border-primary pb-0.5 text-muted-foreground hover:text-foreground transition-colors">
              Not sure where to start? See how it works →
            </Link>
          </div>
        </div>
      </section>
      </main>
      <SiteFooter />
    </div>
  );
}
