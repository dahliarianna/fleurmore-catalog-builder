import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SmartImage } from "@/components/smart-image";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PageHeader } from "@/components/shop-data";
import { getCollections } from "@/lib/products.functions";
import { collectionFallback } from "@/lib/collection-copy";

export const Route = createFileRoute("/collections")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["shopify-collections"],
      queryFn: () => getCollections(),
    });
  },
  head: () => ({
    meta: [
      { title: "Wedding Floral Collections | Fleurmore" },
      { name: "description", content: "Explore the Fleurmore collections — curated wedding florals grouped by mood, updated straight from our studio catalog." },
      { property: "og:title", content: "Wedding Floral Collections | Fleurmore" },
      { property: "og:description", content: "Timeless. Playful. Dramatic." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  errorComponent: ({ error }) => (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <div role="alert" className="max-w-xl mx-auto px-6 py-32 text-center">
        <h1 className="serif text-3xl">We couldn’t load the collections</h1>
        <p className="text-sm text-muted-foreground mt-3">{error.message}</p>
      </div>
      <SiteFooter />
    </div>
  ),
  component: Collections,
});

function Collections() {
  const { data: collections } = useSuspenseQuery({
    queryKey: ["shopify-collections"],
    queryFn: () => getCollections(),
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <PageHeader
          eyebrow="The Collections"
          title="Timeless. Playful. Dramatic."
          sub="Full-suite floral design built around distinct wedding moods. Looking for a specific palette instead? Shop by color."
        />

        <section className="max-w-[1440px] mx-auto px-6 py-16">
          {collections.length === 0 ? (
            <p className="text-center text-muted-foreground">Collections are being curated — check back shortly.</p>
          ) : (
            <div className="grid md:grid-cols-3 gap-8">
              {collections.map((c) => {
                const fb = collectionFallback(c.handle);
                const desc = c.description || fb.desc;
                const img = c.image || fb.img;
                return (
                  <Link
                    key={c.handle}
                    to="/collections/$handle"
                    params={{ handle: c.handle }}
                    className="group block"
                    preload="intent"
                  >
                    <SmartImage
                      src={img}
                      alt={c.title}
                      width={900}
                      sizes="(max-width: 768px) 100vw, 33vw"
                      wrapperClassName="aspect-[4/5] mb-5"
                      className="group-hover:scale-105 transition-transform duration-700"
                    />
                    <h2 className="serif text-3xl group-hover:text-bordeaux transition-colors">{c.title}</h2>
                    {fb.tagline && <p className="serif text-lg text-muted-foreground mt-1">{fb.tagline}</p>}
                    {desc && <p className="text-sm text-muted-foreground mt-3 leading-relaxed">{desc}</p>}
                    <span className="mt-4 inline-block text-xs uppercase tracking-widest border-b border-primary pb-0.5">
                      Shop {c.title} →
                    </span>
                  </Link>
                );
              })}
            </div>
          )}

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
