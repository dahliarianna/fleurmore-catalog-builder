import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PageHeader } from "@/components/shop-data";
import { colorFamilies, countByFamily } from "@/lib/colors";
import { getAllProducts } from "@/lib/products.functions";

export const Route = createFileRoute("/shop-by-color")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["shopify-products"],
      queryFn: () => getAllProducts(),
    });
  },
  head: () => ({
    meta: [
      { title: "Shop Wedding Flowers by Color | Fleurmore" },
      { name: "description", content: "Find your wedding palette. Shop Fleurmore rental florals by color — ivory, blush, burgundy, blue, sage, sunset and more." },
      { property: "og:title", content: "Shop by Color | Fleurmore" },
      { property: "og:description", content: "Rent wedding florals in the exact palette you've been pinning." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ShopByColor,
});

function ShopByColor() {
  const { data: products } = useSuspenseQuery({
    queryKey: ["shopify-products"],
    queryFn: () => getAllProducts(),
  });
  const counts = countByFamily(products);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
      <PageHeader
        eyebrow="Shop by Color"
        title="Your palette is the plan."
        sub="Every Fleurmore piece is tagged with its colorway. Start with the color story you love — we'll build the rest of the wedding around it."
      />
      <section className="max-w-[1440px] mx-auto px-6 py-16 grid md:grid-cols-2 lg:grid-cols-4 gap-8">
        {colorFamilies.map((f) => (
          <Link to="/flowers" search={{ color: f.key }} key={f.key} className="group block">
            <div className="relative aspect-[4/3] overflow-hidden mb-4 ring-1 ring-border grid grid-cols-2">
              {f.swatches.map((s) => (
                <span key={s} className="block w-full h-full transition-transform duration-700 group-hover:scale-105" style={{ backgroundColor: s }} />
              ))}
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="serif text-2xl group-hover:text-bordeaux transition-colors">{f.label}</h2>
              <span className="text-xs uppercase tracking-widest text-muted-foreground shrink-0">{counts[f.key] ?? 0} pieces</span>
            </div>
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{f.desc}</p>
          </Link>
        ))}
      </section>

      <section className="bg-primary text-primary-foreground">
        <div className="max-w-[1440px] mx-auto px-6 py-16 text-center">
          <h2 className="serif text-3xl lg:text-4xl mb-4">Can't find your exact palette?</h2>
          <p className="text-primary-foreground/70 max-w-xl mx-auto mb-6">Send us your mood board and we'll build a custom set from any Fleurmore stem in the catalog.</p>
          <Link to="/contact" className="inline-block bg-blush text-primary px-8 py-3 text-sm uppercase tracking-widest hover:bg-background transition-colors">Request a custom palette</Link>
        </div>
      </section>
      </main>
      <SiteFooter />
    </div>
  );
}
