import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { products, ProductCard } from "@/components/shop-data";
import { useCart } from "@/components/cart";

export const Route = createFileRoute("/flowers/$slug")({
  loader: ({ params }) => {
    const product = products.find((p) => p.slug === params.slug);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.product.name} | Fleurmore` },
          { name: "description", content: loaderData.product.blurb ?? "Rent designer wedding florals from Fleurmore." },
          { property: "og:title", content: `${loaderData.product.name} | Fleurmore` },
          { property: "og:description", content: loaderData.product.blurb ?? "" },
        ]
      : [{ title: "Not found | Fleurmore" }, { name: "robots", content: "noindex" }],
  }),
  notFoundComponent: ProductNotFound,
  errorComponent: ({ error, reset }) => (
    <div className="min-h-screen grid place-items-center p-8 text-center">
      <div>
        <h1 className="serif text-3xl mb-3">Something went wrong</h1>
        <p className="text-muted-foreground mb-6">{error.message}</p>
        <button onClick={reset} className="border border-primary px-6 py-2 text-sm uppercase tracking-widest">Try again</button>
      </div>
    </div>
  ),
  component: ProductPage,
});

function ProductNotFound() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <div className="max-w-3xl mx-auto px-6 py-32 text-center">
        <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">404</span>
        <h1 className="serif text-5xl mt-4">We couldn't find that piece.</h1>
        <p className="text-muted-foreground mt-4">It may have been renamed or retired for the season.</p>
        <Link to="/flowers" className="inline-block mt-8 border border-primary px-8 py-3 text-sm uppercase tracking-widest hover:bg-primary hover:text-primary-foreground transition-colors">
          Back to the shop
        </Link>
      </div>
      <SiteFooter />
    </div>
  );
}

function ProductPage() {
  const { product } = Route.useLoaderData();
  const [qty, setQty] = useState(1);
  const { add } = useCart();
  const related = products.filter((p) => p.cat === product.cat && p.slug !== product.slug).slice(0, 4);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <div className="max-w-[1440px] mx-auto px-6 pt-8 text-xs uppercase tracking-widest text-muted-foreground">
        <Link to="/" className="hover:text-bordeaux">Home</Link>
        <span className="mx-2">/</span>
        <Link to="/flowers" className="hover:text-bordeaux">Flowers</Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{product.name}</span>
      </div>

      <section className="max-w-[1440px] mx-auto px-6 py-12 grid lg:grid-cols-2 gap-12 lg:gap-20">
        <div className="relative aspect-[4/5] bg-muted overflow-hidden">
          <img src={product.img} alt={product.name} className="w-full h-full object-cover" />
          <span className="absolute top-4 left-4 bg-background/90 backdrop-blur px-3 py-1.5 text-[10px] tracking-widest uppercase">{product.tag}</span>
        </div>

        <div className="lg:pt-8">
          <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">{product.cat}</span>
          <h1 className="serif text-4xl lg:text-5xl mt-3">{product.name}</h1>
          <p className="text-2xl serif text-muted-foreground mt-4">{product.price}</p>

          {product.blurb && <p className="mt-8 text-base leading-relaxed">{product.blurb}</p>}

          {product.details && (
            <ul className="mt-8 space-y-2 border-t border-border pt-6">
              {product.details.map((d: string) => (
                <li key={d} className="flex gap-3 text-sm">
                  <span className="text-bordeaux">•</span>
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-10 space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-[11px] tracking-[0.24em] uppercase text-muted-foreground">Quantity</span>
              <div className="inline-flex items-center border border-primary">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-10 h-11 grid place-items-center hover:bg-muted" aria-label="Decrease quantity"><Minus className="w-3.5 h-3.5" /></button>
                <input
                  type="number"
                  min={1}
                  value={qty}
                  onChange={(e) => setQty(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-14 h-11 text-center bg-transparent outline-none text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                <button onClick={() => setQty(qty + 1)} className="w-10 h-11 grid place-items-center hover:bg-muted" aria-label="Increase quantity"><Plus className="w-3.5 h-3.5" /></button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => add({ slug: product.slug, name: product.name, price: product.price, img: product.img }, qty)}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-bordeaux text-primary-foreground px-8 py-4 text-sm uppercase tracking-widest hover:opacity-90 transition-opacity"
              >
                <ShoppingBag className="w-4 h-4" /> Add to Cart
              </button>
              <Link to="/how-it-works" className="flex-1 text-center border border-primary px-8 py-4 text-sm uppercase tracking-widest hover:bg-primary hover:text-primary-foreground transition-colors">
                How rental works
              </Link>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-3 gap-6 border-t border-border pt-8 text-xs uppercase tracking-widest text-muted-foreground">
            <div><div className="text-foreground serif normal-case tracking-normal text-base mb-1">Ships nationwide</div>2 days before</div>
            <div><div className="text-foreground serif normal-case tracking-normal text-base mb-1">One box return</div>Prepaid label</div>
            <div><div className="text-foreground serif normal-case tracking-normal text-base mb-1">Real florals</div>Rebloomed after</div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="max-w-[1440px] mx-auto px-6 py-20 border-t border-border">
          <h2 className="serif text-3xl mb-10">You might also love</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
            {related.map((p) => <ProductCard key={p.slug} p={p} />)}
          </div>
        </section>
      )}

      <SiteFooter />
    </div>
  );
}
