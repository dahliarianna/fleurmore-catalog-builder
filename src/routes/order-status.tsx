import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Scissors, Truck, PackageCheck, ExternalLink, Mail } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PageHeader } from "@/components/shop-data";
import { SHOPIFY_ACCOUNT_URL, SHOPIFY_LOGIN_URL, SHOPIFY_ORDERS_URL } from "@/lib/shopify";
import { PREORDER_WINDOW, CANCELLATION_POLICY } from "@/lib/lead-time";
import { useEventDate } from "@/components/event-date";

export const Route = createFileRoute("/order-status")({
  head: () => ({
    meta: [
      { title: "Order Status & Tracking | Fleurmore" },
      {
        name: "description",
        content:
          "Track your Fleurmore order from confirmation through studio production to shipping, and sign in to view your order details.",
      },
      { property: "og:title", content: "Order Status & Tracking | Fleurmore" },
      {
        property: "og:description",
        content: "Follow your Fleurmore order through confirmation, production and shipping.",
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
  },
  {
    icon: Scissors,
    label: "In production",
    when: `${PREORDER_WINDOW} for made-to-order pieces`,
    body:
      "Your stems are sourced, coloured and hand-wired in the studio. We email you the day yours moves onto the bench so you know the clock has started.",
  },
  {
    icon: Truck,
    label: "Shipped",
    when: "2-5 days before your event",
    body:
      "You get a shipping email with a live carrier tracking link. In-stock pieces skip production and ship within 1-2 business days.",
  },
  {
    icon: PackageCheck,
    label: "Delivered & returned",
    when: "Return label included",
    body:
      "Rentals include a prepaid return label — drop the box off within three days of your wedding. Purchases are yours to keep.",
  },
];

function OrderStatusPage() {
  const { label: eventLabel, setOpen } = useEventDate();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <PageHeader
          eyebrow="Order Status"
          title="Where are my flowers?"
          copy="Every Fleurmore order moves through four checkpoints, and you get an email at each one. You can also open your order any time in your Fleurmore account."
        />

        <section className="max-w-[1100px] mx-auto px-6 pb-4">
          <div className="grid md:grid-cols-2 gap-4">
            <a
              href={SHOPIFY_ORDERS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-2xl border border-border bg-ivory/60 p-6 hover:border-bordeaux transition-colors"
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
          <h2 className="serif text-3xl">The four checkpoints</h2>
          <ol className="mt-8 space-y-4">
            {STAGES.map((s, i) => (
              <li key={s.label} className="flex gap-5 rounded-2xl border border-border p-5 sm:p-6">
                <div className="shrink-0">
                  <span className="w-11 h-11 grid place-items-center rounded-full bg-blush/50 text-bordeaux">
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
                  <p className="text-[13.5px] text-muted-foreground mt-2 leading-relaxed">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="max-w-[1100px] mx-auto px-6 pb-20 grid md:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-border bg-ivory/60 p-6">
            <h3 className="serif text-2xl">Your event date</h3>
            <p className="text-[13px] text-muted-foreground mt-2 leading-relaxed">
              {eventLabel
                ? `We're working toward ${eventLabel}. Need to move it? Change it here and email us so we can shift your production slot.`
                : "Add your wedding date so we can show your order-by deadline and plan your production slot."}
            </p>
            <button
              onClick={() => setOpen(true)}
              className="mt-4 rounded-full border border-border px-5 py-2.5 text-[11px] uppercase tracking-[0.18em] hover:border-bordeaux hover:text-bordeaux transition-colors"
            >
              {eventLabel ? "Change date" : "Add event date"}
            </button>
            <p className="mt-4 text-[12px] leading-relaxed text-muted-foreground border-l-2 border-bordeaux/40 pl-3">
              {CANCELLATION_POLICY}
            </p>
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
