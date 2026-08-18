import { useAuth } from "@/hooks/useAuth";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ShoppingBag, ExternalLink, Lock } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { useCartStore } from "@/stores/cartStore";
import { priceLow } from "@/components/shop-data";
import { useEventDate } from "@/components/event-date";
import { validateEventDate, PREORDER_WINDOW } from "@/lib/lead-time";
import { PolicyDisclosure } from "@/components/policy";
import { depositFor, DEPOSIT_PERCENT_LABEL, DEPOSIT_EXPLAINER } from "@/lib/deposit";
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

  // Prefill the shopper's email on Shopify's checkout so their order matches their account.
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
      value: subtotal + shipping + deposit + (extendedRental ? extendedRentalFee(rentalSubtotal) : 0),
      currency: "USD",
      num_items: items.reduce((n, i) => n + i.qty, 0),
      content_ids: items.map((i) => gidToNumericId(i.productId)),
      content_type: "product",
    });
    goToCheckout(url);
  };
  const rentalSubtotal = items.filter((i) => i.mode === "rent").reduce((s, i) => s + priceLow(i.price) * i.qty, 0);
  const buySubtotal = items.filter((i) => i.mode !== "rent").reduce((s, i) => s + priceLow(i.price) * i.qty, 0);
  const subtotal = rentalSubtotal + buySubtotal;
  const shipping = items.length ? 45 : 0;
  const deposit = depositFor(rentalSubtotal);
  const extension = extendedRental ? extendedRentalFee(rentalSubtotal) : 0;
  const total = subtotal + shipping + deposit + extension;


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
        <div className="max-w-[1200px] mx-auto px-6 py-12">
          <div className="text-xs uppercase tracking-widest text-muted-foreground mb-8">
            <Link to="/" className="hover:text-bordeaux">Home</Link>
            <span className="mx-2">/</span>
            <Link to="/flowers" className="hover:text-bordeaux">Flowers</Link>
            <span className="mx-2">/</span>
            <span className="text-foreground">Checkout</span>
          </div>

          <RentalTermsBand className="mb-8" />

          <h1 className="serif text-5xl mb-6">Checkout</h1>

          {user ? (
            <div className="mb-10 rounded-xl border border-border bg-ivory/60 px-5 py-4 text-[13px] text-muted-foreground">
              Checking out as <span className="text-foreground">{user.email}</span> — this order will
              appear in your account with production and shipping updates.
            </div>
          ) : (
            <div className="mb-10 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-ivory/60 p-5">
                <p className="text-[10px] tracking-[0.22em] uppercase text-muted-foreground">Continue as guest</p>
                <p className="serif text-xl mt-1.5">No account needed</p>
                <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                  Just add your email at checkout and you can look up your order any time on our{" "}
                  <Link to="/order-status" className="text-bordeaux hover:opacity-70">order status page</Link>.
                  Simply continue below.
                </p>
              </div>
              <div className="rounded-xl border border-border bg-card p-5">
                <p className="text-[10px] tracking-[0.22em] uppercase text-bordeaux">Optional</p>
                <p className="serif text-xl mt-1.5">Save this order to an account</p>
                <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                  Track production and shipping, keep every order in one place, and save florals into
                  collections. Takes a moment — your cart stays exactly as it is.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] uppercase tracking-[0.16em]">
                  <Link
                    to="/auth"
                    search={{ redirect: "/checkout" }}
                    className="rounded-full border border-border px-4 py-2 hover:border-bordeaux hover:text-bordeaux transition-colors"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/auth"
                    search={{ redirect: "/checkout" }}
                    className="text-bordeaux hover:opacity-70"
                  >
                    Create an account
                  </Link>
                </div>
              </div>
            </div>
          )}


          <div className="mb-10 rounded-xl border border-border bg-ivory/60 px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[10px] tracking-[0.22em] uppercase text-muted-foreground">Event date</p>
                <p className="serif text-lg mt-0.5">{eventLabel || "Not set yet"}</p>
              </div>
              <button
                onClick={() => setDateOpen(true)}
                className="rounded-full border border-border px-4 py-2 text-[11px] uppercase tracking-[0.16em] hover:border-bordeaux hover:text-bordeaux transition-colors"
              >
                {eventLabel ? "Change date" : "Add date"}
              </button>
            </div>
            <p className={`mt-3 text-[13px] leading-relaxed ${dateCheck.instantOnly ? "text-bordeaux" : "text-muted-foreground"}`}>
              {dateCheck.note ?? `Made-to-order pieces take ${PREORDER_WINDOW} plus shipping. Add your event date to see your order-by deadline.`}
            </p>
            <PolicyDisclosure className="mt-3" />
          </div>

          <div className="grid lg:grid-cols-[1fr_420px] gap-12">
            <div>
              <div className="border border-border bg-card p-8 mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <ShoppingBag className="w-5 h-5 text-bordeaux" />
                  <h2 className="serif text-2xl">Your order is ready</h2>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Your selections are saved in your cart. Click the button on the right to proceed
                  to our secure checkout, where you'll enter shipping and payment details.
                  Your florals will be reserved once payment is confirmed.
                </p>
              </div>

              <div className="border border-border p-6">
                <h2 className="serif text-xl mb-4">What happens next?</h2>
                <ol className="space-y-3 text-sm text-muted-foreground">
                  <li><span className="text-bordeaux serif">1.</span> Complete payment on our secure checkout page.</li>
                  <li><span className="text-bordeaux serif">2.</span> Our design team confirms your palette and event date within 48 hours.</li>
                  <li><span className="text-bordeaux serif">3.</span> Your florals arrive two days before your event. Return in the same box, prepaid.</li>
                </ol>
              </div>
            </div>

            <aside className="lg:sticky lg:top-24 self-start border border-border bg-card">
              <div className="p-6 border-b border-border">
                <h2 className="serif text-2xl">Order summary</h2>
              </div>
              <ul className="divide-y divide-border max-h-80 overflow-y-auto">
                {items.map((i) => (
                  <li key={i.variantId} className="p-4 flex gap-3">
                    <img src={i.img} alt={i.name} className="w-16 h-20 object-cover bg-muted" />
                    <div className="flex-1 min-w-0">
                      <div className="serif text-sm leading-snug">{i.name}</div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {i.mode === "buy" ? "Purchase" : "Rental"} · Qty {i.qty}
                      </div>
                    </div>
                    <div className="text-sm">{i.price}</div>
                  </li>
                ))}
              </ul>
              <div className="p-6 space-y-3 border-t border-border text-sm">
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
                    <span className="text-muted-foreground">Rental fee (charged in full)</span>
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
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Shipping (both ways)</span>
                  <span>${shipping.toFixed(2)}</span>
                </div>
                {deposit > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">
                      Refundable damage deposit ({DEPOSIT_PERCENT_LABEL} of rental)
                    </span>
                    <span>${deposit.toFixed(2)}</span>
                  </div>
                )}
                <div className="border-t border-border pt-3 flex items-center justify-between">
                  <span className="uppercase tracking-widest text-xs">Total due today</span>
                  <span className="serif text-2xl">${total.toFixed(2)}</span>
                </div>
                {deposit > 0 && (
                  <>
                    <p className="text-xs leading-relaxed text-muted-foreground">{DEPOSIT_EXPLAINER}</p>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      On Shopify's checkout the deposit appears as its own line, "Refundable Damage
                      Deposit", so you can see exactly what is refundable.
                    </p>
                  </>
                )}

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
                <Link to="/receipt" className="block text-center text-xs uppercase tracking-widest text-muted-foreground hover:text-bordeaux">
                  Printable receipt
                </Link>
                <Link to="/flowers" className="block text-center text-xs uppercase tracking-widest text-muted-foreground hover:text-bordeaux">
                  Continue shopping
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
