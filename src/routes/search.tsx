import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Search as SearchIcon, X } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PageHeader, ProductCard } from "@/components/shop-data";
import { getAllProducts } from "@/lib/products.functions";
import { searchProducts, searchWords, matchFields } from "@/lib/search";
import { colorFamilies, colorFamiliesOf, colorFamilyByKey } from "@/lib/colors";
import { SearchSuggest } from "@/components/search-suggest";
import { useIsMobile } from "@/hooks/use-mobile";
import { trackMetaEvent } from "@/components/meta-pixel";


type SearchParams = { q: string; cat?: string; color?: string; instant?: boolean };

export const Route = createFileRoute("/search")({
  validateSearch: (s: Record<string, unknown>): SearchParams => ({
    q: typeof s.q === "string" ? s.q : "",
    cat: typeof s.cat === "string" && s.cat !== "" ? s.cat : undefined,
    color: typeof s.color === "string" && s.color !== "" ? s.color : undefined,
    instant: s.instant === true || s.instant === "true" ? true : undefined,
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

function Chip({
  label,
  count,
  active,
  onClick,
  onRemove,
}: {
  label: string;
  count?: number;
  active?: boolean;
  onClick?: () => void;
  onRemove?: () => void;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border pl-3 pr-1 text-[11px] uppercase tracking-[0.14em] transition-colors ${
        onRemove ? "" : "pr-3"
      } ${
        active
          ? "border-bordeaux bg-bordeaux text-primary-foreground"
          : "border-border text-muted-foreground hover:border-bordeaux hover:text-bordeaux"
      }`}
    >
      <button
        type="button"
        onClick={onClick}
        aria-pressed={!!active}
        className="inline-flex min-h-9 items-center gap-1.5 sm:min-h-0 sm:py-1.5"
      >
        {label}
        {count !== undefined && <span className={active ? "opacity-80" : "opacity-60"}>{count}</span>}
      </button>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${label}`}
          className="grid h-9 w-8 place-items-center opacity-70 hover:opacity-100 sm:h-7 sm:w-6"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </span>
  );
}

function SearchPage() {
  const { q: urlQ, cat, color, instant } = Route.useSearch();
  const navigate = useNavigate({ from: "/search" });
  const isMobile = useIsMobile();
  const [q, setQ] = useState(urlQ);

  // keep the input in sync when the URL changes (back/forward, header search)
  useEffect(() => setQ(urlQ), [urlQ]);

  // Track Search once per committed term. Keying off the URL term (not the raw
  // input) keeps partial words like "ros" then "rose" from firing twice.
  const searchedTerms = useRef<Set<string>>(new Set());
  useEffect(() => {
    const trimmed = (urlQ || "").trim();
    if (!trimmed || searchedTerms.current.has(trimmed)) return;
    searchedTerms.current.add(trimmed);
    trackMetaEvent("Search", { search_string: trimmed });
  }, [urlQ]);

  // push the typed term into the URL (debounced) so results are shareable
  useEffect(() => {
    if (q === urlQ) return;
    const t = setTimeout(() => {
      navigate({ search: (prev) => ({ ...prev, q }), replace: true });
    }, 250);
    return () => clearTimeout(t);
  }, [q, urlQ, navigate]);

  const { data: products } = useSuspenseQuery({
    queryKey: ["shopify-products"],
    queryFn: () => getAllProducts(),
  });

  const term = q.trim();
  const words = useMemo(() => searchWords(term), [term]);
  const matched = useMemo(() => searchProducts(products, term), [products, term]);

  const catCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of matched) m.set(p.cat, (m.get(p.cat) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [matched]);

  const colorCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of matched) for (const k of colorFamiliesOf(p)) m.set(k, (m.get(k) ?? 0) + 1);
    return colorFamilies.filter((f) => m.has(f.key)).map((f) => [f.key, m.get(f.key)!] as const);
  }, [matched]);

  const instantCount = useMemo(() => matched.filter((p) => p.shipsInstantly).length, [matched]);

  const results = useMemo(
    () =>
      matched.filter((p) => {
        if (cat && p.cat !== cat) return false;
        if (color && !colorFamiliesOf(p).includes(color)) return false;
        if (instant && !p.shipsInstantly) return false;
        return true;
      }),
    [matched, cat, color, instant],
  );

  const setParam = (patch: Partial<SearchParams>) =>
    navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true });

  const dropWord = (w: string) => {
    const next = words.filter((x) => x !== w).join(" ");
    setQ(next);
    navigate({ search: (prev) => ({ ...prev, q: next }), replace: true });
  };

  const facetsActive = !!cat || !!color || !!instant;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
      <PageHeader eyebrow="Search" title="Find your florals." sub="Search by bouquet, palette, category, or vibe." />
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="relative max-w-2xl mx-auto mb-6">
          <SearchIcon className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground z-10" />
          <SearchSuggest
            value={q}
            onChange={setQ}
            onSubmit={(v) => navigate({ search: (prev) => ({ ...prev, q: v }), replace: true })}
            autoFocus={!isMobile}
            showClear
            placeholder="Try 'bordeaux', 'centerpiece', 'boutonniere'…"
            inputClassName="w-full border border-border bg-transparent pl-11 pr-11 py-3.5 sm:py-4 text-base sm:text-sm focus:border-bordeaux outline-none"
          />
        </div>


        {term !== "" && matched.length > 0 && (
          <div className="max-w-4xl mx-auto mb-8 sm:mb-10 -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0">
            {words.length > 1 &&
              words.map((w) => <Chip key={`w-${w}`} label={w} active onRemove={() => dropWord(w)} />)}
            {catCounts.map(([c, n]) => (
              <Chip
                key={`c-${c}`}
                label={c}
                count={n}
                active={cat === c}
                onClick={() => setParam({ cat: cat === c ? undefined : c })}
              />
            ))}
            {colorCounts.map(([k, n]) => (
              <Chip
                key={`f-${k}`}
                label={colorFamilyByKey[k]?.label ?? k}
                count={n}
                active={color === k}
                onClick={() => setParam({ color: color === k ? undefined : k })}
              />
            ))}
            {instantCount > 0 && (
              <Chip
                label="Available now"
                count={instantCount}
                active={!!instant}
                onClick={() => setParam({ instant: instant ? undefined : true })}
              />
            )}
            {facetsActive && (
              <button
                type="button"
                onClick={() => setParam({ cat: undefined, color: undefined, instant: undefined })}
                className="shrink-0 whitespace-nowrap px-1 text-[11px] uppercase tracking-widest underline underline-offset-4 text-muted-foreground hover:text-foreground"
              >
                Clear all
              </button>
            )}
          </div>
        )}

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
            <p className="text-xs uppercase tracking-widest text-muted-foreground mb-6">
              {results.length === matched.length
                ? `${results.length} results for "${q}"`
                : `${results.length} of ${matched.length} results for "${q}"`}
            </p>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-8 sm:gap-y-12">
              {results.map((p) => {
                const hit = matchFields(p, words).filter((f) => f !== "name");
                return (
                  <ProductCard
                    key={p.slug}
                    p={p}
                    highlight={words}
                    matchNote={hit.length ? `Matched in ${hit.join(", ")}` : undefined}
                  />
                );
              })}
            </div>
          </>
        )}
      </section>
      </main>
      <SiteFooter />
    </div>
  );
}
