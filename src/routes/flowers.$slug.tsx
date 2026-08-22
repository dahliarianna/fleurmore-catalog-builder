import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Minus, Plus, ShoppingBag, Heart, Truck, RotateCcw, Flower2, Star, ArrowLeft, ChevronDown, CreditCard } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ProductCard, priceLow, StockBadge, formatPriceRange } from "@/components/shop-data";
import { useCartStore } from "@/stores/cartStore";
import { useFavorites } from "@/components/favorites";
import { EventDatePicker, useEventDate } from "@/components/event-date";
import { ctaCopy, ctaTooltip, validateEventDate } from "@/lib/lead-time";

import { PolicyList, DamagePolicyList, PurchaseReturnPolicyList } from "@/components/policy";
import { AddToCollectionMenu } from "@/components/collections-store";
import { ProductGallery } from "@/components/product-gallery";
import { CompleteTheLook } from "@/components/complete-the-look";
import { ReserveFullSet } from "@/components/full-set-bundle";
import { getProductByHandle, getAllProducts } from "@/lib/products.functions";
import { trackMetaEvent } from "@/components/meta-pixel";
import type { MappedProduct, MappedSellingPlan } from "@/lib/shopify";
import { gidToNumericId } from "@/lib/shopify";

function money(amount: number | undefined, currency = "USD") {
  if (amount === undefined || Number.isNaN(amount)) return "$0.00";
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
}




export const Route = createFileRoute("/flowers/$slug")({
  loader: async ({ params, context }) => {
    const product = await context.queryClient.fetchQuery({
      queryKey: ["shopify-product", params.slug],
      queryFn: () => getProductByHandle({ data: { handle: params.slug } }),
    });
    if (!product) throw notFound();
    await context.queryClient.ensureQueryData({
      queryKey: ["shopify-products"],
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
  const [qty, setQty] = useState(1);

  const rentPlans = product.rentSellingPlans ?? [];
  const buyPlans = product.buySellingPlans ?? [];
  const [selectedRentPlanId, setSelectedRentPlanId] = useState<string | undefined>(
    rentPlans.length === 1 ? rentPlans[0].id : undefined
  );
  const [selectedBuyPlanId, setSelectedBuyPlanId] = useState<string | undefined>(
    buyPlans.length === 1 ? buyPlans[0].id : undefined
  );

  const addItem = useCartStore((s) => s.addItem);
  const { date: eventDate } = useEventDate();
  const bouquet = product.giftBouquet;
  const cta = ctaCopy({ shipsInstantly: product.shipsInstantly, eventDate, giftBouquet: bouquet });
  const check = validateEventDate(eventDate);
  // Buttons are disabled until a date is set and valid for this product type.
  // Made-to-order needs 2 months out; available-now needs 2 weeks out.
  // Stocked gift bouquets ship immediately, so no date is required at all.
  const noDate = !bouquet && !eventDate;
  const canOrder =
    bouquet || (!noDate && check.ok && !(check.instantOnly && !product.shipsInstantly));
  const { isFav, toggle } = useFavorites();
  const [openSection, setOpenSection] = useState<"details" | "care" | "shipping" | "policy" | "damage" | "purchase-return" | null>("details");
  const fav = isFav(product.slug);
  const gallery = product.gallery;

  const { data: allProducts } = useSuspenseQuery({
    queryKey: ["shopify-products"],
    queryFn: () => getAllProducts(),
  });

  const related = allProducts.filter((p) => p.cat === product.cat && p.slug !== product.slug).slice(0, 4);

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

  const firedProductRef = useRef<string | null>(null);
  useEffect(() => {
    if (firedProductRef.current === product.id) return;
    firedProductRef.current = product.id;
    const timer = setTimeout(() => {
      trackMetaEvent("ViewContent", {
        content_ids: [gidToNumericId(product.rentVariantId || product.buyVariantId)],
        content_name: product.name,
        content_type: "product",
        value: priceLow(product.price),
        currency: "USD",
      });
    }, 120);
    return () => clearTimeout(timer);
  }, [product.id, product.name, product.price, product.rentVariantId, product.buyVariantId]);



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
          gallery={gallery}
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
          <div className="flex items-center gap-3 mt-3 text-sm text-muted-foreground">
            {/* <div className="flex gap-0.5">
              {[1,2,3,4,5].map((i) => <Star key={i} className="w-3.5 h-3.5 fill-bordeaux text-bordeaux" />)}
            </div> */}
            {/* <span>4.9 (218 reviews)</span> */}
          </div>
          <p className="text-2xl serif text-muted-foreground mt-3">
            {formatPriceRange(product.price, product.buyPrice)}
          </p>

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

            <div ref={ctaRef} className={`grid grid-cols-1 gap-3 ${product.canBuy && product.canRent ? "sm:grid-cols-2" : ""}`}>
              {product.canRent && (
              <button
                disabled={!canOrder}
                onClick={() => {
                  if (!canOrder) return;
                  trackMetaEvent("AddToCart", {
                    content_ids: [gidToNumericId(product.rentVariantId)],
                    content_name: product.name,
                    content_type: "product",
                    value: priceLow(product.price) * qty,
                    currency: "USD",
                    quantity: qty,
                  });
                  addItem({ variantId: product.rentVariantId, productId: product.rentVariantId, slug: product.slug, name: product.name, price: product.price, img: product.img, qty, mode: "rent", sellingPlanId: selectedRentPlanId, checkoutChargeAmount: rentPlans.find(p => p.id === selectedRentPlanId)?.checkoutChargeAmount, selectedOptions: [] });
                }}
                title={noDate ? "Select your event date first" : ctaTooltip(product.shipsInstantly, "rent")}
                className={`group inline-flex flex-col items-center justify-center gap-0.5 rounded-full px-6 py-3.5 text-sm uppercase tracking-widest shadow-sm active:scale-[0.98] transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none ${
                  product.canBuy
                    ? "border border-primary/60 bg-background hover:bg-primary hover:text-primary-foreground hover:shadow-md"
                    : "bg-gradient-to-r from-bordeaux to-primary text-primary-foreground hover:shadow-lg hover:brightness-110"
                }`}
              >
                <span className="inline-flex items-center gap-2"><ShoppingBag className="w-4 h-4 transition-transform group-hover:-translate-y-0.5" /> {cta.rentLabel}</span>
                <span className={`text-[10px] tracking-wider normal-case ${product.canBuy ? "opacity-70" : "opacity-80"}`}>{product.price} rental</span>
              </button>
              )}
              {product.canBuy && (
                <button
                  disabled={!canOrder}
                  onClick={() => {
                    if (!canOrder) return;
                    trackMetaEvent("AddToCart", {
                      content_ids: [gidToNumericId(product.buyVariantId)],
                      content_name: product.name,
                      content_type: "product",
                      value: priceLow(product.buyPrice) * qty,
                      currency: "USD",
                      quantity: qty,
                    });
                    addItem({ variantId: product.buyVariantId, productId: product.buyVariantId, slug: product.slug, name: product.name, price: product.buyPrice, img: product.img, qty, mode: "buy", sellingPlanId: selectedBuyPlanId, checkoutChargeAmount: buyPlans.find(p => p.id === selectedBuyPlanId)?.checkoutChargeAmount, selectedOptions: [] });
                  }}
                  title={noDate ? "Select your event date first" : ctaTooltip(product.shipsInstantly, "buy")}
                  className="group inline-flex flex-col items-center justify-center gap-0.5 rounded-full bg-gradient-to-r from-bordeaux to-primary text-primary-foreground px-6 py-3.5 text-sm uppercase tracking-widest shadow-sm hover:shadow-lg hover:brightness-110 active:scale-[0.98] transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
                >
                  <span>{cta.buyLabel}</span>
                  <span className="text-[10px] tracking-wider opacity-80 normal-case">{product.buyPrice} to keep</span>
                </button>
              )}
            </div>

            {(rentPlans.length > 0 || buyPlans.length > 0) && (
              <div className="rounded-2xl border border-border bg-ivory/60 px-4 py-3.5">
                <div className="flex items-center gap-2 mb-3">
                  <CreditCard className="w-3.5 h-3.5 text-bordeaux" strokeWidth={1.8} />
                  <span className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Payment option</span>
                </div>
                {rentPlans.length > 0 && product.canRent && (
                  <div className="mb-3">
                    {product.canBuy && (
                      <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-2">Rental payment</div>
                    )}
                    <div className="grid grid-cols-2 gap-2 rounded-full bg-background p-1 ring-1 ring-border">
                      <button
                        type="button"
                        onClick={() => setSelectedRentPlanId(undefined)}
                        aria-pressed={!selectedRentPlanId}
                        className={`rounded-full px-3 py-2 text-[11px] uppercase tracking-widest transition-all ${!selectedRentPlanId ? "bg-bordeaux text-primary-foreground shadow-sm" : "text-foreground/70 hover:text-bordeaux"}`}
                      >
                        Pay in full
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedRentPlanId(rentPlans[0].id)}
                        aria-pressed={Boolean(selectedRentPlanId)}
                        className={`rounded-full px-3 py-2 text-[11px] uppercase tracking-widest transition-all ${selectedRentPlanId ? "bg-bordeaux text-primary-foreground shadow-sm" : "text-foreground/70 hover:text-bordeaux"}`}
                      >
                        Split payment
                      </button>
                    </div>
                    {selectedRentPlanId && (
                      <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                        Pay {money(rentPlans.find(p => p.id === selectedRentPlanId)?.checkoutChargeAmount, product.currencyCode)} today. Remaining balance collected automatically.
                      </p>
                    )}
                  </div>
                )}
                {buyPlans.length > 0 && product.canBuy && (
                  <div>
                    {product.canRent && (
                      <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-2">Purchase payment</div>
                    )}
                    <div className="grid grid-cols-2 gap-2 rounded-full bg-background p-1 ring-1 ring-border">
                      <button
                        type="button"
                        onClick={() => setSelectedBuyPlanId(undefined)}
                        aria-pressed={!selectedBuyPlanId}
                        className={`rounded-full px-3 py-2 text-[11px] uppercase tracking-widest transition-all ${!selectedBuyPlanId ? "bg-bordeaux text-primary-foreground shadow-sm" : "text-foreground/70 hover:text-bordeaux"}`}
                      >
                        Pay in full
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedBuyPlanId(buyPlans[0].id)}
                        aria-pressed={Boolean(selectedBuyPlanId)}
                        className={`rounded-full px-3 py-2 text-[11px] uppercase tracking-widest transition-all ${selectedBuyPlanId ? "bg-bordeaux text-primary-foreground shadow-sm" : "text-foreground/70 hover:text-bordeaux"}`}
                      >
                        Split payment
                      </button>
                    </div>
                    {selectedBuyPlanId && (
                      <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                        Pay {money(buyPlans.find(p => p.id === selectedBuyPlanId)?.checkoutChargeAmount, product.currencyCode)} today. Remaining balance collected automatically.
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}




            <div className="space-y-1.5">
              {noDate && (
                <p className="text-[13px] leading-relaxed text-bordeaux font-medium">
                  Select your event date below to unlock ordering.
                </p>
              )}
              {!noDate && (
                <div className="space-y-1">
                  <p className="text-[13px] leading-relaxed text-muted-foreground">
                    {cta.line}
                    {cta.tooSoon && (
                      <>
                        {" "}
                        <Link to="/contact" className="text-bordeaux underline underline-offset-2">
                          Ask us about rush production
                        </Link>
                        .
                      </>
                    )}
                  </p>
                  {cta.secondaryLine && (
                    <p className="text-[13px] leading-relaxed text-bordeaux">
                      {cta.secondaryLine}
                      <>
                        {" "}
                        <Link to="/contact" className="underline underline-offset-2">
                          Contact our florist to check rush options
                        </Link>
                        .
                      </>
                    </p>
                  )}
                </div>
              )}
              {cta.urgency && (
                <p className="text-[11px] tracking-[0.14em] uppercase text-bordeaux">{cta.urgency}</p>
              )}
            </div>


            {!bouquet && <EventDatePicker />}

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

          <div className="mt-8 grid grid-cols-3 gap-4 border-t border-border pt-6 text-xs">
            <div className="flex flex-col items-start gap-2">
              <Truck className="w-4 h-4 text-bordeaux" />
              <div><div className="serif text-base">Ships nationwide</div><span className="text-muted-foreground">Arrive before event</span></div>
            </div>
            <div className="flex flex-col items-start gap-2">
              <RotateCcw className="w-4 h-4 text-bordeaux" />
              <div><div className="serif text-base">One box return</div><span className="text-muted-foreground">Prepaid label</span></div>
            </div>
            <div className="flex flex-col items-start gap-2">
              <Flower2 className="w-4 h-4 text-bordeaux" />
              <div><div className="serif text-base">Faux florals</div><span className="text-muted-foreground">Rebloomed after</span></div>
            </div>
          </div>

          <div className="mt-10 border-t border-border">
            {([
              {
                id: "details" as const,
                label: "Details",
                body: (
                  <div className="space-y-4 text-sm leading-relaxed">
                    {/* <p className="text-muted-foreground">
                      {product.blurb ?? `The ${product.name} is designed and hand-assembled to order.`} Handcrafted Variation Disclaimer: All of our arrangements are carefully hand-arranged. As a result, exact floral placement, overall arrangement dimensions, and the natural flow or curvature of individual blooms may vary slightly from the product imagery. These minor differences are a hallmark of artisanal floral design and ensure a natural, dynamic display.
                    </p> */}
                    <p className="text-muted-foreground">
Disclaimer: All of our arrangements are carefully hand-arranged. As a result, exact floral placement, overall arrangement dimensions, and the natural flow or curvature of individual blooms may vary slightly from the product imagery. These minor differences are a hallmark of artisanal floral design and ensure a natural, dynamic display.
                    </p>
                    <p className="text-muted-foreground">

                    Items may appear smaller in pictures than their actual size.
                     </p>
                    <ul className="space-y-2 pt-1">
                      {product.sizeLabel && (
                        <li className="flex gap-3"><span className="text-bordeaux">•</span><span>{product.sizeLabel}</span></li>
                      )}
                      {product.vaseIncluded && (
                        <li className="flex gap-3"><span className="text-bordeaux">•</span><span>Vase included.</span></li>
                      )}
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
              // {
              //   id: "care" as const,
              //   label: "Care",
              //   body: (
              //     <p className="text-sm leading-relaxed text-muted-foreground">
              //       On arrival, unbox within 24 hours and let the florals rest upright.
              //       Fluff the outer petals gently with your fingers to restore volume after transit. After the event, place everything back in the original box exactly as it arrived —
              //       no cleaning, trimming or repacking needed on your end.
              //     </p>
              //   ),
              // },
              {
                id: "shipping" as const,
                label: "Shipping & Returns",
                body: (
                  <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
                    <p>
                      {product.canRent
                        ? "Rentals arrive three days before your event date. Purchases ship within 5–7 business days and arrive in a lined keepsake box about a week before your date."
                        : "This piece is yours to keep. It ships within 5–7 business days and arrives in a lined keepsake box about a week before your date."}
                    </p>
                    {product.canRent && (
                      <p>
                        Renting? Your order ships with a prepaid return label. Put everything back in the same crate and
                        drop it at any FedEx location on the next business day after your event. A $25 per day late fee
                        applies to orders not initiated on the return date.
                      </p>
                    )}
                  </div>
                ),
              },
              {
                id: "policy" as const,
                label: "Changes & Cancellations",
                body: (
                  <PolicyList />
                ),
              },
              {
                id: "damage" as const,
                label: "Damage & Returns",
                body: (
                  <DamagePolicyList />
                ),
              },
              {
                id: "purchase-return" as const,
                label: "Purchase Returns",
                body: (
                  <PurchaseReturnPolicyList />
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


      <div
        className={`lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-background/95 backdrop-blur px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] transition-all duration-300 ${
          showStickyCta ? "translate-y-0 opacity-100" : "translate-y-full opacity-0 pointer-events-none"
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="serif text-sm truncate">{product.name}</p>
            <p className="text-[11px] text-muted-foreground truncate">{cta.urgency ?? cta.line}</p>
          </div>
          {product.canRent && (
          <button
            disabled={!canOrder}
            onClick={() => {
              if (!canOrder) return;
              trackMetaEvent("AddToCart", {
                content_ids: [gidToNumericId(product.rentVariantId)],
                content_name: product.name,
                content_type: "product",
                value: priceLow(product.price) * qty,
                currency: "USD",
                quantity: qty,
              });
              addItem({ variantId: product.rentVariantId, productId: product.rentVariantId, slug: product.slug, name: product.name, price: product.price, img: product.img, qty, mode: "rent", selectedOptions: [] });
            }}
            title={noDate ? "Select your event date first" : ctaTooltip(product.shipsInstantly, "rent")}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-[11px] uppercase tracking-widest active:scale-[0.97] transition-transform disabled:opacity-40 disabled:cursor-not-allowed ${
              product.canBuy
                ? "border border-primary/60"
                : "bg-gradient-to-r from-bordeaux to-primary text-primary-foreground shadow-sm"
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" /> {noDate ? "Select date" : cta.rentShort}
          </button>
          )}
          {product.canBuy && (
            <button
              disabled={!canOrder}
              onClick={() => {
                if (!canOrder) return;
                trackMetaEvent("AddToCart", {
                  content_ids: [gidToNumericId(product.buyVariantId)],
                  content_name: product.name,
                  content_type: "product",
                  value: priceLow(product.buyPrice) * qty,
                  currency: "USD",
                  quantity: qty,
                });
                addItem({ variantId: product.buyVariantId, productId: product.buyVariantId, slug: product.slug, name: product.name, price: product.buyPrice, img: product.img, qty, mode: "buy", selectedOptions: [] });
              }}
              title={noDate ? "Select your event date first" : ctaTooltip(product.shipsInstantly, "buy")}
              className="rounded-full bg-gradient-to-r from-bordeaux to-primary text-primary-foreground px-4 py-2.5 text-[11px] uppercase tracking-widest shadow-sm active:scale-[0.97] transition-transform disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {noDate ? "Select date" : cta.buyShort}
            </button>
          )}

        </div>
      </div>

      </main>

      <SiteFooter />
    </div>
  );
}
