import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Minus, Plus, ShoppingBag, Heart, Truck, RotateCcw, Flower2, Star, ArrowLeft, ChevronDown } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { products, ProductCard, galleryFor, buyPriceLabel, priceLow } from "@/components/shop-data";
import { useCart } from "@/components/cart";
import { useFavorites } from "@/components/favorites";
import { EventDatePicker } from "@/components/event-date";
import { ZoomImage } from "@/components/zoom-image";

export const Route = createFileRoute("/flowers/$slug")({
  loader: ({ params }) => {
    const product = products.find((p) => p.slug === params.slug);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData, params }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.product.name} | Fleurmore` },
          { name: "description", content: loaderData.product.blurb ?? "Rent designer wedding florals from Fleurmore." },
          { property: "og:title", content: `${loaderData.product.name} | Fleurmore` },
          { property: "og:description", content: loaderData.product.blurb ?? "" },
          { property: "og:image", content: loaderData.product.img },
          { property: "og:type", content: "product" },
          { property: "og:url", content: `https://fleurmore.com/flowers/${params.slug}` },
        ]
      : [{ title: "Not found | Fleurmore" }, { name: "robots", content: "noindex" }],
    links: loaderData
      ? [{ rel: "canonical", href: `https://fleurmore.com/flowers/${params.slug}` }]
      : [],
    scripts: loaderData
      ? [
          {
            type: "application/ld+json",
            children: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Product",
                  name: loaderData.product.name,
                  image: [loaderData.product.img],
                  description:
                    loaderData.product.blurb ?? `Rent the ${loaderData.product.name} from Fleurmore.`,
                  category: loaderData.product.cat,
                  brand: { "@type": "Brand", name: "Fleurmore" },
                  offers: {
                    "@type": "Offer",
                    priceCurrency: "USD",
                    price: String(priceLow(loaderData.product.price)),
                    availability: "https://schema.org/InStock",
                    url: `https://fleurmore.com/flowers/${params.slug}`,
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
                      name: loaderData.product.name,
                      item: `https://fleurmore.com/flowers/${params.slug}`,
                    },
                  ],
                },
              ],
            }),
          },
        ]
      : [],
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
      <main>
      <div className="max-w-3xl mx-auto px-6 py-32 text-center">
        <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">404</span>
        <h1 className="serif text-5xl mt-4">We couldn't find that piece.</h1>
        <p className="text-muted-foreground mt-4">It may have been renamed or retired for the season.</p>
        <Link to="/flowers" className="inline-block mt-8 border border-primary px-8 py-3 text-sm uppercase tracking-widest hover:bg-primary hover:text-primary-foreground transition-colors">
          Back to the shop
        </Link>
      </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function ProductPage() {
  const { product } = Route.useLoaderData();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  
  const { add } = useCart();
  const { isFav, toggle } = useFavorites();
  const [openSection, setOpenSection] = useState<"details" | "care" | "shipping" | null>("details");
  const fav = isFav(product.slug);
  const gallery = galleryFor(product);
  const related = products.filter((p) => p.cat === product.cat && p.slug !== product.slug).slice(0, 4);

  const ctaRef = useRef<HTMLDivElement>(null);
  const [showStickyCta, setShowStickyCta] = useState(false);
  useEffect(() => {
    const el = ctaRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setShowStickyCta(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [product.slug]);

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
      <main>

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
            <div className="relative aspect-[4/5] bg-ivory overflow-hidden p-2 ring-1 ring-border">
              <div className="relative w-full h-full overflow-hidden bg-muted">
                <ZoomImage src={gallery[activeImg]} alt={product.name} />
              </div>
              <span className="pointer-events-none absolute top-0 left-0 w-6 h-6 border-t border-l border-bordeaux/50" />
              <span className="pointer-events-none absolute top-0 right-0 w-6 h-6 border-t border-r border-bordeaux/50" />
              <span className="pointer-events-none absolute bottom-0 left-0 w-6 h-6 border-b border-l border-bordeaux/50" />
              <span className="pointer-events-none absolute bottom-0 right-0 w-6 h-6 border-b border-r border-bordeaux/50" />
              <span className="absolute top-5 left-5 bg-background/90 backdrop-blur px-3 py-1.5 text-[10px] tracking-widest uppercase pointer-events-none">{product.tag}</span>
              <button
                onClick={() => toggle(product.slug)}
                className="absolute top-5 right-5 w-10 h-10 grid place-items-center bg-background/90 backdrop-blur rounded-full hover:bg-background"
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
            <div className="flex items-center justify-between gap-4 sm:justify-start">
              <span className="text-[11px] tracking-[0.24em] uppercase text-muted-foreground">Quantity</span>
              <div className="inline-flex items-center gap-1 rounded-full border border-border bg-ivory/70 p-1 shadow-sm">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  disabled={qty <= 1}
                  className="w-9 h-9 grid place-items-center rounded-full text-foreground/80 transition-colors hover:bg-background hover:text-bordeaux disabled:opacity-30 disabled:hover:bg-transparent"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" strokeWidth={1.75} />
                </button>
                <input
                  type="number"
                  aria-label="Quantity"
                  min={1}
                  value={qty}
                  onChange={(e) => setQty(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-10 h-9 text-center bg-transparent outline-none text-sm tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                <button
                  onClick={() => setQty(qty + 1)}
                  className="w-9 h-9 grid place-items-center rounded-full text-foreground/80 transition-colors hover:bg-background hover:text-bordeaux"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
                </button>
              </div>
            </div>

            <div ref={ctaRef} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => add({ slug: product.slug, name: product.name, price: product.price, img: product.img }, qty, "rent")}
                className="group inline-flex flex-col items-center justify-center gap-0.5 rounded-full border border-primary/60 bg-background px-6 py-3.5 text-sm uppercase tracking-widest shadow-sm hover:bg-primary hover:text-primary-foreground hover:shadow-md active:scale-[0.98] transition-all duration-300"
              >
                <span className="inline-flex items-center gap-2"><ShoppingBag className="w-4 h-4 transition-transform group-hover:-translate-y-0.5" /> Rent this piece</span>
                <span className="text-[10px] tracking-wider opacity-70 normal-case">{product.price} rental</span>
              </button>
              <button
                onClick={() => add({ slug: product.slug, name: product.name, price: buyPriceLabel(product.price), img: product.img }, qty, "buy")}
                className="group inline-flex flex-col items-center justify-center gap-0.5 rounded-full bg-gradient-to-r from-bordeaux to-primary text-primary-foreground px-6 py-3.5 text-sm uppercase tracking-widest shadow-sm hover:shadow-lg hover:brightness-110 active:scale-[0.98] transition-all duration-300"
              >
                <span>Buy now</span>
                <span className="text-[10px] tracking-wider opacity-80 normal-case">{buyPriceLabel(product.price)} to keep</span>
              </button>
            </div>


            <EventDatePicker />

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

          <div className="mt-10 border-t border-border">
            {([
              {
                id: "details" as const,
                label: "Details",
                body: (
                  <div className="space-y-4 text-sm leading-relaxed">
                    <p className="text-muted-foreground">
                      {product.blurb ?? `The ${product.name} is designed in our studio and hand-assembled to order.`} Every stem is
                      individually wired and wrapped so the silhouette holds its shape from the first look through the last dance —
                      no drooping, no wilting, no water tubes dripping down your dress.
                    </p>
                    <p className="text-muted-foreground">
                      Because this piece is part of our rental collection, it is inspected, steamed and re-shaped between every
                      wedding. Colors read true to the photographs in daylight and under warm reception lighting, and our designers
                      can adjust ribbon tone or stem wrap at no cost when you tell us your palette.
                    </p>
                    {(product.details ?? []).length > 0 && (
                      <ul className="space-y-2 pt-1">
                        {(product.details ?? []).map((d: string) => (
                          <li key={d} className="flex gap-3"><span className="text-bordeaux">•</span><span>{d}</span></li>
                        ))}
                      </ul>
                    )}
                  </div>
                ),
              },
              {
                id: "care" as const,
                label: "Care",
                body: (
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    On arrival, unbox within 24 hours and let the florals rest upright in a cool room away from direct sunlight.
                    Fluff the outer petals gently with your fingers to restore volume after transit. Avoid perfume, hairspray and
                    steam near the blooms. After the wedding, place everything back in the original box exactly as it arrived —
                    no cleaning, trimming or repacking needed on your end.
                  </p>
                ),
              },
              {
                id: "shipping" as const,
                label: "Shipping & Returns",
                body: (
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Your order arrives via carbon-neutral express two days before your event date, with tracking sent the moment it
                    leaves our studio. Returns are just as simple: seal the same box, attach the prepaid label included inside, and
                    drop it at any carrier location within three days of the wedding. Nothing to print, no trips to a florist.
                  </p>
                ),
              },
            ]).map((s) => {
              const isOpen = openSection === s.id;
              return (
                <div key={s.id} className="border-b border-border">
                  <button
                    onClick={() => setOpenSection(isOpen ? null : s.id)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-4 py-4 text-left text-xs uppercase tracking-widest hover:text-bordeaux transition-colors"
                  >
                    {s.label}
                    <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? "rotate-180 text-bordeaux" : ""}`} />
                  </button>
                  {isOpen && <div className="pb-5">{s.body}</div>}
                </div>
              );
            })}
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

      <div
        className={`lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-background/95 backdrop-blur px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] transition-all duration-300 ${
          showStickyCta ? "translate-y-0 opacity-100" : "translate-y-full opacity-0 pointer-events-none"
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="serif text-sm truncate">{product.name}</p>
            <p className="text-[11px] text-muted-foreground">{product.price} rental · {buyPriceLabel(product.price)} to keep</p>
          </div>
          <button
            onClick={() => add({ slug: product.slug, name: product.name, price: product.price, img: product.img }, qty, "rent")}
            className="inline-flex items-center gap-1.5 rounded-full border border-primary/60 px-4 py-2.5 text-[11px] uppercase tracking-widest active:scale-[0.97] transition-transform"
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Rent
          </button>
          <button
            onClick={() => add({ slug: product.slug, name: product.name, price: buyPriceLabel(product.price), img: product.img }, qty, "buy")}
            className="rounded-full bg-gradient-to-r from-bordeaux to-primary text-primary-foreground px-4 py-2.5 text-[11px] uppercase tracking-widest shadow-sm active:scale-[0.97] transition-transform"
          >
            Buy Now
          </button>
        </div>
      </div>

      </main>

      <SiteFooter />
    </div>
  );
}
