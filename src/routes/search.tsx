import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Search as SearchIcon, X } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PageHeader, ProductCard } from "@/components/shop-data";
import { getAllProducts } from "@/lib/products.functions";
import { searchProducts } from "@/lib/search";

type SearchParams = { q: string };

export const Route = createFileRoute("/search")({
  validateSearch: (s: Record<string, unknown>): SearchParams => ({
    q: typeof s.q === "string" ? s.q : "",
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["shopify-products"],
      queryFn: () => getAllProducts(),
    });
  },
  head: () => ({
    meta: [
      { title: "Search | Fleurmore" },
      { name: "description", content: "Search Fleurmore's rental florals by name, palette, or category." },
      { property: "og:title", content: "Search | Fleurmore" },
      { property: "og:description", content: "Find the bouquet, palette, or centerpiece you have in mind." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SearchPage,
});

function SearchPage() {
  const { q: urlQ } = Route.useSearch();
  const navigate = useNavigate({ from: "/search" });
  const [q, setQ] = useState(urlQ);

  // keep the input in sync when the URL changes (back/forward, header search)
  useEffect(() => setQ(urlQ), [urlQ]);

  // push the typed term into the URL (debounced) so results are shareable
  useEffect(() => {
    if (q === urlQ) return;
    const t = setTimeout(() => {
      navigate({ search: { q }, replace: true });
    }, 250);
    return () => clearTimeout(t);
  }, [q, urlQ, navigate]);

  const { data: products } = useSuspenseQuery({
    queryKey: ["shopify-products"],
    queryFn: () => getAllProducts(),
  });

  const term = q.trim();
  const results = useMemo(() => searchProducts(products, term), [products, term]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
      <PageHeader eyebrow="Search" title="Find your florals." sub="Search by bouquet, palette, category, or vibe." />
      <section className="max-w-[1440px] mx-auto px-6 py-12">
        <div className="relative max-w-2xl mx-auto mb-12">
          <SearchIcon className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            autoFocus
            aria-label="Search Fleurmore florals"
            placeholder="Try 'bordeaux', 'centerpiece', 'boutonniere'…"
            className="w-full border border-border bg-transparent pl-11 pr-11 py-4 text-sm focus:border-bordeaux outline-none"
          />
          {q !== "" && (
            <button
              type="button"
              onClick={() => setQ("")}
              aria-label="Clear search"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {term === "" ? (
          <p className="text-center text-muted-foreground py-16">Start typing to see matching pieces.</p>
        ) : results.length === 0 ? (
          <div className="text-center py-16">
            <p className="serif text-3xl mb-3">No matches for "{q}"</p>
            <p className="text-muted-foreground mb-6">Try a broader term, or browse the full shop.</p>
            <Link to="/flowers" className="inline-block border border-primary px-8 py-3 text-sm uppercase tracking-widest hover:bg-primary hover:text-primary-foreground transition-colors">
              Browse all florals
            </Link>
          </div>
        ) : (
          <>
            <p className="text-xs uppercase tracking-widest text-muted-foreground mb-6">{results.length} results for "{q}"</p>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
              {results.map((p) => <ProductCard key={p.slug} p={p} />)}
            </div>
          </>
        )}
      </section>
      </main>
      <SiteFooter />
    </div>
  );
}
