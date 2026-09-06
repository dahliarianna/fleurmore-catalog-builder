import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAllProducts } from "@/lib/products.functions";
import { useAuth } from "@/hooks/useAuth";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ExternalLink, Lock, ChevronLeft, CalendarDays, Minus, Plus, Trash2 } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { useCartStore } from "@/stores/cartStore";
import { priceLow } from "@/components/shop-data";
import { useEventDate } from "@/components/event-date";
import { validateEventDate, PREORDER_WINDOW } from "@/lib/lead-time";
import { goToCheckout } from "@/lib/checkout-nav";
import { RentalTermsBand } from "@/components/rental-terms-band";
import { trackMetaEvent } from "@/components/meta-pixel";
import { gidToNumericId } from "@/lib/shopify";
import { metaPurchaseEventId } from "@/lib/meta-params";
import { markPendingCheckout } from "@/lib/pending-checkout";
import {
  extendedRentalFee,
  EXTENSION_LABEL,
  EXTENSION_SUMMARY_LABEL,
  EXTENSION_TOOLTIP,
  EXTENSION_PERCENT_LABEL,
} from "@/lib/rental-terms";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout | Fleurmore" },
      { name: "description", content: "Review your Fleurmore order, choose guest checkout or save it to an account, then pay securely." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const { items, getCheckoutUrl, isLoading, extendedRental, setExtendedRental, updateQuantity, removeItem, applyDiscountCode, discountCode } = useCartStore();
  const { date: eventDate, setOpen: setDateOpen, label: eventLabel } = useEventDate();
  const checkoutUrl = getCheckoutUrl();
  const { user } = useAuth();

  // Stocked gift bouquets ship immediately, so a bouquet-only cart never needs an event date.
  const { data: allProducts } = useQuery({
    queryKey: ["shopify-products"],
    queryFn: () => getAllProducts(),
  });
  const bouquetSlugs = new Set((allProducts ?? []).filter((p) => p.giftBouquet).map((p) => p.slug));
  const bouquetOnly = items.length > 0 && items.every((i) => bouquetSlugs.has(i.slug));
  // The event date is a rental-scheduling step: purchase-only carts skip it.
  const hasRental = items.some((i) => i.mode === "rent");

  // Strictest lead-time floor across the cart: any made-to-order line requires
  // a date 60+ days out; available-now-only carts keep the 14-day floor.
  const productBySlug = new Map((allProducts ?? []).map((p) => [p.slug, p]));
  const needsPreorderLead =
    !bouquetOnly &&
    items.some((i) => {
      const p = productBySlug.get(i.slug);
      if (p) return !p.giftBouquet && !p.shipsInstantly;
      // Catalog not loaded yet — fall back to the flag captured at add time;
      // unknown lines default to the stricter made-to-order floor.
      return i.shipsInstantly !== true;
    });
  const dateCheck = validateEventDate(
    eventDate,
    bouquetOnly ? undefined : { shipsInstantly: !needsPreorderLead },
  );
  // Only rental carts see (and are blocked by) the event date.
  const showEventDate = hasRental && !bouquetOnly;
  // A saved date that violates the cart's floor blocks checkout until fixed.
  const dateInvalid = showEventDate && !!eventDate && !dateCheck.ok;

  const rentalSubtotal = items.filter((i) => i.mode === "rent").reduce((s, i) => s + priceLow(i.price) * i.qty, 0);
  const buySubtotal = items.filter((i) => i.mode !== "rent").reduce((s, i) => s + priceLow(i.price) * i.qty, 0);
  const subtotal = rentalSubtotal + buySubtotal;
  const extension = extendedRental ? extendedRentalFee(rentalSubtotal) : 0;
  const total = subtotal + extension;
  const [promoInput, setPromoInput] = useState("");
  const [promoError, setPromoError] = useState<string | null>(null);
  const [promoApplying, setPromoApplying] = useState(false);

  const handleApplyPromo = async () => {
    const code = promoInput.trim();
    if (!code) return;
    setPromoApplying(true);
    setPromoError(null);
    const ok = await applyDiscountCode(code);
    setPromoApplying(false);
    if (!ok) setPromoError("Promo code couldn't be applied.");
  };


  const openCheckout = () => {
    if (!checkoutUrl || dateInvalid) return;
    let url = checkoutUrl;
    if (user?.email || discountCode) {
      try {
        const parsed = new URL(checkoutUrl);
        if (user?.email) parsed.searchParams.set("checkout[email]", user.email);
        if (discountCode) parsed.searchParams.set("discount", discountCode);
        url = parsed.toString();
      } catch {
        /* keep the original url */
      }
    }
    trackMetaEvent("InitiateCheckout", {
      value: total,
      currency: "USD",
      num_items: items.reduce((n, i) => n + i.qty, 0),
      content_ids: items.map((i) => gidToNumericId(i.variantId)),
      content_type: "product",
    });
    // Remember the handoff so the shopper can be returned to /receipt with the
    // real order number once Shopify's order webhook lands.
    markPendingCheckout(metaPurchaseEventId());
    goToCheckout(url);
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <SiteHeader />
        <main>
          <div className="max-w-2xl mx-auto px-6 py-24 text-center">
            <h1 className="serif text-5xl">Your cart is empty.</h1>
            <p className="text-muted-foreground mt-4">Add a few pieces before checking out.</p>
            <Link to="/flowers" className="inline-block mt-8 border border-primary px-8 py-3 text-sm uppercase tracking-widest hover:bg-primary hover:text-primary-foreground transition-colors">
              Shop florals
            </Link>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <div className="max-w-[720px] mx-auto px-4 py-8 sm:px-6 lg:py-12">
          <Link
            to="/flowers"
            className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-muted-foreground hover:text-bordeaux transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Continue shopping
          </Link>

          <h1 className="serif text-4xl mt-4 mb-6">Checkout</h1>

          {/* Rental terms — only shown for carts that include a rental line. */}
          {hasRental && <RentalTermsBand className="mb-6" />}

          {/* Order summary — placed after the rental terms so shoppers still see it first on mobile. */}
          <section className="rounded-2xl border border-border bg-card overflow-hidden mb-6" aria-label="Order summary">
            <div className="px-5 py-4 border-b border-border">
              <h2 className="serif text-xl">Order summary</h2>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {items.length} {items.length === 1 ? "item" : "items"} · Total ${total.toFixed(2)}
              </p>
            </div>

            <ul className="divide-y divide-border">
              {items.map((i) => (
                <li key={i.variantId} className="px-5 py-4 flex gap-4">
                  <img src={i.img} alt={i.name} className="w-20 h-24 object-cover bg-muted shrink-0" />
                  <div className="flex-1 min-w-0 py-0.5">
                    <div className="serif text-lg leading-relaxed">{i.name}</div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-2">
                      <span className="text-base text-muted-foreground leading-relaxed">
                        {i.mode === "buy" ? "Purchase" : "Rental"}
                      </span>
                      <div className="flex items-center gap-1.5" aria-label="Quantity">
                        <button
                          type="button"
                          onClick={() => updateQuantity(i.variantId, i.qty - 1)}
                          disabled={isLoading || i.qty <= 1}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-border bg-background text-foreground hover:bg-muted disabled:opacity-40 transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" strokeWidth={2} />
                        </button>
                        <span className="text-base font-medium w-5 text-center">{i.qty}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(i.variantId, i.qty + 1)}
                          disabled={isLoading}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-border bg-background text-foreground hover:bg-muted disabled:opacity-40 transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                        </button>
                        <span className="mx-1 h-4 w-px bg-border" />
                        <button
                          type="button"
                          onClick={() => removeItem(i.variantId)}
                          disabled={isLoading}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-border bg-background text-muted-foreground hover:text-bordeaux hover:bg-muted disabled:opacity-40 transition-colors"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="text-lg shrink-0 py-0.5">{i.price}</div>
                </li>
              ))}
            </ul>

            {/* Event date — placed right under the items so it sits next to the extended-rental option. */}
            {showEventDate && (
            <div className="px-5 py-3 border-y border-border bg-ivory/50">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <CalendarDays className="w-4 h-4 shrink-0 text-bordeaux" strokeWidth={1.8} />
                  <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Event date</span>
                  <span className="serif text-sm truncate">{eventLabel || "Not set yet"}</span>
                </div>
                <button
                  onClick={() => setDateOpen(true, { shipsInstantly: !needsPreorderLead })}
                  className="shrink-0 text-[11px] uppercase tracking-[0.16em] text-bordeaux hover:opacity-70 transition-opacity"
                >
                  {eventLabel ? "Change" : "Add date"}
                </button>
              </div>
              <p className={`mt-1.5 text-[11px] leading-relaxed ${dateCheck.error || dateCheck.instantOnly ? "text-bordeaux" : "text-muted-foreground"}`}>
                {dateCheck.error ?? dateCheck.note ?? `Made-to-order pieces take ${PREORDER_WINDOW} plus shipping. Add your event date to see your order-by deadline.`}
              </p>
            </div>
            )}


            <div className="px-5 py-4 space-y-3 border-t border-border text-sm">
              {rentalSubtotal > 0 && (
                <label className="flex items-start gap-3 rounded-xl bg-ivory/60 p-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={extendedRental}
                    onChange={(e) => setExtendedRental(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-bordeaux"
                  />
                  <span>
                    <span className="block leading-snug">{EXTENSION_LABEL}</span>
                    <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                      {EXTENSION_TOOLTIP}
                    </span>
                  </span>
                </label>
              )}
              {rentalSubtotal > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Rental fee</span>
                  <span>${rentalSubtotal.toFixed(2)}</span>
                </div>
              )}
              {buySubtotal > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Purchases</span>
                  <span>${buySubtotal.toFixed(2)}</span>
                </div>
              )}
              {extension > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">
                    {EXTENSION_SUMMARY_LABEL} ({EXTENSION_PERCENT_LABEL} of rental)
                  </span>
                  <span>${extension.toFixed(2)}</span>
                </div>
              )}
              {discountCode ? (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Promo code</span>
                  <span className="font-medium text-foreground uppercase tracking-wide">{discountCode}</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleApplyPromo()}
                    placeholder="Promo code"
                    className="flex-1 min-w-0 rounded-full border border-border bg-background px-4 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-bordeaux/30"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    disabled={promoApplying || !promoInput.trim()}
                    className="shrink-0 rounded-full border border-border bg-background px-4 py-2 text-sm font-medium uppercase tracking-wider text-foreground hover:bg-muted disabled:opacity-50 transition-colors"
                  >
                    {promoApplying ? "..." : "Apply"}
                  </button>
                </div>
              )}
              {promoError && (
                <p className="text-xs text-bordeaux">{promoError}</p>
              )}
              <div className="border-t border-border pt-3 flex items-center justify-between">
                <span className="text-foreground">Total</span>
                <span className="serif text-2xl">${total.toFixed(2)}</span>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Tax and shipping are calculated at checkout.
              </p>

              <button
                onClick={openCheckout}
                disabled={isLoading || !checkoutUrl || dateInvalid}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-bordeaux to-primary text-primary-foreground px-6 py-4 text-sm uppercase tracking-widest shadow-md hover:shadow-lg hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50"
              >
                <ExternalLink className="w-4 h-4" />
                {isLoading ? "Loading…" : dateInvalid ? "Update your event date" : "Checkout"}
              </button>
              {dateInvalid && (
                <p className="text-center text-xs leading-relaxed text-bordeaux">
                  Your saved event date is too soon for a made-to-order piece in your cart.{" "}
                  <button
                    type="button"
                    onClick={() => setDateOpen(true, { shipsInstantly: false })}
                    className="underline underline-offset-2 hover:opacity-70 transition-opacity"
                  >
                    Pick a later date
                  </button>
                </p>
              )}
              <p className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground">
                <Lock className="w-3 h-3" /> Secure checkout
                {user ? (
                  <span>
                    · Checking out as <span className="text-foreground">{user.email}</span>
                  </span>
                ) : (
                  <span>
                    · Checking out as guest ·{" "}
                    <Link
                      to="/auth"
                      search={{ redirect: "/checkout" }}
                      className="text-bordeaux underline underline-offset-2 hover:opacity-70"
                    >
                      Sign in to save this order
                    </Link>
                  </span>
                )}
              </p>
            </div>
          </section>
        </div>

      </main>
      <SiteFooter />
    </div>
  );
}
