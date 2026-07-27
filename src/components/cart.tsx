import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { X, Minus, Plus, ShoppingBag } from "lucide-react";

export type PurchaseMode = "rent" | "buy";

export type CartItem = {
  slug: string;
  name: string;
  price: string;
  img: string;
  qty: number;
  mode: PurchaseMode;
};

export const itemKey = (slug: string, mode: PurchaseMode) => `${slug}:${mode}`;

type CartCtx = {
  items: CartItem[];
  count: number;
  add: (item: Omit<CartItem, "qty" | "mode">, qty?: number, mode?: PurchaseMode) => void;
  setQty: (slug: string, qty: number, mode?: PurchaseMode) => void;
  remove: (slug: string, mode?: PurchaseMode) => void;
  clear: () => void;
  open: boolean;
  setOpen: (v: boolean) => void;
};


const Ctx = createContext<CartCtx | null>(null);
const KEY = "fleurmore-cart-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [open, setOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {}
    }
  }, [items, hydrated]);

  const add: CartCtx["add"] = (item, qty = 1, mode = "rent") => {
    setItems((prev) => {
      const existing = prev.find((p) => p.slug === item.slug && (p.mode ?? "rent") === mode);
      if (existing) {
        return prev.map((p) => p.slug === item.slug && (p.mode ?? "rent") === mode ? { ...p, qty: p.qty + qty } : p);
      }
      return [...prev, { ...item, qty, mode }];
    });
    setOpen(true);
  };

  const match = (p: CartItem, slug: string, mode: PurchaseMode) => p.slug === slug && (p.mode ?? "rent") === mode;

  const setQty: CartCtx["setQty"] = (slug, qty, mode = "rent") => {
    setItems((prev) => qty <= 0
      ? prev.filter((p) => !match(p, slug, mode))
      : prev.map((p) => match(p, slug, mode) ? { ...p, qty } : p));
  };

  const remove: CartCtx["remove"] = (slug, mode = "rent") => setItems((prev) => prev.filter((p) => !match(p, slug, mode)));

  const clear = () => setItems([]);

  const count = items.reduce((n, i) => n + i.qty, 0);

  return (
    <Ctx.Provider value={{ items, count, add, setQty, remove, clear, open, setOpen }}>
      {children}
      <CartDrawer />
    </Ctx.Provider>
  );
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used within CartProvider");
  return c;
}

function priceLow(p: string) {
  const m = p.match(/\$(\d+(?:\.\d+)?)/);
  return m ? parseFloat(m[1]) : 0;
}

function CartDrawer() {
  const { items, open, setOpen, setQty, remove, count } = useCart();
  const subtotal = items.reduce((s, i) => s + priceLow(i.price) * i.qty, 0);

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/40 z-50" onClick={() => setOpen(false)} />}
      <aside
        className={`fixed right-0 top-0 h-full w-full sm:w-[420px] bg-background z-50 border-l border-border shadow-2xl transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"} flex flex-col`}
        aria-hidden={!open}
      >
        <div className="flex items-center justify-between px-6 h-16 border-b border-border">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4" />
            <span className="text-sm uppercase tracking-widest">Your Cart ({count})</span>
          </div>
          <button onClick={() => setOpen(false)} aria-label="Close cart"><X className="w-5 h-5" /></button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="p-10 text-center text-muted-foreground">
              <p className="serif text-2xl text-foreground mb-3">Your cart is empty</p>
              <p className="text-sm">Add a bouquet, centerpiece, or boutonniere to get started.</p>
              <Link to="/flowers" onClick={() => setOpen(false)} className="inline-block mt-6 border border-primary px-6 py-3 text-xs uppercase tracking-widest hover:bg-primary hover:text-primary-foreground transition-colors">
                Shop Florals
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {items.map((i) => (
                <li key={itemKey(i.slug, i.mode ?? "rent")} className="p-4 flex gap-4">
                  <Link to="/flowers/$slug" params={{ slug: i.slug }} onClick={() => setOpen(false)} className="shrink-0">
                    <img src={i.img} alt={i.name} className="w-20 h-24 object-cover bg-muted" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link to="/flowers/$slug" params={{ slug: i.slug }} onClick={() => setOpen(false)} className="serif text-base leading-snug hover:text-bordeaux block">
                      {i.name}
                    </Link>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="border border-border px-2 py-0.5 text-[10px] uppercase tracking-widest text-muted-foreground">
                        {(i.mode ?? "rent") === "buy" ? "Buy" : "Rent"}
                      </span>
                      <span className="text-xs text-muted-foreground">{i.price}</span>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-border">
                        <button onClick={() => setQty(i.slug, i.qty - 1, i.mode ?? "rent")} className="w-8 h-8 grid place-items-center hover:bg-muted" aria-label="Decrease"><Minus className="w-3 h-3" /></button>
                        <span className="w-8 text-center text-sm">{i.qty}</span>
                        <button onClick={() => setQty(i.slug, i.qty + 1, i.mode ?? "rent")} className="w-8 h-8 grid place-items-center hover:bg-muted" aria-label="Increase"><Plus className="w-3 h-3" /></button>
                      </div>
                      <button onClick={() => remove(i.slug, i.mode ?? "rent")} className="text-xs uppercase tracking-widest text-muted-foreground hover:text-bordeaux">Remove</button>
                    </div>
                  </div>
                </li>
              ))}

            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-border p-6 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="uppercase tracking-widest text-muted-foreground">Estimated subtotal</span>
              <span className="serif text-xl">${subtotal.toFixed(2)}</span>
            </div>
            <p className="text-[11px] text-muted-foreground">Rental deposit, shipping, and taxes calculated at checkout.</p>
            <Link to="/checkout" onClick={() => setOpen(false)} className="block text-center bg-bordeaux text-primary-foreground px-6 py-4 text-sm uppercase tracking-widest hover:opacity-90 transition-opacity">
              Checkout
            </Link>
            <button onClick={() => setOpen(false)} className="block w-full text-center text-xs uppercase tracking-widest text-muted-foreground hover:text-bordeaux">
              Continue shopping
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
