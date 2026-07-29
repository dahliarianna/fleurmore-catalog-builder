import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { Minus, Plus, ShoppingBag, Heart, Truck, RotateCcw, Flower2, Star, ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { products, ProductCard, galleryFor, buyPriceLabel } from "@/components/shop-data";
import { useCart } from "@/components/cart";
import { useFavorites } from "@/components/favorites";
import { EventDatePicker, useEventDate } from "@/components/event-date";
import { ZoomImage } from "@/components/zoom-image";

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
          { property: "og:image", content: loaderData.product.img },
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
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [tab, setTab] = useState<"details" | "care" | "shipping">("details");
  const { add } = useCart();
  const { isFav, toggle } = useFavorites();
  const [openSection, setOpenSection] = useState<"details" | "care" | "shipping" | null>("details");
  const fav = isFav(product.slug);
  const gallery = galleryFor(product);
  const related = products.filter((p) => p.cat === product.cat && p.slug !== product.slug).slice(0, 4);

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.history.back();
    } else {
      router.navigate({ to: "/flowers" });
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <div className="max-w-[1440px] mx-auto px-6 pt-8">
        <button
          onClick={handleBack}
          className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-foreground hover:text-bordeaux transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <div className="mt-4 text-xs uppercase tracking-widest text-muted-foreground">
          <Link to="/" className="hover:text-bordeaux">Home</Link>
          <span className="mx-2">/</span>
          <Link to="/flowers" className="hover:text-bordeaux">Flowers</Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">{product.name}</span>
        </div>
      </div>

      <section className="max-w-[1440px] mx-auto px-6 py-12 grid lg:grid-cols-2 gap-12 lg:gap-20">
        <div className="flex gap-4">
          <div className="hidden md:flex flex-col gap-3 w-20 shrink-0">
            {gallery.map((src, i) => (
              <button
                key={i}
                onClick={() => setActiveImg(i)}
                className={`aspect-square bg-muted overflow-hidden border-2 transition-colors ${i === activeImg ? "border-bordeaux" : "border-transparent hover:border-border"}`}
                aria-label={`View image ${i + 1}`}
              >
                <img src={src} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
          <div className="flex-1">
            <div className="relative aspect-[4/5] bg-muted overflow-hidden">
              <ZoomImage src={gallery[activeImg]} alt={product.name} />
              <span className="absolute top-4 left-4 bg-background/90 backdrop-blur px-3 py-1.5 text-[10px] tracking-widest uppercase pointer-events-none">{product.tag}</span>
              <button
                onClick={() => toggle(product.slug)}
                className="absolute top-4 right-4 w-10 h-10 grid place-items-center bg-background/90 backdrop-blur rounded-full hover:bg-background"
                aria-label={fav ? "Remove favorite" : "Add favorite"}
              >
                <Heart className={`w-4 h-4 ${fav ? "fill-bordeaux text-bordeaux" : ""}`} />
              </button>
            </div>
            <div className="md:hidden mt-3 flex gap-2 overflow-x-auto">
              {gallery.map((src, i) => (
                <button key={i} onClick={() => setActiveImg(i)} className={`w-16 h-16 shrink-0 bg-muted overflow-hidden border-2 ${i === activeImg ? "border-bordeaux" : "border-transparent"}`}>
                  <img src={src} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:pt-4">
          <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">{product.cat}</span>
          <h1 className="serif text-4xl lg:text-5xl mt-3">{product.name}</h1>
          <div className="flex items-center gap-3 mt-3 text-sm text-muted-foreground">
            <div className="flex gap-0.5">
              {[1,2,3,4,5].map((i) => <Star key={i} className="w-3.5 h-3.5 fill-bordeaux text-bordeaux" />)}
            </div>
            <span>4.9 (218 reviews)</span>
          </div>
          <p className="text-2xl serif text-muted-foreground mt-5">{product.price}</p>

          {product.blurb && <p className="mt-6 text-base leading-relaxed">{product.blurb}</p>}

          <div className="mt-8 space-y-4">
            <EventDatePicker />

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

            {date ? (
              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  onClick={() => add({ slug: product.slug, name: product.name, price: product.price, img: product.img }, qty, "rent")}
                  className="inline-flex flex-col items-center justify-center gap-0.5 border border-primary px-8 py-3.5 text-sm uppercase tracking-widest hover:bg-primary hover:text-primary-foreground transition-colors"
                >
                  <span className="inline-flex items-center gap-2"><ShoppingBag className="w-4 h-4" /> Rent this piece</span>
                  <span className="text-[10px] tracking-wider opacity-70 normal-case">{product.price} rental</span>
                </button>
                <button
                  onClick={() => add({ slug: product.slug, name: product.name, price: buyPriceLabel(product.price), img: product.img }, qty, "buy")}
                  className="inline-flex flex-col items-center justify-center gap-0.5 bg-bordeaux text-primary-foreground px-8 py-3.5 text-sm uppercase tracking-widest hover:opacity-90 transition-opacity"
                >
                  <span>Buy now</span>
                  <span className="text-[10px] tracking-wider opacity-80 normal-case">{buyPriceLabel(product.price)} to keep</span>
                </button>
              </div>
            ) : (
              <>
                <div className="grid sm:grid-cols-2 gap-3 opacity-60 pointer-events-none">
                  <div className="flex flex-col items-center justify-center gap-0.5 border border-primary px-8 py-3.5 text-sm uppercase tracking-widest">
                    <span>Rent</span>
                    <span className="text-[10px] tracking-wider opacity-70 normal-case">{product.price}</span>
                  </div>
                  <div className="flex flex-col items-center justify-center gap-0.5 border border-primary px-8 py-3.5 text-sm uppercase tracking-widest">
                    <span>Buy</span>
                    <span className="text-[10px] tracking-wider opacity-70 normal-case">{buyPriceLabel(product.price)}</span>
                  </div>
                </div>
                <button
                  onClick={() => openDateDialog(true)}
                  className="w-full bg-primary text-primary-foreground px-8 py-4 text-sm uppercase tracking-widest hover:opacity-90 transition-opacity"
                >
                  + Add Event Date to Reserve
                </button>
              </>
            )}

            <button

              onClick={() => toggle(product.slug)}
              className="w-full inline-flex items-center justify-center gap-2 border border-border px-6 py-3 text-xs uppercase tracking-widest hover:bg-muted transition-colors"
            >
              <Heart className={`w-4 h-4 ${fav ? "fill-bordeaux text-bordeaux" : ""}`} />
              {fav ? "Saved to favorites" : "Save to favorites"}
            </button>

          </div>

          <div className="mt-8 grid grid-cols-3 gap-4 border-t border-border pt-6 text-xs">
            <div className="flex flex-col items-start gap-2">
              <Truck className="w-4 h-4 text-bordeaux" />
              <div><div className="serif text-base">Ships nationwide</div><span className="text-muted-foreground">2 days before</span></div>
            </div>
            <div className="flex flex-col items-start gap-2">
              <RotateCcw className="w-4 h-4 text-bordeaux" />
              <div><div className="serif text-base">One box return</div><span className="text-muted-foreground">Prepaid label</span></div>
            </div>
            <div className="flex flex-col items-start gap-2">
              <Flower2 className="w-4 h-4 text-bordeaux" />
              <div><div className="serif text-base">Real florals</div><span className="text-muted-foreground">Rebloomed after</span></div>
            </div>
          </div>

          <div className="mt-10 border-t border-border pt-6">
            <div className="flex gap-6 text-xs uppercase tracking-widest border-b border-border">
              {(["details","care","shipping"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`pb-3 border-b-2 -mb-px ${tab === t ? "border-bordeaux text-bordeaux" : "border-transparent text-muted-foreground hover:text-foreground"}`}
                >
                  {t === "details" ? "Details" : t === "care" ? "Care" : "Shipping & Returns"}
                </button>
              ))}
            </div>
            <div className="pt-5 text-sm leading-relaxed">
              {tab === "details" && (
                <ul className="space-y-2">
                  {(product.details ?? []).map((d: string) => (
                    <li key={d} className="flex gap-3"><span className="text-bordeaux">•</span><span>{d}</span></li>
                  ))}
                </ul>
              )}
              {tab === "care" && (
                <p className="text-muted-foreground">
                  On arrival, gently mist the florals and store in a cool room away from direct sunlight until your ceremony.
                  Keep stems hydrated in the enclosed water tubes. After the wedding, place everything back in the original box —
                  we'll take care of the rest.
                </p>
              )}
              {tab === "shipping" && (
                <p className="text-muted-foreground">
                  Your order arrives via carbon-neutral express two days before your event date. When you're ready, drop the return
                  box at any carrier location using the prepaid label included. No trips to a florist, no last-minute stress.
                </p>
              )}
            </div>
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
