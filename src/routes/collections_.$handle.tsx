import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PageHeader, ProductCard } from "@/components/shop-data";
import { getCollectionByHandle } from "@/lib/products.functions";
import { collectionFallback } from "@/lib/collection-copy";

const collectionQuery = (handle: string) => ({
  queryKey: ["shopify-collection", handle],
  queryFn: () => getCollectionByHandle({ data: { handle } }),
});

export const Route = createFileRoute("/collections_/$handle")({
  loader: async ({ context, params }) => {
    const collection = await context.queryClient.ensureQueryData(
      collectionQuery(params.handle),
    );
    if (!collection) throw notFound();
    return { title: collection.title, description: collection.description, image: collection.image };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Collection unavailable | Fleurmore" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const title = `${loaderData.title} Collection | Fleurmore`;
    const description =
      loaderData.description ||
      `Shop the ${loaderData.title} collection — Fleurmore wedding florals available to rent or buy.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(loaderData.image?.startsWith("https://")
          ? [
              { property: "og:image", content: loaderData.image },
              { name: "twitter:image", content: loaderData.image },
            ]
          : []),
      ],
    };
  },
  errorComponent: ({ error }) => (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <div role="alert" className="max-w-xl mx-auto px-6 py-32 text-center">
        <h1 className="serif text-3xl">We couldn’t load this collection</h1>
        <p className="text-sm text-muted-foreground mt-3">{error.message}</p>
      </div>
      <SiteFooter />
    </div>
  ),
  notFoundComponent: () => (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <div className="max-w-xl mx-auto px-6 py-32 text-center">
        <h1 className="serif text-3xl">Collection not found</h1>
        <Link to="/collections" className="mt-6 inline-block text-xs uppercase tracking-widest border-b border-primary pb-0.5">
          Back to collections
        </Link>
      </div>
      <SiteFooter />
    </div>
  ),
  component: CollectionDetail,
});

function CollectionDetail() {
  const { handle } = Route.useParams();
  const { data: collection } = useSuspenseQuery(collectionQuery(handle));
  if (!collection) return null;

  const fb = collectionFallback(collection.handle);
  const sub = collection.description || fb.desc || undefined;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <PageHeader eyebrow="Collection" title={collection.title} sub={sub} />

        <section className="max-w-[1440px] mx-auto px-6 py-12 lg:py-16">
          <div className="flex items-center justify-between gap-4 mb-8">
            <Link to="/collections" className="text-xs uppercase tracking-widest text-muted-foreground hover:text-bordeaux transition-colors">
              ← All collections
            </Link>
            <span className="text-xs uppercase tracking-widest text-muted-foreground">
              {collection.products.length} {collection.products.length === 1 ? "piece" : "pieces"}
            </span>
          </div>

          {collection.products.length === 0 ? (
            <div className="border border-border bg-ivory py-24 text-center">
              <p className="serif text-2xl">Pieces coming soon</p>
              <p className="text-sm text-muted-foreground mt-3">
                This collection is being curated in the studio. In the meantime, browse everything we make.
              </p>
              <Link to="/flowers" className="mt-6 inline-block border border-primary px-8 py-3 text-xs uppercase tracking-widest hover:bg-primary hover:text-primary-foreground transition-colors">
                Shop all florals
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
              {collection.products.map((p) => (
                <ProductCard key={p.slug} p={p} />
              ))}
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
