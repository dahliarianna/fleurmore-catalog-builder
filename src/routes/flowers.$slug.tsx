import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Truck, RotateCcw, Flower2, Heart, ArrowLeft, ChevronDown, Mail } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ProductCard, priceLow, StockBadge, formatPriceRange } from "@/components/shop-data";
import { useFavorites } from "@/components/favorites";

import { PolicyList, DamagePolicyList } from "@/components/policy";
import { AddToCollectionMenu } from "@/components/collections-store";
import { ProductGallery } from "@/components/product-gallery";
import { CompleteTheLook } from "@/components/complete-the-look";
import { ReserveFullSet } from "@/components/full-set-bundle";
import { getProductByHandle, getAllProducts } from "@/lib/products.functions";
import type { MappedProduct } from "@/lib/shopify";


export const Route = createFileRoute("/flowers/$slug")({
  loader: async ({ params, context }) => {
    const product = await context.queryClient.fetchQuery({
      queryKey: ["static-product", params.slug],
      queryFn: () => getProductByHandle({ data: { handle: params.slug } }),
    });
    if (!product) throw notFound();
    await context.queryClient.ensureQueryData({
      queryKey: ["static-products"],
      queryFn: () => getAllProducts(),
    });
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
  const { product } = Route.useLoaderData() as { product: MappedProduct };
  const router = useRouter();
  const { isFav, toggle } = useFavorites();
  const [openSection, setOpenSection] = useState<"details" | "shipping" | "policy" | "damage" | null>("details");
  const fav = isFav(product.slug);

  const { data: allProducts } = useSuspenseQuery({
    queryKey: ["static-products"],
    queryFn: () => getAllProducts(),
  });
  const related = allProducts.filter((p) => p.cat === product.cat && p.slug !== product.slug).slice(0, 4);

  const ctaRef = useRef<HTMLDivElement>(null);
  const [showStickyCta, setShowStickyCta] = useState(false);
  // Keep the intersection observer so the sticky bar still works
  const observerRef = useRef<IntersectionObserver | null>(null);
  if (typeof window !== "undefined") {
    // set up once after mount via ref
  }
  // We use a callback ref instead of useEffect to avoid the hook ordering issue
  const ctaCallbackRef = (el: HTMLDivElement | null) => {
    (ctaRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
    observerRef.current?.disconnect();
    if (!el) return;
    observerRef.current = new IntersectionObserver(
      ([entry]) => setShowStickyCta(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { threshold: 0 },
    );
    observerRef.current.observe(el);
  };

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.history.back();
    } else {
      router.navigate({ to: "/flowers" });
    }
  };

  const accordionSections = [
    {
      id: "details" as const,
      label: "Details",
      body: (
        <div className="space-y-4 text-sm leading-relaxed">
          <p className="text-muted-foreground">
            All of our arrangements are carefully hand-arranged. Exact floral placement, overall
            dimensions, and the natural flow of individual blooms may vary slightly from product
            imagery — a hallmark of artisanal floral design.
          </p>
          <p className="text-muted-foreground">Items may appear smaller in pictures than their actual size.</p>
          <ul className="space-y-2 pt-1">
            {product.sizeLabel && (
              <li className="flex gap-3"><span className="text-bordeaux">•</span><span>{product.sizeLabel}</span></li>
            )}
            <li className="flex gap-3">
              <span className="text-bordeaux">•</span>
              <span>{product.vaseIncluded ? "Vase included." : "Arrangement only — vase not included."}</span>
            </li>
            {(product.details ?? []).map((d: string) => (
              <li key={d} className="flex gap-3"><span className="text-bordeaux">•</span><span>{d}</span></li>
            ))}
          </ul>
          <p className="text-muted-foreground">
            Not your desired size?{" "}
            <Link to="/contact" className="text-bordeaux underline underline-offset-4 hover:no-underline">
              Contact our florist
            </Link>{" "}
            for a custom size.
          </p>
        </div>
      ),
    },
    {
      id: "shipping" as const,
      label: "Shipping & Returns",
      body: (
        <p className="text-sm leading-relaxed text-muted-foreground">
          Your order arrives before your event date, with tracking sent the moment it leaves our
          studio. Returns are simple: seal the same box, attach the prepaid label included inside,
          and drop it at any carrier location within three days of the wedding.
        </p>
      ),
    },
    {
      id: "policy" as const,
      label: "Changes & Cancellations",
      body: <PolicyList />,
    },
    {
      id: "damage" as const,
      label: "Damage & Returns",
      body: <DamagePolicyList />,
    },
  ];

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
          <ProductGallery
            gallery={product.gallery}
            name={product.name}
            tag={product.tag}
            fav={fav}
            onToggleFav={() => toggle(product.slug)}
          />

          <div className="lg:pt-4">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">{product.cat}</span>
              <StockBadge shipsInstantly={product.shipsInstantly} />
            </div>
            <h1 className="serif text-4xl lg:text-5xl mt-3">{product.name}</h1>
            <p className="text-2xl serif text-muted-foreground mt-3">
              {formatPriceRange(product.price, product.buyPrice)}
            </p>

            {product.blurb && <p className="mt-6 text-base leading-relaxed">{product.blurb}</p>}

            {/* CTA */}
            <div ref={ctaCallbackRef} className="mt-8 space-y-3">
              <Link
                to="/contact"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-bordeaux to-primary text-primary-foreground px-6 py-4 text-sm uppercase tracking-widest shadow-sm hover:shadow-lg hover:brightness-110 active:scale-[0.98] transition-all duration-300"
              >
                <Mail className="w-4 h-4" strokeWidth={1.5} />
                {product.canBuy ? "Enquire to rent or purchase" : "Enquire about this piece"}
              </Link>
              <p className="text-center text-[11px] tracking-[0.14em] uppercase text-muted-foreground">
                {product.shipsInstantly ? "Ready to ship" : "Made to order · 6–8 weeks lead time"}
              </p>

              <button
                onClick={() => toggle(product.slug)}
                className={`w-full inline-flex items-center justify-center gap-2 rounded-full border px-5 py-2.5 text-[11px] uppercase tracking-[0.16em] transition-colors ${
                  fav
                    ? "border-bordeaux text-bordeaux"
                    : "border-border hover:border-bordeaux hover:text-bordeaux"
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${fav ? "fill-bordeaux" : ""}`} />
                {fav ? "Saved to favorites" : "Save to favorites"}
              </button>

              <AddToCollectionMenu slugs={[product.slug]} className="w-full" />
            </div>

            {/* Trust badges */}
            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-border pt-6 text-xs">
              <div className="flex flex-col items-start gap-2">
                <Truck className="w-4 h-4 text-bordeaux" />
                <div>
                  <div className="serif text-base">Ships nationwide</div>
                  <span className="text-muted-foreground">Arrive before event</span>
                </div>
              </div>
              <div className="flex flex-col items-start gap-2">
                <RotateCcw className="w-4 h-4 text-bordeaux" />
                <div>
                  <div className="serif text-base">One box return</div>
                  <span className="text-muted-foreground">Prepaid label</span>
                </div>
              </div>
              <div className="flex flex-col items-start gap-2">
                <Flower2 className="w-4 h-4 text-bordeaux" />
                <div>
                  <div className="serif text-base">Faux florals</div>
                  <span className="text-muted-foreground">Rebloomed after</span>
                </div>
              </div>
            </div>

            {/* Accordion */}
            <div className="mt-10 border-t border-border">
              {accordionSections.map((s) => {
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

        <ReserveFullSet product={product} allProducts={allProducts} />
        <CompleteTheLook product={product} allProducts={allProducts} />

        {related.length > 0 && (
          <section className="max-w-[1440px] mx-auto px-6 py-20 border-t border-border">
            <h2 className="serif text-3xl mb-10">You might also love</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
              {related.map((p) => <ProductCard key={p.slug} p={p} />)}
            </div>
          </section>
        )}

        {/* Mobile sticky enquire bar */}
        <div
          className={`lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-background/95 backdrop-blur px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] transition-all duration-300 ${
            showStickyCta ? "translate-y-0 opacity-100" : "translate-y-full opacity-0 pointer-events-none"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="serif text-sm truncate">{product.name}</p>
              <p className="text-[11px] text-muted-foreground truncate">{formatPriceRange(product.price, product.buyPrice)}</p>
            </div>
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-bordeaux to-primary text-primary-foreground px-5 py-2.5 text-[11px] uppercase tracking-widest shadow-sm active:scale-[0.97] transition-transform"
            >
              <Mail className="w-3.5 h-3.5" strokeWidth={1.5} /> Enquire
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
