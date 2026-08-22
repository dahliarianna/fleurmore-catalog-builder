import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { X, CreditCard } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { useEventDate } from "@/components/event-date";
import { EventCalendar } from "@/components/event-date";
import { ctaCopy, validateEventDate } from "@/lib/lead-time";
import { trackMetaEvent } from "@/components/meta-pixel";
import type { MappedProduct, MappedSellingPlan } from "@/lib/shopify";
import { gidToNumericId } from "@/lib/shopify";


type Mode = "rent" | "buy";

/**
 * One sheet that condenses the rent/buy choice and the event date into a
 * single step. Used by the card's add-to-cart action and by quick look.
 */
const MODE_KEY = "fleurmore-last-mode-v1";
const PRICING_KEY = "fleurmore-pricing-draft-v1";

type PricingDraft = { mode: Mode; qty: number; date: string };

/** Pricing inputs are stored per product + mode so reopening restores them. */
function readPricing(slug: string, mode: Mode): PricingDraft | null {
  try {
    const all = JSON.parse(localStorage.getItem(PRICING_KEY) || "{}");
    const hit = all?.[`${slug}:${mode}`];
    return hit && typeof hit === "object" ? (hit as PricingDraft) : null;
  } catch {
    return null;
  }
}

function writePricing(slug: string, mode: Mode, draft: PricingDraft) {
  try {
    const all = JSON.parse(localStorage.getItem(PRICING_KEY) || "{}");
    all[`${slug}:${mode}`] = draft;
    localStorage.setItem(PRICING_KEY, JSON.stringify(all));
  } catch {}
}

function money(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `$${amount}`;
  }
}

export function ProductActionSheet({
  p,
  onClose,
  initialMode,
}: {
  p: MappedProduct;
  onClose: () => void;
  initialMode?: Mode;
}) {

  const { date, setDate } = useEventDate();
  const addItem = useCartStore((s) => s.addItem);
  const setCartOpen = useCartStore((s) => s.setOpen);
  const [mode, setMode] = useState<Mode>(() => {
    // Single-mode products have only one Ownership variant, so no choice applies.
    if (!p.canBuy) return "rent";
    if (!p.canRent) return "buy";
    if (initialMode) return initialMode;
    try {
      const saved = localStorage.getItem(MODE_KEY);
      if (saved === "rent" || saved === "buy") return saved;
    } catch {}
    return "rent";
  });

  // Prefilled from the shopper's saved event date so the step opens ready.
  const [draft, setDraft] = useState(date ?? "");
  const [qty, setQty] = useState(1);
  const [selectedSellingPlanId, setSelectedSellingPlanId] = useState<string | undefined>(undefined);

  // Selling plans (Downpay split payments) available for the active mode.
  const sellingPlans: MappedSellingPlan[] = mode === "rent" ? p.rentSellingPlans : p.buySellingPlans;
  const selectedPlan = sellingPlans.find((plan) => plan.id === selectedSellingPlanId);

  // Restore this product's saved pricing inputs for the active mode.
  useEffect(() => {
    const saved = readPricing(p.slug, mode);
    if (!saved) return;
    setQty(saved.qty > 0 ? saved.qty : 1);
    if (saved.date && !draft) setDraft(saved.date);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.slug, mode]);

  const currency = p.currencyCode || "USD";
  const unit = mode === "rent" ? p.rentAmount : p.buyAmount;
  const subtotal = unit * qty;
  const dueToday = selectedPlan ? selectedPlan.checkoutChargeAmount * qty : subtotal;
  const remainingBalance = selectedPlan ? Math.max(0, subtotal - dueToday) : 0;


  useEffect(() => {
    writePricing(p.slug, mode, { mode, qty, date: draft });
  }, [p.slug, mode, qty, draft]);

  // Toggling rent/buy never touches the date: it is stored separately and
  // saved globally the moment it is picked, so it survives reopening too.
  const pickDate = (next: string) => {
    setDraft(next);
    if (next) setDate(next);
  };

  const pickMode = (m: Mode) => {
    setMode(m);
    try { localStorage.setItem(MODE_KEY, m); } catch {}
  };
  const [busy, setBusy] = useState(false);

  const bouquet = p.giftBouquet;
  const check = validateEventDate(draft || null);
  const copy = ctaCopy({ shipsInstantly: p.shipsInstantly, eventDate: draft || null, giftBouquet: bouquet });
  const label = mode === "rent" ? copy.rentLabel : copy.buyLabel;
  const price = mode === "rent" ? p.price : p.buyPrice;
  // A variant Shopify reports as unsold-out is required: adding an unavailable
  // one makes Shopify drop the line and the cart would look empty.
  const variantId = mode === "rent" ? p.rentVariantId : p.buyVariantId;
  const unavailable = !p.available || !variantId;
  const blocked = bouquet
    ? unavailable
    : unavailable || !draft || !check.ok || (check.instantOnly && !p.shipsInstantly);

    const confirm = async () => {
    if (blocked || busy) return;
    setBusy(true);
    if (draft) setDate(draft);
    const selectedVariantId = mode === "rent" ? p.rentVariantId : p.buyVariantId;
    await addItem({
      variantId: selectedVariantId,
      productId: selectedVariantId,
      slug: p.slug,
      name: p.name,
      price: mode === "rent" ? p.price : p.buyPrice,
      img: p.img,
      qty,
      mode,
      sellingPlanId: selectedPlan?.id,
      checkoutChargeAmount: selectedPlan?.checkoutChargeAmount,
      selectedOptions: [],
    });
    const numericPrice = parseFloat(
      (mode === "rent" ? p.price : p.buyPrice).replace(/[^0-9.]/g, ""),
    ) || 0;
    trackMetaEvent("AddToCart", {
      content_ids: [gidToNumericId(selectedVariantId)],
      content_name: p.name,
      content_type: "product",
      value: numericPrice * qty,
      currency: "USD",
      quantity: qty,
    });
    setBusy(false);
    onClose();
    setCartOpen(true);
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center sm:p-4">
      <div className="absolute inset-0 bg-foreground/50 backdrop-blur-md" onClick={onClose} />
      <div className="relative w-full sm:max-w-[26rem] max-h-[92vh] overflow-y-auto bg-card border border-border rounded-t-3xl sm:rounded-2xl shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 grid place-items-center rounded-full bg-background/80 backdrop-blur hover:bg-muted transition-colors"
          aria-label="Close"
        >
          <X className="w-4 h-4" strokeWidth={1.5} />
        </button>

        <div className="flex gap-4 px-5 pt-5 sm:px-7">
          <div className="w-20 shrink-0 overflow-hidden rounded-xl bg-ivory ring-1 ring-border">
            <img src={p.img} alt={p.name} className="w-full h-full object-cover aspect-[4/5]" />
          </div>
          <div className="min-w-0 pr-8">
            <h3 className="serif text-xl leading-snug">{p.name}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{price} {mode === "rent" ? "rental" : "purchase"}</p>
            <p className="mt-1 text-[11px] tracking-[0.14em] uppercase text-bordeaux">
              {p.shipsInstantly ? "Available now" : "Made to order"}
            </p>
          </div>
        </div>


        <div className="px-5 pt-5 sm:px-7">
          {p.canBuy && p.canRent ? (
            <div className="grid grid-cols-2 gap-2 rounded-full bg-ivory p-1">
              {(["rent", "buy"] as Mode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => pickMode(m)}
                  aria-pressed={mode === m}
                  className={`rounded-full px-3 py-2 text-[11px] uppercase tracking-widest transition-all ${
                    mode === m ? "bg-bordeaux text-primary-foreground shadow-sm" : "text-foreground/70 hover:text-bordeaux"
                  }`}
                >
                  {m === "rent" ? `Rent ${p.price}` : `Buy ${p.buyPrice}`}
                </button>
              ))}
            </div>
          ) : (
            <p className="rounded-full bg-ivory px-4 py-2.5 text-center text-[11px] uppercase tracking-widest text-foreground/70">
              {p.canRent ? `Rental only — ${p.price}` : `Purchase only — ${p.buyPrice}`}
            </p>
          )}

          {sellingPlans.length > 0 && !bouquet && (
            <div className="mt-4 rounded-2xl border border-border bg-ivory/60 px-4 py-3">
              <div className="flex items-center gap-2 mb-2">
                <CreditCard className="w-3.5 h-3.5 text-bordeaux" strokeWidth={1.8} />
                <span className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Payment option</span>
              </div>
              <div className="grid grid-cols-2 gap-2 rounded-full bg-background p-1 ring-1 ring-border">
                <button
                  type="button"
                  onClick={() => setSelectedSellingPlanId(undefined)}
                  aria-pressed={!selectedSellingPlanId}
                  className={`rounded-full px-3 py-2 text-[11px] uppercase tracking-widest transition-all ${
                    !selectedSellingPlanId ? "bg-bordeaux text-primary-foreground shadow-sm" : "text-foreground/70 hover:text-bordeaux"
                  }`}
                >
                  Pay in full
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedSellingPlanId(sellingPlans[0]?.id)}
                  aria-pressed={Boolean(selectedSellingPlanId)}
                  className={`rounded-full px-3 py-2 text-[11px] uppercase tracking-widest transition-all ${
                    selectedSellingPlanId ? "bg-bordeaux text-primary-foreground shadow-sm" : "text-foreground/70 hover:text-bordeaux"
                  }`}
                >
                  Split payment
                </button>
              </div>
              {selectedPlan && (
                <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                  Pay {money(selectedPlan.checkoutChargeAmount, currency)} today. Remaining balance collected automatically.
                </p>
              )}
            </div>
          )}

          <div className="mt-4 rounded-2xl border border-border bg-ivory/60 px-4 py-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                Quantity
              </span>
              <div className="flex items-center gap-1 rounded-full bg-background ring-1 ring-border">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="h-8 w-8 rounded-full text-sm hover:text-bordeaux disabled:opacity-40"
                  disabled={qty <= 1}
                >
                  −
                </button>
                <span className="w-6 text-center text-sm tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(20, q + 1))}
                  aria-label="Increase quantity"
                  className="h-8 w-8 rounded-full text-sm hover:text-bordeaux"
                >
                  +
                </button>
              </div>
            </div>

            <dl className="mt-3 space-y-1.5 text-[13px]">
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">
                  {mode === "rent" ? "Rental" : "Purchase"} × {qty}
                </dt>
                <dd className="tabular-nums">{money(subtotal, currency)}</dd>
              </div>
              {selectedPlan && (
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Remaining balance</dt>
                  <dd className="tabular-nums">{money(remainingBalance, currency)}</dd>
                </div>
              )}
              <div className="flex items-center justify-between border-t border-border pt-1.5">
                <dt className="text-[11px] uppercase tracking-[0.16em]">Due today</dt>
                <dd className="tabular-nums">
                  {money(dueToday, currency)}{" "}
                  <span className="text-[11px] text-muted-foreground">{currency}</span>
                </dd>
              </div>
            </dl>
          </div>

          {!bouquet && (
            <p className="mt-4 text-center text-[11px] tracking-[0.16em] uppercase text-muted-foreground">
              Choose your event date
            </p>
          )}
        </div>

        {!bouquet && (
          <div className="px-5 pt-3 sm:px-7">
            <EventCalendar value={draft} onChange={pickDate} />
          </div>
        )}

        <div className="sticky bottom-0 mt-5 px-5 sm:px-7 pb-6 pt-4 bg-card border-t border-border">
          {!bouquet && check.error && <p className="text-center text-[12px] text-bordeaux leading-relaxed">{check.error}</p>}
          {(bouquet || !check.error) && (
            <div className="space-y-1">
              <p className="text-center text-[12px] text-muted-foreground leading-relaxed">
                {!bouquet && draft ? check.note ?? copy.line : copy.line}
              </p>
              {copy.secondaryLine && (
                <p className="text-center text-[12px] text-bordeaux leading-relaxed">
                  {copy.secondaryLine}
                  {bouquet && (
                    <>
                      {" "}
                      <Link to="/contact" className="underline underline-offset-2" onClick={onClose}>
                        Contact our florist to check rush options
                      </Link>
                      .
                    </>
                  )}
                </p>
              )}
            </div>
          )}
          <button
            type="button"
            disabled={blocked || busy}
            onClick={confirm}
            className="mt-3 w-full rounded-full bg-gradient-to-r from-bordeaux to-primary text-primary-foreground px-6 py-3.5 text-xs uppercase tracking-widest shadow-sm hover:shadow-lg hover:brightness-110 active:scale-[0.98] disabled:opacity-40 disabled:shadow-none transition-all duration-300"
          >
            {busy ? "Adding…" : unavailable ? "Currently unavailable" : !bouquet && !draft ? "Select a date" : label}
          </button>
          <Link
            to="/flowers/$slug"
            params={{ slug: p.slug }}
            onClick={onClose}
            className="mt-3 block text-center text-[11px] tracking-[0.16em] uppercase text-muted-foreground hover:text-bordeaux transition-colors"
          >
            View full details
          </Link>
        </div>
      </div>
    </div>
  );
}
