import { useAuth } from "@/hooks/useAuth";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ExternalLink, Lock, ChevronLeft, User, CalendarDays } from "lucide-react";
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
  const { items, getCheckoutUrl, isLoading, extendedRental, setExtendedRental } = useCartStore();
  const { date: eventDate, setOpen: setDateOpen, label: eventLabel } = useEventDate();
  const dateCheck = validateEventDate(eventDate);
  const checkoutUrl = getCheckoutUrl();
  const { user } = useAuth();

  const rentalSubtotal = items.filter((i) => i.mode === "rent").reduce((s, i) => s + priceLow(i.price) * i.qty, 0);
  const buySubtotal = items.filter((i) => i.mode !== "rent").reduce((s, i) => s + priceLow(i.price) * i.qty, 0);
  const subtotal = rentalSubtotal + buySubtotal;
  const extension = extendedRental ? extendedRentalFee(rentalSubtotal) : 0;
  const total = subtotal + extension;

  const openCheckout = () => {
    if (!checkoutUrl) return;
    let url = checkoutUrl;
    if (user?.email) {
      try {
        const parsed = new URL(checkoutUrl);
        parsed.searchParams.set("checkout[email]", user.email);
        url = parsed.toString();
      } catch {
        /* keep the original url */
      }
    }
    trackMetaEvent("InitiateCheckout", {
      value: subtotal + (extendedRental ? extendedRentalFee(rentalSubtotal) : 0),
      currency: "USD",
      num_items: items.reduce((n, i) => n + i.qty, 0),
      content_ids: items.map((i) => gidToNumericId(i.productId)),
      content_type: "product",
    });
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

          {/* Order summary — placed first so it stays visible on mobile. */}
          <section className="rounded-2xl border border-border bg-card overflow-hidden mb-6" aria-label="Order summary">
            <div className="px-5 py-4 border-b border-border">
              <h2 className="serif text-xl">Order summary</h2>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {items.length} {items.length === 1 ? "item" : "items"} · Total ${total.toFixed(2)}
              </p>
            </div>

            {/* Event date — kept inside the summary so it never gets lost. */}
            <div className="px-5 py-3 border-b border-border bg-ivory/50">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <CalendarDays className="w-4 h-4 shrink-0 text-bordeaux" strokeWidth={1.8} />
                  <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Event date</span>
                  <span className="serif text-sm truncate">{eventLabel || "Not set yet"}</span>
                </div>
                <button
                  onClick={() => setDateOpen(true)}
                  className="shrink-0 text-[11px] uppercase tracking-[0.16em] text-bordeaux hover:opacity-70 transition-opacity"
                >
                  {eventLabel ? "Change" : "Add date"}
                </button>
              </div>
              <p className={`mt-1.5 text-[11px] leading-relaxed ${dateCheck.instantOnly ? "text-bordeaux" : "text-muted-foreground"}`}>
                {dateCheck.note ?? `Made-to-order pieces take ${PREORDER_WINDOW} plus shipping. Add your event date to see your order-by deadline.`}
              </p>
            </div>


            <ul className="divide-y divide-border">
              {items.map((i) => (
                <li key={i.variantId} className="px-5 py-3 flex gap-3">
                  <img src={i.img} alt={i.name} className="w-14 h-[4.5rem] object-cover bg-muted shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="serif text-sm leading-snug">{i.name}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {i.mode === "buy" ? "Purchase" : "Rental"} · Qty {i.qty}
                    </div>
                  </div>
                  <div className="text-sm shrink-0">{i.price}</div>
                </li>
              ))}
            </ul>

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
              <div className="border-t border-border pt-3 flex items-center justify-between">
                <span className="text-foreground">Total</span>
                <span className="serif text-2xl">${total.toFixed(2)}</span>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Tax and shipping are calculated at checkout.
              </p>

              <button
                onClick={openCheckout}
                disabled={isLoading || !checkoutUrl}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-bordeaux to-primary text-primary-foreground px-6 py-4 text-sm uppercase tracking-widest shadow-md hover:shadow-lg hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50"
              >
                <ExternalLink className="w-4 h-4" />
                {isLoading ? "Loading…" : "Checkout"}
              </button>
              <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                <Lock className="w-3 h-3" /> Secure checkout
              </p>
            </div>
          </section>

          <RentalTermsBand className="mb-4" />

          {/* Account / guest status */}
          <div className="mb-4 rounded-xl border border-border bg-ivory/60 px-4 py-3.5">
            {user ? (
              <div className="flex items-center gap-3 text-[13px]">
                <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-blush/60 text-bordeaux">
                  <User className="w-4 h-4" strokeWidth={1.8} />
                </div>
                <p className="text-muted-foreground">
                  Checking out as <span className="text-foreground">{user.email}</span>. This order will appear in your account.
                </p>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 text-[13px]">
                  <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-blush/60 text-bordeaux">
                    <User className="w-4 h-4" strokeWidth={1.8} />
                  </div>
                  <p className="text-muted-foreground">Checking out as guest.</p>
                </div>
                <Link
                  to="/auth"
                  search={{ redirect: "/checkout" }}
                  className="shrink-0 text-[11px] uppercase tracking-[0.16em] text-bordeaux hover:opacity-70"
                >
                  Sign in
                </Link>
              </div>
            )}
          </div>

          {/* Event date */}
          <div className="mb-8 rounded-xl border border-border bg-ivory/60 px-4 py-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-[13px]">
                <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-blush/60 text-bordeaux">
                  <CalendarDays className="w-4 h-4" strokeWidth={1.8} />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] tracking-[0.18em] uppercase text-muted-foreground">Event date</p>
                  <p className="serif text-base">{eventLabel || "Not set yet"}</p>
                </div>
              </div>
              <button
                onClick={() => setDateOpen(true)}
                className="shrink-0 rounded-full border border-border px-4 py-2 text-[11px] uppercase tracking-[0.16em] hover:border-bordeaux hover:text-bordeaux transition-colors"
              >
                {eventLabel ? "Change" : "Add date"}
              </button>
            </div>
            <p className={`mt-2 text-[12px] leading-relaxed ${dateCheck.instantOnly ? "text-bordeaux" : "text-muted-foreground"}`}>
              {dateCheck.note ?? `Made-to-order pieces take ${PREORDER_WINDOW} plus shipping. Add your event date to see your order-by deadline.`}
            </p>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
