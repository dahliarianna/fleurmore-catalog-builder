import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { X, Minus, Plus, Trash2, ArrowRight, Loader2, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { priceLow } from "@/components/shop-data";
import { CartAddOn } from "@/components/cart-addon";



export function CartDrawer() {
  const navigate = useNavigate();
  const { items, open, setOpen, isLoading, isSyncing, updateQuantity, removeItem, getCheckoutUrl, syncCart } = useCartStore();
  const totalItems = items.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = items.reduce((sum, item) => sum + priceLow(item.price) * item.qty, 0);
  const dueToday = items.reduce((sum, item) => sum + (item.sellingPlanId && item.checkoutChargeAmount !== undefined ? item.checkoutChargeAmount * item.qty : priceLow(item.price) * item.qty), 0);
  const remainingBalance = totalPrice - dueToday;
  const hasSplitPayment = items.some((i) => i.sellingPlanId && i.checkoutChargeAmount !== undefined);
  const currencyLabel = items[0]?.price?.match(/^\$/)?.[0] ?? "$";


  useEffect(() => {
    if (open) syncCart();
  }, [open, syncCart]);

  // Send shoppers to the on-site review page; the hand-off to secure checkout happens there.
  const handleCheckout = () => {
    setOpen(false);
    navigate({ to: "/checkout" });
  };

  return (
    <>
      {/* Overlay */}
      <div
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-50 bg-primary/40 backdrop-blur-sm transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        aria-hidden={!open}
      />

      {/* Drawer */}
      <aside
        className={`fixed right-0 top-0 z-50 h-full w-full sm:max-w-md bg-background shadow-2xl flex flex-col transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-label="Shopping cart"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border flex-shrink-0">
          <h2 className="serif text-2xl">Shopping Cart</h2>
          <button onClick={() => setOpen(false)} aria-label="Close cart" className="p-2 hover:opacity-70 transition-opacity">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 min-h-0">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="w-12 h-12 text-muted-foreground mb-4" strokeWidth={1} />
              <p className="serif text-xl mb-2">Your cart is empty</p>
              <p className="text-sm text-muted-foreground mb-6">Add a piece to get started.</p>
              <button
                onClick={() => setOpen(false)}
                className="border border-primary px-6 py-2.5 text-xs uppercase tracking-widest hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                Browse the shop
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {items.map((item) => (
                <div key={`${item.variantId}:${item.sellingPlanId || "full"}`} className="flex gap-4">
                  <div className="w-16 h-20 bg-ivory overflow-hidden flex-shrink-0 ring-1 ring-border">
                    <img src={item.img} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="serif text-sm leading-snug truncate">{item.name}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {item.mode === "buy" ? "Purchase" : "Rental"}
                      {item.sellingPlanId ? " · Split payment" : ""}
                    </p>
                    <p className="text-sm font-medium mt-1">{item.price}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        onClick={() => updateQuantity(item.variantId, item.qty - 1, item.sellingPlanId)}
                        className="w-6 h-6 grid place-items-center border border-border rounded-full hover:bg-muted transition-colors"
                        aria-label="Decrease quantity"
                        disabled={isLoading}
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-sm w-8 text-center tabular-nums">{item.qty}</span>
                      <button
                        onClick={() => updateQuantity(item.variantId, item.qty + 1, item.sellingPlanId)}
                        className="w-6 h-6 grid place-items-center border border-border rounded-full hover:bg-muted transition-colors"
                        aria-label="Increase quantity"
                        disabled={isLoading}
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => removeItem(item.variantId, item.sellingPlanId)}
                        className="ml-auto p-1 text-muted-foreground hover:text-bordeaux transition-colors"
                        aria-label="Remove item"
                        disabled={isLoading}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="flex-shrink-0 border-t border-border px-6 py-5 space-y-4 bg-background">
            <CartAddOn />
            <div className="space-y-2 text-sm">

              <div className="flex items-baseline justify-between">
                <span className="text-muted-foreground">
                  {totalItems} {totalItems === 1 ? "item" : "items"}
                </span>
                <span className="tabular-nums">{currencyLabel}{hasSplitPayment ? dueToday.toFixed(2) : totalPrice.toFixed(2)}</span>
              </div>
              {hasSplitPayment && remainingBalance > 0 && (
                <div className="flex items-baseline justify-between text-xs text-muted-foreground">
                  <span>Remaining balance collected later</span>
                  <span className="tabular-nums">{currencyLabel}{remainingBalance.toFixed(2)}</span>
                </div>
              )}
              <div className="border-t border-border pt-2 flex items-baseline justify-between">
                <span className="text-xs uppercase tracking-widest">{hasSplitPayment ? "Due today" : "Subtotal"}</span>
                <span className="serif text-2xl">
                  {currencyLabel}{hasSplitPayment ? dueToday.toFixed(2) : totalPrice.toFixed(2)}
                </span>
              </div>
            </div>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Tax and shipping are calculated at checkout.
            </p>

            <button
              onClick={handleCheckout}
              disabled={isLoading || isSyncing || !getCheckoutUrl()}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-bordeaux to-primary text-primary-foreground px-6 py-3.5 text-sm uppercase tracking-widest shadow-md hover:shadow-lg hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {isLoading || isSyncing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  Review order <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
            <p className="text-center text-xs text-muted-foreground">
              Guest checkout available — no account required
            </p>
          </div>
        )}
      </aside>
    </>
  );
}
