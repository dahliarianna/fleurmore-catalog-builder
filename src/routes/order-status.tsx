import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Scissors, Truck, PackageCheck, ExternalLink, Mail, Search } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PageHeader } from "@/components/shop-data";
import { SHOPIFY_ACCOUNT_URL, SHOPIFY_LOGIN_URL, SHOPIFY_ORDERS_URL } from "@/lib/shopify";
import { PREORDER_WINDOW, formatShort, orderTimeline } from "@/lib/lead-time";
import { PolicyList } from "@/components/policy";
import { useEventDate } from "@/components/event-date";
import { DepositStatus } from "@/components/deposit-status";
import { useCartStore, rentalSubtotalOf } from "@/stores/cartStore";
import { depositFor } from "@/lib/deposit";

export const Route = createFileRoute("/order-status")({
  head: () => ({
    meta: [
      { title: "Order Status & Tracking | Fleurmore" },
      {
        name: "description",
        content:
          "Look up your Fleurmore order as a guest and follow it from confirmation through studio production to shipping and return.",
      },
      { property: "og:title", content: "Order Status & Tracking | Fleurmore" },
      {
        property: "og:description",
        content: "Guest order lookup plus a full timeline from confirmation to return.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OrderStatusPage,
});

const STAGES = [
  {
    icon: CheckCircle2,
    label: "Order confirmed",
    when: "Within minutes",
    body:
      "A confirmation email lands right away with your pieces, your event date and your order number. Keep it — it is the fastest way back into your order.",
    dateKey: "orderBy" as const,
    dateLabel: "Reserve by",
  },
  {
    icon: Scissors,
    label: "In production",
    when: `${PREORDER_WINDOW} for made-to-order pieces`,
    body:
      "Your stems are sourced, coloured and hand-wired in the studio. We email you the day yours moves onto the bench so you know the clock has started.",
    dateKey: "productionEnd" as const,
    dateLabel: "Off the bench by",
  },
  {
    icon: Truck,
    label: "Shipped",
    when: "2-5 days before your event",
    body:
      "You get a shipping email with a live carrier tracking link. In-stock pieces skip production and ship within 1-2 business days.",
    dateKey: "shipEarliest" as const,
    dateLabel: "In transit from",
  },
  {
    icon: PackageCheck,
    label: "Delivered & returned",
    when: "Return label included",
    body:
      "Rentals include a prepaid return label — drop the box off within three days of your wedding. Purchases are yours to keep.",
    dateKey: "returnBy" as const,
    dateLabel: "Return by",
  },
];

function GuestLookup() {
  const [order, setOrder] = useState("");
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = email.trim();
    if (!clean) return;
    setSent(true);
    window.open(
      `${SHOPIFY_LOGIN_URL}?email=${encodeURIComponent(clean)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <div className="rounded-2xl border border-border bg-ivory/60 p-6 sm:p-7">
      <p className="text-[10px] tracking-[0.24em] uppercase text-bordeaux">Guest order lookup</p>
      <h2 className="serif text-2xl mt-2">Checked out without an account?</h2>
      <p className="text-[13px] text-muted-foreground mt-2 leading-relaxed">
        Enter your order number and the email you used. We send a six-digit code to that inbox and
        open your order — no password to create. For your security we never show order details
        without that email check.
      </p>
      <form onSubmit={submit} className="mt-5 grid sm:grid-cols-[1fr_1.2fr_auto] gap-3">
        <div>
          <label htmlFor="lookup-order" className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
            Order number
          </label>
          <input
            id="lookup-order"
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            placeholder="#1042"
            className="mt-1.5 w-full rounded-full border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-bordeaux"
          />
        </div>
        <div>
          <label htmlFor="lookup-email" className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
            Email used at checkout
          </label>
          <input
            id="lookup-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@email.com"
            className="mt-1.5 w-full rounded-full border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-bordeaux"
          />
        </div>
        <button
          type="submit"
          className="self-end inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-bordeaux to-primary px-6 py-3 text-[11px] uppercase tracking-[0.18em] text-primary-foreground shadow-sm hover:shadow-lg hover:brightness-110 transition-all"
        >
          <Search className="w-3.5 h-3.5" /> Find my order
        </button>
      </form>
      {sent && (
        <p className="mt-4 text-[12.5px] leading-relaxed text-muted-foreground border-l-2 border-bordeaux/40 pl-3">
          We opened the secure lookup in a new tab — check <span className="text-foreground">{email}</span>{" "}
          for your code. Nothing arriving, or the email doesn't match an order?{" "}
          <Link to="/contact" className="text-bordeaux underline underline-offset-2">
            Send us the order number
          </Link>{" "}
          {order ? `(${order}) ` : ""}and we'll check the bench for you.
        </p>
      )}
    </div>
  );
}

function OrderStatusPage() {
  const { date, label: eventLabel, setOpen } = useEventDate();
  const timeline = orderTimeline(date);
  const cartItems = useCartStore((s) => s.items);
  const depositAmount = depositFor(rentalSubtotalOf(cartItems));

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <PageHeader
          eyebrow="Order Status"
          title="Where are my flowers?"
          sub="Look up your order as a guest, or sign in to your Fleurmore account. Either way you'll see exactly which of the four checkpoints your florals have reached."
        />

        <section className="max-w-[1100px] mx-auto px-6 pb-4">
          <GuestLookup />
        </section>

        <section className="max-w-[1100px] mx-auto px-6 pt-6">
          <div className="grid md:grid-cols-2 gap-4">
            <a
              href={SHOPIFY_ORDERS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-2xl border border-border p-6 hover:border-bordeaux transition-colors"
            >
              <p className="text-[10px] tracking-[0.24em] uppercase text-bordeaux">Signed up already?</p>
              <h2 className="serif text-2xl mt-2">View my orders</h2>
              <p className="text-[13px] text-muted-foreground mt-2 leading-relaxed">
                Opens your Fleurmore account order list — status, event date, tracking and invoices in one place.
              </p>
              <span className="mt-4 inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-bordeaux">
                Open orders <ExternalLink className="w-3.5 h-3.5" />
              </span>
            </a>
            <a
              href={SHOPIFY_LOGIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-2xl border border-border p-6 hover:border-bordeaux transition-colors"
            >
              <p className="text-[10px] tracking-[0.24em] uppercase text-muted-foreground">First time here?</p>
              <h2 className="serif text-2xl mt-2">Sign in with your email</h2>
              <p className="text-[13px] text-muted-foreground mt-2 leading-relaxed">
                Use the same email you checked out with. We send a six-digit code — no password to remember.
              </p>
              <span className="mt-4 inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-bordeaux">
                Sign in <ExternalLink className="w-3.5 h-3.5" />
              </span>
            </a>
          </div>
        </section>

        <section className="max-w-[1100px] mx-auto px-6 py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="serif text-3xl">Your order timeline</h2>
              <p className="text-[13px] text-muted-foreground mt-2">
                {eventLabel
                  ? `Estimated dates for a ${eventLabel} event. Your confirmed dates always come from your order emails.`
                  : "Add your event date and every checkpoint below fills in with estimated dates."}
              </p>
            </div>
            <button
              onClick={() => setOpen(true)}
              className="rounded-full border border-border px-5 py-2.5 text-[11px] uppercase tracking-[0.18em] hover:border-bordeaux hover:text-bordeaux transition-colors"
            >
              {eventLabel ? "Change event date" : "Add event date"}
            </button>
          </div>

          <ol className="relative mt-8 space-y-4 pl-1">
            <span className="pointer-events-none absolute left-[26px] top-6 bottom-6 w-px bg-border" aria-hidden />
            {STAGES.map((s, i) => {
              const d = timeline[s.dateKey];
              return (
                <li key={s.label} className="relative flex gap-5 rounded-2xl border border-border bg-background p-5 sm:p-6">
                  <div className="shrink-0">
                    <span className="relative z-10 w-11 h-11 grid place-items-center rounded-full bg-blush/50 text-bordeaux ring-4 ring-background">
                      <s.icon className="w-5 h-5" strokeWidth={1.5} />
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="serif text-xl">
                        {i + 1}. {s.label}
                      </h3>
                      <span className="text-[10px] tracking-[0.18em] uppercase text-muted-foreground">{s.when}</span>
                    </div>
                    {d && (
                      <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-ivory px-3 py-1 text-[11px] tracking-[0.14em] uppercase text-bordeaux ring-1 ring-border">
                        {s.dateLabel} {formatShort(d)}
                        <span className="text-muted-foreground normal-case tracking-normal">est.</span>
                      </p>
                    )}
                    <p className="text-[13.5px] text-muted-foreground mt-2 leading-relaxed">{s.body}</p>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="mt-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="serif text-3xl">Your damage deposit</h2>
                <p className="text-[13px] text-muted-foreground mt-2">
                  {depositAmount > 0
                    ? "Tracked separately from your rental fee — here is where it sits right now."
                    : "Rentals carry a 25% refundable damage deposit. Once you have a rental in your cart, its status shows here."}
                </p>
              </div>
              <Link
                to="/receipt"
                className="rounded-full border border-border px-5 py-2.5 text-[11px] uppercase tracking-[0.18em] hover:border-bordeaux hover:text-bordeaux transition-colors"
              >
                View printable receipt
              </Link>
            </div>
            <DepositStatus
              amount={depositAmount}
              returnBy={timeline.returnBy}
              className="mt-6"
            />
          </div>
        </section>


        <section className="max-w-[1100px] mx-auto px-6 pb-20 grid md:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-border bg-ivory/60 p-6">
            <h3 className="serif text-2xl">Changes &amp; cancellations</h3>
            <PolicyList className="mt-3" />
          </div>
          <div className="rounded-2xl border border-border p-6">
            <h3 className="serif text-2xl">Still not sure?</h3>
            <p className="text-[13px] text-muted-foreground mt-2 leading-relaxed">
              Send us your order number and we'll check the bench for you — we answer within one business day.
            </p>
            <Link
              to="/contact"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-bordeaux to-primary text-primary-foreground px-6 py-3 text-[11px] uppercase tracking-[0.18em] shadow-sm hover:shadow-lg hover:brightness-110 transition-all"
            >
              <Mail className="w-3.5 h-3.5" /> Contact the studio
            </Link>
            <p className="mt-4 text-[12px] text-muted-foreground">
              Prefer the full account view?{" "}
              <a
                href={SHOPIFY_ACCOUNT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-bordeaux underline underline-offset-2"
              >
                Open your Fleurmore account
              </a>
              .
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
