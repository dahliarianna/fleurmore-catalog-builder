import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PageHeader, ProductCard } from "@/components/shop-data";
import { useFavorites } from "@/components/favorites";
import { getAllProducts } from "@/lib/products.functions";

export const Route = createFileRoute("/favorites")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["shopify-products"],
      queryFn: () => getAllProducts(),
    });
  },
  head: () => ({
    meta: [
      { title: "Your Favorites | Fleurmore" },
      { name: "description", content: "The Fleurmore pieces you've saved for your wedding day." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: FavoritesPage,
});

function FavoritesPage() {
  const { favs } = useFavorites();
  const { data: products } = useSuspenseQuery({
    queryKey: ["shopify-products"],
    queryFn: () => getAllProducts(),
  });
  const items = products.filter((p) => favs.includes(p.slug));

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
      <PageHeader
        eyebrow="Your Favorites"
        title="A little love list."
        sub="Every piece you've saved lives here — build your set, then reserve when you're ready."
      />
      <section className="max-w-[1440px] mx-auto px-6 py-16">
        {items.length === 0 ? (
          <div className="text-center py-20">
            <p className="serif text-3xl mb-4">No favorites yet.</p>
            <p className="text-muted-foreground mb-8">Tap the heart on any piece to save it here.</p>
            <Link to="/flowers" className="inline-block border border-primary px-8 py-3 text-sm uppercase tracking-widest hover:bg-primary hover:text-primary-foreground transition-colors">
              Browse the shop
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
            {items.map((p) => <ProductCard key={p.slug} p={p} />)}
          </div>
        )}
      </section>
      </main>
      <SiteFooter />
    </div>
  );
}
