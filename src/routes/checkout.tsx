import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { CheckCircle2, Lock } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { useCart } from "@/components/cart";
import { priceLow } from "@/components/shop-data";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout | Fleurmore" },
      { name: "description", content: "Reserve your Fleurmore rental — securely check out with your wedding date and shipping details." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const { items, clear } = useCart();
  const [placed, setPlaced] = useState(false);

  const subtotal = useMemo(() => items.reduce((s, i) => s + priceLow(i.price) * i.qty, 0), [items]);
  const rentalSubtotal = useMemo(
    () => items.filter((i) => (i.mode ?? "rent") === "rent").reduce((s, i) => s + priceLow(i.price) * i.qty, 0),
    [items],
  );
  const shipping = items.length ? 45 : 0;
  const deposit = Math.round(rentalSubtotal * 0.15);

  const total = subtotal + shipping + deposit;

  if (placed) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <SiteHeader />
      <main>
        <div className="max-w-2xl mx-auto px-6 py-24 text-center">
          <CheckCircle2 className="w-14 h-14 text-bordeaux mx-auto" />
          <h1 className="serif text-5xl mt-6">Your florals are reserved.</h1>
          <p className="text-muted-foreground mt-4">
            A confirmation is on its way. Our design team will reach out within 48 hours to finalize palette, sizing, and delivery details.
          </p>
          <Link to="/flowers" className="inline-block mt-10 border border-primary px-8 py-3 text-sm uppercase tracking-widest hover:bg-primary hover:text-primary-foreground transition-colors">
            Keep browsing
          </Link>
        </div>
        </main>
      <SiteFooter />
      </div>
    );
  }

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

        <form
          onSubmit={(e) => { e.preventDefault(); clear(); setPlaced(true); }}
          className="grid lg:grid-cols-[1fr_420px] gap-12"
        >
          <div className="space-y-12">
            <Section title="Contact">
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Full name" required />
                <Field label="Email" type="email" required />
                <Field label="Phone" type="tel" />
                <Field label="Wedding date" type="date" required />
              </div>
            </Section>

            <Section title="Shipping address">
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Street address" required className="sm:col-span-2" />
                <Field label="Apt / Suite" />
                <Field label="City" required />
                <Field label="State" required />
                <Field label="ZIP" required />
              </div>
            </Section>

            <Section title="Palette & notes">
              <label className="block text-[11px] tracking-widest uppercase text-muted-foreground mb-2">Anything we should know?</label>
              <textarea rows={4} placeholder="Bridal party colors, allergies, drop-off instructions…"
                className="w-full border border-border bg-transparent px-4 py-3 text-sm focus:border-bordeaux outline-none" />
            </Section>

            <Section title="Payment">
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Card number" placeholder="•••• •••• •••• ••••" required className="sm:col-span-2" />
                <Field label="Expiration" placeholder="MM / YY" required />
                <Field label="CVC" placeholder="123" required />
                <Field label="Cardholder name" required className="sm:col-span-2" />
              </div>
              <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                <Lock className="w-3 h-3" /> Encrypted end-to-end. You'll only be charged after our team confirms availability.
              </p>
            </Section>
          </div>

          <aside className="lg:sticky lg:top-24 self-start border border-border bg-card">
            <div className="p-6 border-b border-border">
              <h2 className="serif text-2xl">Order summary</h2>
            </div>
            <ul className="divide-y divide-border max-h-80 overflow-y-auto">
              {items.map((i) => (
                <li key={`${i.slug}:${i.mode ?? "rent"}`} className="p-4 flex gap-3">
                  <img src={i.img} alt={i.name} className="w-16 h-20 object-cover bg-muted" />
                  <div className="flex-1 min-w-0">
                    <div className="serif text-sm leading-snug">{i.name}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {(i.mode ?? "rent") === "buy" ? "Purchase" : "Rental"} · Qty {i.qty}
                    </div>
                  </div>

                  <div className="text-sm">{i.price}</div>
                </li>
              ))}
            </ul>
            <div className="p-6 space-y-3 border-t border-border text-sm">
              <Row label="Subtotal" value={`$${subtotal.toFixed(2)}`} />
              <Row label="Shipping (both ways)" value={`$${shipping.toFixed(2)}`} />
              <Row label="Refundable deposit" value={`$${deposit.toFixed(2)}`} />
              <div className="border-t border-border pt-3 flex items-center justify-between">
                <span className="uppercase tracking-widest text-xs">Total</span>
                <span className="serif text-2xl">${total.toFixed(2)}</span>
              </div>
              <button type="submit" className="w-full bg-bordeaux text-primary-foreground px-6 py-4 text-sm uppercase tracking-widest hover:opacity-90 transition-opacity">
                Reserve now
              </button>
              <Link to="/flowers" className="block text-center text-xs uppercase tracking-widest text-muted-foreground hover:text-bordeaux">
                Continue shopping
              </Link>
            </div>
          </aside>
        </form>
      </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="serif text-2xl mb-5 border-b border-border pb-3">{title}</h2>
      {children}
    </section>
  );
}

function Field({ label, className = "", ...rest }: { label: string; className?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-[11px] tracking-widest uppercase text-muted-foreground mb-2">{label}</span>
      <input {...rest} className="w-full border border-border bg-transparent px-4 py-3 text-sm focus:border-bordeaux outline-none" />
    </label>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span>{value}</span>
    </div>
  );
}
