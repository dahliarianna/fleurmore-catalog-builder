import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ProductCard, subcatMeta, categoryGroups, PageHeader } from "@/components/shop-data";
import { ColorFilter } from "@/components/ColorFilter";
import { Zap } from "lucide-react";
import { countByFamily, matchesColors } from "@/lib/colors";
import { getAllProducts } from "@/lib/products.functions";

export const Route = createFileRoute("/flowers/category/$slug")({
  loader: async ({ params, context }) => {
    const meta = subcatMeta[params.slug];
    if (!meta) throw notFound();
    const allProducts = await context.queryClient.ensureQueryData({
      queryKey: ["shopify-products"],
      queryFn: () => getAllProducts(),
    });
    return { meta, slug: params.slug, items: allProducts.filter((p) => p.sub === params.slug) };
  },
  head: ({ loaderData, params }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.meta.label} | Fleurmore` },
          { name: "description", content: `Rent ${loaderData.meta.label.toLowerCase()} from Fleurmore — ${loaderData.meta.blurb.toLowerCase()}.` },
          { property: "og:title", content: `${loaderData.meta.label} | Fleurmore` },
          { property: "og:description", content: loaderData.meta.blurb },
          { property: "og:url", content: `https://fleurmore.com/flowers/category/${params.slug}` },
        ]
      : [{ title: "Not found | Fleurmore" }, { name: "robots", content: "noindex" }],
    links: loaderData
      ? [{ rel: "canonical", href: `https://fleurmore.com/flowers/category/${params.slug}` }]
      : [],
    scripts: loaderData
      ? [
          {
            type: "application/ld+json",
            children: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "CollectionPage",
                  name: `${loaderData.meta.label} | Fleurmore`,
                  description: loaderData.meta.blurb,
                  url: `https://fleurmore.com/flowers/category/${params.slug}`,
                  mainEntity: {
                    "@type": "ItemList",
                    itemListElement: loaderData.items.map((p, i) => ({
                      "@type": "ListItem",
                      position: i + 1,
                      name: p.name,
                      url: `https://fleurmore.com/flowers/${p.slug}`,
                    })),
                  },
                },
                {
                  "@type": "BreadcrumbList",
                  itemListElement: [
                    { "@type": "ListItem", position: 1, name: "Home", item: "https://fleurmore.com/" },
                    { "@type": "ListItem", position: 2, name: "Flowers", item: "https://fleurmore.com/flowers" },
                    {
                      "@type": "ListItem",
                      position: 3,
                      name: loaderData.meta.label,
                      item: `https://fleurmore.com/flowers/category/${params.slug}`,
                    },
                  ],
                },
              ],
            }),
          },
        ]
      : [],
  }),
  notFoundComponent: CategoryNotFound,
  errorComponent: ({ error, reset }) => (
    <div className="min-h-screen grid place-items-center p-8 text-center">
      <div>
        <h1 className="serif text-3xl mb-3">Something went wrong</h1>
        <p className="text-muted-foreground mb-6">{error.message}</p>
        <button onClick={reset} className="border border-primary px-6 py-2 text-sm uppercase tracking-widest">Try again</button>
      </div>
    </div>
  ),
  component: CategoryPage,
});

function CategoryNotFound() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
      <div className="max-w-3xl mx-auto px-6 py-32 text-center">
        <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">404</span>
        <h1 className="serif text-5xl mt-4">Category not found.</h1>
        <Link to="/flowers" className="inline-block mt-8 border border-primary px-8 py-3 text-sm uppercase tracking-widest hover:bg-primary hover:text-primary-foreground transition-colors">
          Back to the shop
        </Link>
      </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function CategoryPage() {
  const { meta, slug } = Route.useLoaderData();
  const { data: allProducts } = useSuspenseQuery({
    queryKey: ["shopify-products"],
    queryFn: () => getAllProducts(),
  });
  const inCategory = allProducts.filter((p) => p.sub === slug);
  const [colors, setColors] = useState<string[]>([]);
  const [instantOnly, setInstantOnly] = useState(false);
  const toggleColor = (key: string) =>
    setColors((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  const counts = countByFamily(inCategory);
  const items = inCategory.filter((p) => matchesColors(p, colors) && (!instantOnly || p.shipsInstantly));
  const siblings = categoryGroups.find((g) => g.title === meta.group)?.items ?? [];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
      <PageHeader eyebrow={meta.group} title={meta.label} sub={meta.blurb} />

      <section className="max-w-[1440px] mx-auto px-6 py-12">
        <div className="text-xs uppercase tracking-widest text-muted-foreground mb-8">
          <Link to="/" className="hover:text-bordeaux">Home</Link>
          <span className="mx-2">/</span>
          <Link to="/flowers" className="hover:text-bordeaux">Flowers</Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">{meta.label}</span>
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-3">
          <ColorFilter selected={colors} onToggle={toggleColor} counts={counts} />
          <button
            type="button"
            onClick={() => setInstantOnly((v) => !v)}
            aria-pressed={instantOnly}
            className={`h-10 inline-flex items-center gap-2 border px-4 text-[11px] tracking-[0.14em] uppercase transition-all duration-200 active:scale-95 ${
              instantOnly
                ? "border-bordeaux bg-bordeaux text-primary-foreground"
                : "border-border text-muted-foreground hover:border-bordeaux hover:text-bordeaux hover:bg-bordeaux/5"
            }`}
          >
            <Zap className="w-3.5 h-3.5" strokeWidth={1.75} /> Ships instantly
          </button>
        </div>

        <div className="flex flex-wrap gap-1 border-b border-border mb-10">
          {siblings.map((s) => (
            <Link
              key={s.slug}
              to="/flowers/category/$slug"
              params={{ slug: s.slug }}
              className={`px-5 py-3 text-sm tracking-wider uppercase transition-colors border-b-2 -mb-px ${
                s.slug === slug ? "border-bordeaux text-bordeaux" : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {s.label}
            </Link>
          ))}
          <div className="ml-auto flex items-center text-xs text-muted-foreground py-3">
            <span>{items.length} pieces</span>
          </div>
        </div>

        {items.length === 0 ? (
          <p className="text-muted-foreground py-16 text-center">{colors.length ? "No pieces in that color yet — try clearing the color filter." : `New pieces arriving soon — check back for ${meta.label.toLowerCase()}.`}</p>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
            {items.map((p) => <ProductCard key={p.slug} p={p} />)}
          </div>
        )}

        <div className="text-center mt-16">
          <Link to="/flowers" className="inline-block border border-primary px-8 py-3 text-sm uppercase tracking-widest hover:bg-primary hover:text-primary-foreground transition-colors">
            Browse the full shop
          </Link>
        </div>
      </section>
      </main>
      <SiteFooter />
    </div>
  );
}
