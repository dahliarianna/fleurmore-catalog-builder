import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Heart,
  Package,
  CalendarDays,
  ShoppingBag,
  Palette,
  LogOut,
  ExternalLink,
  Loader2,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PageHeader } from "@/components/shop-data";
import { useFavorites } from "@/components/favorites";
import { useCartStore } from "@/stores/cartStore";
import { useEventDate } from "@/components/event-date";
import { DepositStatus } from "@/components/deposit-status";
import { rentalSubtotalOf } from "@/stores/cartStore";
import { depositFor } from "@/lib/deposit";
import { orderTimeline } from "@/lib/lead-time";
import { supabase } from "@/integrations/supabase/client";
import { displayName, useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => ({
    meta: [
      { title: "Your Fleurmore Account & Orders" },
      {
        name: "description",
        content:
          "Your Fleurmore portal: order and production status, tracking, deposits, saved florals, collections and your wedding details.",
      },
      { property: "og:title", content: "Your Fleurmore Account & Orders" },
      {
        property: "og:description",
        content: "Order status, tracking, saved florals and your wedding details in one place.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AccountPage,
});

type OrderRow = {
  id: string;
  order_number: string | null;
  status: string;
  fulfillment_status: string | null;
  tracking_url: string | null;
  tracking_number: string | null;
  carrier: string | null;
  order_status_url: string | null;
  currency: string;
  total: number | null;
  deposit_amount: number | null;
  deposit_state: string | null;
  event_date: string | null;
  items: unknown;
  placed_at: string;
};

const STATUS_LABEL: Record<string, string> = {
  confirmed: "Order confirmed",
  "in-production": "In production",
  shipped: "Shipped",
  delivered: "Delivered",
  "deposit-released": "Deposit released",
};

function AccountPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { favs } = useFavorites();
  const { items } = useCartStore();
  const { date: eventDate, label: eventLabel, setOpen, setDate } = useEventDate();
  const timeline = orderTimeline(eventDate);
  const depositAmount = depositFor(rentalSubtotalOf(items));
  const cartCount = items.reduce((s, i) => s + i.qty, 0);

  const profileQuery = useQuery({
    queryKey: ["profile", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, phone, event_date, palette_notes")
        .eq("id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const ordersQuery = useQuery({
    queryKey: ["my-orders", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select(
          "id, order_number, status, fulfillment_status, tracking_url, tracking_number, carrier, order_status_url, currency, total, deposit_amount, deposit_state, event_date, items, placed_at",
        )
        .order("placed_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as OrderRow[];
    },
  });

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const p = profileQuery.data;
    if (!p) return;
    setFullName(p.full_name ?? "");
    setPhone(p.phone ?? "");
    setNotes(p.palette_notes ?? "");
    // The account's saved date wins when the device has none yet.
    if (p.event_date && !eventDate) setDate(p.event_date);
  }, [profileQuery.data]); // eslint-disable-line react-hooks/exhaustive-deps

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from("profiles").upsert({
      id: user.id,
      full_name: fullName.trim() || null,
      phone: phone.trim() || null,
      palette_notes: notes.trim() || null,
      event_date: eventDate || null,
    });
    setSaving(false);
    if (error) {
      toast.error("Couldn't save your details");
      return;
    }
    toast.success("Details saved");
    queryClient.invalidateQueries({ queryKey: ["profile", user.id] });
  };

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  const orders = ordersQuery.data ?? [];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <PageHeader
          eyebrow="Your account"
          title={`Hello, ${displayName(user).split(" ")[0] || "friend"}.`}
          sub="Everything in one place - your orders and where they sit in the studio, your saved florals and collections, and the wedding details we plan around."
        />

        <section className="max-w-[1100px] mx-auto px-6 pb-2 flex flex-wrap items-center justify-between gap-3 mt-4">
          <p className="text-[12.5px] text-muted-foreground">
            Signed in as <span className="text-foreground">{user?.email}</span>
          </p>
          <button
            onClick={signOut}
            className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-[11px] uppercase tracking-[0.18em] hover:border-bordeaux hover:text-bordeaux transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign out
          </button>
        </section>

        {/* Orders */}
        <section className="max-w-[1100px] mx-auto px-6 py-8">
          <h2 className="serif text-3xl">Your orders</h2>
          {ordersQuery.isLoading ? (
            <p className="mt-5 flex items-center gap-2 text-[13px] text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Looking up your orders…
            </p>
          ) : orders.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-border bg-ivory/50 p-6 sm:p-7">
              <p className="text-[13.5px] leading-relaxed text-muted-foreground">
                No orders on <span className="text-foreground">{user?.email}</span> yet. Orders you place with
                this email appear here automatically, with production and shipping updates as they happen.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  to="/flowers"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-bordeaux to-primary px-6 py-3 text-[11px] uppercase tracking-[0.18em] text-primary-foreground hover:brightness-110 transition-all"
                >
                  Start browsing
                </Link>
                <Link
                  to="/order-status"
                  className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 text-[11px] uppercase tracking-[0.18em] hover:border-bordeaux hover:text-bordeaux transition-colors"
                >
                  Look up an older order
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {orders.map((o) => (
                <OrderCard key={o.id} order={o} />
              ))}
            </div>
          )}
        </section>

        {/* Wedding details */}
        <section className="max-w-[1100px] mx-auto px-6 py-8">
          <h2 className="serif text-3xl">Your details</h2>
          <form
            onSubmit={saveProfile}
            className="mt-5 rounded-2xl border border-border p-6 sm:p-7 grid gap-4 sm:grid-cols-2"
          >
            <label className="block">
              <span className="text-[10px] tracking-[0.22em] uppercase text-muted-foreground">Name</span>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="First and last name"
                className="mt-2 w-full rounded-full border border-border bg-card px-5 py-3 text-[14px] outline-none focus:border-bordeaux"
              />
            </label>
            <label className="block">
              <span className="text-[10px] tracking-[0.22em] uppercase text-muted-foreground">Phone</span>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="For delivery questions only"
                className="mt-2 w-full rounded-full border border-border bg-card px-5 py-3 text-[14px] outline-none focus:border-bordeaux"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-[10px] tracking-[0.22em] uppercase text-muted-foreground">
                Palette notes
              </span>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Bordeaux and ivory, a little dried texture, no bright pinks…"
                className="mt-2 w-full rounded-2xl border border-border bg-card px-5 py-3 text-[14px] outline-none focus:border-bordeaux"
              />
            </label>
            <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[10px] tracking-[0.22em] uppercase text-muted-foreground">Event date</p>
                <p className="serif text-2xl mt-1">{eventLabel || "Not set yet"}</p>
                <p className="text-[12.5px] text-muted-foreground mt-1">
                  We plan your production slot and order-by deadline from this date.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-[11px] uppercase tracking-[0.18em] hover:border-bordeaux hover:text-bordeaux transition-colors"
                >
                  <CalendarDays className="h-3.5 w-3.5" /> {eventLabel ? "Change date" : "Add date"}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-bordeaux to-primary px-6 py-2.5 text-[11px] uppercase tracking-[0.18em] text-primary-foreground hover:brightness-110 transition-all disabled:opacity-50"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Save details
                </button>
              </div>
            </div>
          </form>
        </section>

        {/* Tiles */}
        <section className="max-w-[1100px] mx-auto px-6 py-8">
          <h2 className="serif text-3xl">Saved & in progress</h2>
          <div className="mt-6 grid sm:grid-cols-2 gap-4">
            <Tile
              icon={Heart}
              title="Saved florals"
              body={
                favs.length
                  ? `${favs.length} ${favs.length === 1 ? "piece" : "pieces"} saved to your account — they follow you to every device.`
                  : "Tap the heart on any piece to build your shortlist; it syncs to your account."
              }
              to="/favorites"
              label="Open favorites"
            />
            <Tile
              icon={Palette}
              title="Saved collections"
              body="Group your saved florals into sets — ceremony, wedding party, reception — and see what each set costs to rent or keep."
              to="/collections/saved"
              label="Open collections"
            />
            <Tile
              icon={ShoppingBag}
              title="Cart & reservations"
              body={
                cartCount
                  ? `${cartCount} ${cartCount === 1 ? "item" : "items"} waiting in your cart.`
                  : "Rentals and purchases you add stay in your cart, ready for checkout."
              }
              to="/checkout"
              label="Go to checkout"
            />
            <Tile
              icon={Package}
              title="Order status & timeline"
              body="See the full production and shipping timeline, with dated estimates from your event date."
              to="/order-status"
              label="View timeline"
            />
          </div>

          <DepositStatus amount={depositAmount} returnBy={timeline.returnBy} className="mt-4" />
          <div className="mt-4">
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

function OrderCard({ order }: { order: OrderRow }) {
  const money = (v: number | null) =>
    v == null
      ? null
      : new Intl.NumberFormat("en-US", { style: "currency", currency: order.currency || "USD" }).format(v);
  const lines = Array.isArray(order.items)
    ? (order.items as Array<{ title?: string; quantity?: number; mode?: string }>)
    : [];
  const placed = new Date(order.placed_at).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="rounded-2xl border border-border p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="serif text-2xl">{order.order_number ?? "Fleurmore order"}</p>
          <p className="text-[12.5px] text-muted-foreground mt-1">Placed {placed}</p>
        </div>
        <span className="rounded-full bg-blush/50 px-4 py-1.5 text-[10px] uppercase tracking-[0.18em] text-bordeaux">
          {STATUS_LABEL[order.status] ?? order.status}
        </span>
      </div>

      {lines.length > 0 && (
        <ul className="mt-4 space-y-1 text-[13px] text-muted-foreground">
          {lines.slice(0, 6).map((li, i) => (
            <li key={i}>
              {li.quantity ?? 1} × {li.title}
              {li.mode === "rent" ? " (rental)" : ""}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-[13px]">
        {money(order.total) && (
          <span>
            <span className="text-muted-foreground">Total </span>
            {money(order.total)}
          </span>
        )}
        {money(order.deposit_amount) && (
          <span>
            <span className="text-muted-foreground">Refundable deposit </span>
            {money(order.deposit_amount)}
            {order.deposit_state ? ` · ${order.deposit_state}` : ""}
          </span>
        )}
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        {order.tracking_url && (
          <a
            href={order.tracking_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-[11px] uppercase tracking-[0.18em] hover:border-bordeaux hover:text-bordeaux transition-colors"
          >
            <Truck className="h-3.5 w-3.5" /> Track {order.carrier ? order.carrier : "shipment"}
          </a>
        )}
        {order.order_status_url && (
          <a
            href={order.order_status_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-[11px] uppercase tracking-[0.18em] hover:border-bordeaux hover:text-bordeaux transition-colors"
          >
            Order details <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
        <Link
          to="/receipt"
          className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-[11px] uppercase tracking-[0.18em] hover:border-bordeaux hover:text-bordeaux transition-colors"
        >
          Receipt
        </Link>
      </div>
    </div>
  );
}

function Tile({
  icon: Icon,
  title,
  body,
  to,
  label,
}: {
  icon: typeof Package;
  title: string;
  body: string;
  to: string;
  label: string;
}) {
  return (
    <div className="rounded-2xl border border-border p-6">
      <span className="w-10 h-10 grid place-items-center rounded-full bg-blush/50 text-bordeaux">
        <Icon className="w-4.5 h-4.5" strokeWidth={1.5} />
      </span>
      <h3 className="serif text-xl mt-4">{title}</h3>
      <p className="text-[13px] text-muted-foreground mt-2 leading-relaxed">{body}</p>
      <Link
        to={to}
        className="mt-4 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-bordeaux hover:opacity-70"
      >
        {label}
      </Link>
    </div>
  );
}
