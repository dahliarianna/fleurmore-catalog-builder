import { createFileRoute, Link } from "@tanstack/react-router";
import { ShoppingBag, ExternalLink, Lock } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { useCartStore } from "@/stores/cartStore";
import { priceLow } from "@/components/shop-data";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout | Fleurmore" },
      { name: "description", content: "Review your Fleurmore order and check out securely via Shopify." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const { items, getCheckoutUrl, isLoading } = useCartStore();
  const checkoutUrl = getCheckoutUrl();
  const subtotal = items.reduce((s, i) => s + priceLow(i.price) * i.qty, 0);
  const shipping = items.length ? 45 : 0;
  const rentalSubtotal = items.filter((i) => i.mode === "rent").reduce((s, i) => s + priceLow(i.price) * i.qty, 0);
  const deposit = Math.round(rentalSubtotal * 0.15);
  const total = subtotal + shipping + deposit;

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

          <h1 className="serif text-5xl mb-10">Checkout</h1>

          <div className="grid lg:grid-cols-[1fr_420px] gap-12">
            <div>
              <div className="border border-border bg-card p-8 mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <ShoppingBag className="w-5 h-5 text-bordeaux" />
                  <h2 className="serif text-2xl">Your order is ready</h2>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Your selections are saved in your cart. Click the button on the right to proceed
                  to Shopify's secure checkout, where you'll enter shipping and payment details.
                  Your florals will be reserved once payment is confirmed.
                </p>
              </div>

              <div className="border border-border p-6">
                <h2 className="serif text-xl mb-4">What happens next?</h2>
                <ol className="space-y-3 text-sm text-muted-foreground">
                  <li><span className="text-bordeaux serif">1.</span> Complete payment on Shopify's secure checkout page.</li>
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
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Shipping (both ways)</span>
                  <span>${shipping.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Refundable deposit</span>
                  <span>${deposit.toFixed(2)}</span>
                </div>
                <div className="border-t border-border pt-3 flex items-center justify-between">
                  <span className="uppercase tracking-widest text-xs">Total</span>
                  <span className="serif text-2xl">${total.toFixed(2)}</span>
                </div>
                <button
                  onClick={() => checkoutUrl && window.open(checkoutUrl, "_blank")}
                  disabled={isLoading || !checkoutUrl}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-bordeaux to-primary text-primary-foreground px-6 py-4 text-sm uppercase tracking-widest shadow-md hover:shadow-lg hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50"
                >
                  <ExternalLink className="w-4 h-4" />
                  {isLoading ? "Loading…" : "Checkout with Shopify"}
                </button>
                <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                  <Lock className="w-3 h-3" /> Secure checkout via Shopify
                </p>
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
