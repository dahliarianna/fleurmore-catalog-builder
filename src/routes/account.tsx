import { createFileRoute, Link } from "@tanstack/react-router";
import { ExternalLink, Heart, Package, CalendarDays, ShoppingBag, Palette } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PageHeader } from "@/components/shop-data";
import { useFavorites } from "@/components/favorites";
import { useCartStore } from "@/stores/cartStore";
import { useEventDate } from "@/components/event-date";
import { SHOPIFY_LOGIN_URL, SHOPIFY_ORDERS_URL } from "@/lib/shopify";
import { DepositStatus } from "@/components/deposit-status";
import { rentalSubtotalOf } from "@/stores/cartStore";
import { depositFor } from "@/lib/deposit";
import { orderTimeline } from "@/lib/lead-time";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "Sign In to Your Fleurmore Account" },
      {
        name: "description",
        content:
          "Sign in to Fleurmore to see your orders, production and shipping status, saved florals and your wedding palette.",
      },
      { property: "og:title", content: "Sign In to Your Fleurmore Account" },
      {
        property: "og:description",
        content: "Your orders, tracking, saved florals and wedding palette in one place.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AccountPage,
});

function AccountPage() {
  const { favs } = useFavorites();
  const { items } = useCartStore();
  const { date: eventDate, label: eventLabel, setOpen } = useEventDate();
  const timeline = orderTimeline(eventDate);
  const depositAmount = depositFor(rentalSubtotalOf(items));
  const cartCount = items.reduce((s, i) => s + i.qty, 0);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <PageHeader
          eyebrow="Your Account"
          title="Sign in."
          sub="One place for the pieces you bought or rented, your saved florals, your palette, and exactly where your order sits in the studio."
        />

        <section className="max-w-[1100px] mx-auto px-6 pb-6">
          <div className="rounded-2xl border border-border bg-ivory/60 p-7 sm:p-9">
            <p className="text-[10px] tracking-[0.24em] uppercase text-bordeaux">Passwordless sign in</p>
            <h2 className="serif text-3xl mt-2">Use the email you ordered with</h2>
            <p className="text-[13.5px] text-muted-foreground mt-3 leading-relaxed max-w-xl">
              Enter your email and we send a six-digit code — no password to create or forget. If you checked out as a
              guest, the same email still finds your order.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={SHOPIFY_LOGIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-bordeaux to-primary text-primary-foreground px-7 py-3.5 text-xs uppercase tracking-[0.18em] shadow-sm hover:shadow-lg hover:brightness-110 active:scale-[0.98] transition-all"
              >
                Sign in <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={SHOPIFY_ORDERS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-border px-7 py-3.5 text-xs uppercase tracking-[0.18em] hover:border-bordeaux hover:text-bordeaux transition-colors"
              >
                <Package className="w-3.5 h-3.5" /> My orders
              </a>
            </div>
            <p className="mt-5 text-[12px] text-muted-foreground">
              Creating an account after checkout is optional — but it's the easiest way to follow production and
              shipping without emailing us.
            </p>
          </div>
        </section>

        <section className="max-w-[1100px] mx-auto px-6 py-10">
          <h2 className="serif text-3xl">What's inside</h2>
          <div className="mt-6 grid sm:grid-cols-2 gap-4">
            <Tile
              icon={Package}
              title="Orders & tracking"
              body="Order confirmed, in production, shipped — each stage with dates, plus a carrier tracking link and your invoice."
              action={{ href: SHOPIFY_ORDERS_URL, label: "View orders" }}
            />
            <Tile
              icon={Heart}
              title="Saved florals"
              body={
                favs.length
                  ? `${favs.length} ${favs.length === 1 ? "piece" : "pieces"} saved on this device. Sign in to keep them beside your order.`
                  : "Tap the heart on any piece to build your shortlist while you browse."
              }
              action={{ to: "/favorites", label: "Open favorites" }}
            />
            <Tile
              icon={Palette}
              title="Saved collections"
              body="Group your saved florals into sets — ceremony, wedding party, reception — and see what each set costs to rent or keep."
              action={{ to: "/collections/saved", label: "Open collections" }}
            />
            <Tile
              icon={ShoppingBag}
              title="Cart & reservations"
              body={
                cartCount
                  ? `${cartCount} ${cartCount === 1 ? "item" : "items"} waiting in your cart.`
                  : "Rentals and purchases you've added stay in your cart on this device."
              }
              action={{ to: "/checkout", label: "Go to checkout" }}
            />
          </div>
        </section>

        <section className="max-w-[1100px] mx-auto px-6 pb-20">
          <div className="rounded-2xl border border-border p-6 sm:p-7 flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[10px] tracking-[0.22em] uppercase text-muted-foreground">Event date</p>
              <p className="serif text-2xl mt-1">{eventLabel || "Not set yet"}</p>
              <p className="text-[13px] text-muted-foreground mt-1">
                We plan your production slot and order-by deadline from this date.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-[11px] uppercase tracking-[0.18em] hover:border-bordeaux hover:text-bordeaux transition-colors"
              >
                <CalendarDays className="w-3.5 h-3.5" /> {eventLabel ? "Change date" : "Add date"}
              </button>
              <Link
                to="/order-status"
                className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-[11px] uppercase tracking-[0.18em] hover:border-bordeaux hover:text-bordeaux transition-colors"
              >
                Order status
              </Link>
            </div>
          </div>

          <DepositStatus
            amount={depositAmount}
            returnBy={timeline.returnBy}
            className="mt-4"
          />
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              to="/receipt"
              className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-[11px] uppercase tracking-[0.18em] hover:border-bordeaux hover:text-bordeaux transition-colors"
            >
              Printable receipt
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

type Action = { to: string; label: string } | { href: string; label: string };

function Tile({
  icon: Icon,
  title,
  body,
  action,
}: {
  icon: typeof Package;
  title: string;
  body: string;
  action: Action;
}) {
  return (
    <div className="rounded-2xl border border-border p-6">
      <span className="w-10 h-10 grid place-items-center rounded-full bg-blush/50 text-bordeaux">
        <Icon className="w-4.5 h-4.5" strokeWidth={1.5} />
      </span>
      <h3 className="serif text-xl mt-4">{title}</h3>
      <p className="text-[13px] text-muted-foreground mt-2 leading-relaxed">{body}</p>
      {"href" in action ? (
        <a
          href={action.href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-bordeaux hover:opacity-70"
        >
          {action.label} <ExternalLink className="w-3.5 h-3.5" />
        </a>
      ) : (
        <Link
          to={action.to}
          className="mt-4 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-bordeaux hover:opacity-70"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}
