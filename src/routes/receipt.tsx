import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { Printer, ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { useCartStore } from "@/stores/cartStore";
import { priceLow } from "@/components/shop-data";
import { useEventDate } from "@/components/event-date";
import { orderTimeline, formatShort, CANCELLATION_POLICY_FULL } from "@/lib/lead-time";
import {
  depositFor,
  depositState,
  DEPOSIT_PERCENT_LABEL,
  DEPOSIT_POLICY,
  formatMoney,
} from "@/lib/deposit";
import { DepositStatus } from "@/components/deposit-status";
import { trackMetaEvent } from "@/components/meta-pixel";
import { gidToNumericId } from "@/lib/shopify";
import { metaPurchaseEventId } from "@/lib/meta-params";
import {
  extendedRentalFee,
  EXTENSION_SUMMARY_LABEL,
  EXTENSION_PERCENT_LABEL,
} from "@/lib/rental-terms";

export const Route = createFileRoute("/receipt")({
  head: () => ({
    meta: [
      { title: "Order Receipt | Fleurmore" },
      {
        name: "description",
        content:
          "A printable Fleurmore receipt itemising rental fees, purchases, shipping and your refundable damage deposit.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ReceiptPage,
});

function ReceiptPage() {
  const { items, extendedRental } = useCartStore();
  const { date, label: eventLabel } = useEventDate();
  const timeline = orderTimeline(date);

  const rentalSubtotal = items
    .filter((i) => i.mode === "rent")
    .reduce((s, i) => s + priceLow(i.price) * i.qty, 0);
  const buySubtotal = items
    .filter((i) => i.mode !== "rent")
    .reduce((s, i) => s + priceLow(i.price) * i.qty, 0);
  const shipping = items.length ? 45 : 0;
  const deposit = depositFor(rentalSubtotal);
  const extension = extendedRental ? extendedRentalFee(rentalSubtotal) : 0;
  const charged = rentalSubtotal + buySubtotal + shipping + deposit + extension;
  const state = depositState({ amount: deposit, returnBy: timeline.returnBy });

  useEffect(() => {
    if (items.length === 0) return;
    trackMetaEvent(
      "Purchase",
      {
        value: charged,
        currency: "USD",
        num_items: items.reduce((n, i) => n + i.qty, 0),
        content_ids: items.map((i) => gidToNumericId(i.productId)),
        content_type: "product",
        contents: items.map((i) => ({
          id: gidToNumericId(i.productId),
          quantity: i.qty,
          item_price: priceLow(i.price),
        })),
      },
      // Shared with the server Purchase fired from the Shopify order webhook.
      metaPurchaseEventId(),
    );
  }, [items, charged]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="print:hidden">
        <SiteHeader />
      </div>
      <main className="max-w-[860px] mx-auto px-6 py-12">
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link
            to="/order-status"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-bordeaux transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to order status
          </Link>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-[11px] uppercase tracking-[0.18em] hover:border-bordeaux hover:text-bordeaux transition-colors"
          >
            <Printer className="w-3.5 h-3.5" /> Print receipt
          </button>
        </div>

        <header className="mt-8 border-b border-border pb-6">
          <p className="text-[10px] tracking-[0.28em] uppercase text-bordeaux">Fleurmore</p>
          <h1 className="serif text-4xl mt-2">Order receipt</h1>
          <div className="mt-4 grid sm:grid-cols-2 gap-y-2 text-[13px] text-muted-foreground">
            <p>
              Event date:{" "}
              <span className="text-foreground">{eventLabel || "Not set yet"}</span>
            </p>
            <p>
              Return by:{" "}
              <span className="text-foreground">
                {timeline.returnBy ? formatShort(timeline.returnBy) : "—"}
              </span>
            </p>
          </div>
        </header>

        {items.length === 0 ? (
          <div className="py-16 text-center">
            <p className="serif text-2xl">Nothing to itemise yet.</p>
            <p className="text-sm text-muted-foreground mt-3">
              This receipt mirrors the order in your cart. Add pieces and it fills in.
            </p>
            <Link
              to="/flowers"
              className="mt-6 inline-block border border-primary px-8 py-3 text-xs uppercase tracking-widest hover:bg-primary hover:text-primary-foreground transition-colors"
            >
              Shop florals
            </Link>
          </div>
        ) : (
          <>
            <table className="w-full mt-8 text-sm">
              <thead>
                <tr className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
                  <th className="text-left font-normal pb-3">Item</th>
                  <th className="text-left font-normal pb-3">Type</th>
                  <th className="text-right font-normal pb-3">Qty</th>
                  <th className="text-right font-normal pb-3">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((i) => (
                  <tr key={i.variantId}>
                    <td className="py-3 pr-3 serif">{i.name}</td>
                    <td className="py-3 pr-3 text-muted-foreground">
                      {i.mode === "buy" ? "Purchase" : "Rental"}
                    </td>
                    <td className="py-3 text-right tabular-nums">{i.qty}</td>
                    <td className="py-3 text-right tabular-nums">
                      {formatMoney(priceLow(i.price) * i.qty)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-8 ml-auto max-w-sm space-y-2 text-sm">
              {rentalSubtotal > 0 && (
                <Row label="Rental fee (charged in full)" value={formatMoney(rentalSubtotal)} />
              )}
              {buySubtotal > 0 && <Row label="Purchases" value={formatMoney(buySubtotal)} />}
              {extension > 0 && (
                <Row
                  label={`${EXTENSION_SUMMARY_LABEL} (${EXTENSION_PERCENT_LABEL} of rental)`}
                  value={formatMoney(extension)}
                />
              )}
              <Row label="Shipping (both ways)" value={formatMoney(shipping)} />
              {deposit > 0 && (
                <Row
                  label={`Refundable damage deposit (${DEPOSIT_PERCENT_LABEL} of rental)`}
                  value={formatMoney(deposit)}
                />
              )}
              <div className="border-t border-border pt-3 flex items-baseline justify-between">
                <span className="text-xs uppercase tracking-widest">Total charged</span>
                <span className="serif text-2xl">{formatMoney(charged)}</span>
              </div>
              {deposit > 0 && (
                <div className="flex items-baseline justify-between text-bordeaux">
                  <span className="text-xs uppercase tracking-widest">Refundable portion</span>
                  <span className="serif text-lg">{formatMoney(deposit)}</span>
                </div>
              )}
              {deposit > 0 && state.releaseDate && (
                <p className="text-[12px] text-muted-foreground pt-1">
                  Deposit release expected {formatShort(state.releaseDate)}.
                </p>
              )}
            </div>

            {deposit > 0 && (
              <DepositStatus
                amount={deposit}
                returnBy={timeline.returnBy}
                className="mt-10 print:border print:bg-transparent"
              />
            )}

            <section className="mt-10 grid md:grid-cols-2 gap-8 border-t border-border pt-8">
              <div>
                <h2 className="serif text-xl">Deposit terms</h2>
                <ul className="mt-3 space-y-2 text-[13px] text-muted-foreground leading-relaxed">
                  {DEPOSIT_POLICY.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="serif text-xl">Changes &amp; cancellations</h2>
                <ul className="mt-3 space-y-2 text-[13px] text-muted-foreground leading-relaxed">
                  {CANCELLATION_POLICY_FULL.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            </section>

            <p className="mt-10 text-[12px] text-muted-foreground border-t border-border pt-6">
              This receipt reflects the order in your cart and your saved event date. Your confirmed
              figures always come from the Shopify order confirmation email tied to your order
              number.
            </p>
          </>
        )}
      </main>
      <div className="print:hidden">
        <SiteFooter />
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}
