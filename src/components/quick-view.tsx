import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Mail, X } from "lucide-react";
import type { MappedProduct } from "@/lib/shopify";

/** Photo-first popup: scroll the shots, then link to enquire or view the full page. */
export function QuickViewSheet({
  p,
  priceLabel,
  onClose,
  // onAddToCart kept in signature for call-site compatibility — no longer used
  onAddToCart: _onAddToCart,
}: {
  p: MappedProduct;
  priceLabel: string;
  onAddToCart?: () => void;
  onClose: () => void;
}) {
  const shots = (p.gallery?.length ? p.gallery : [p.img]).filter(Boolean);
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const jump = (i: number) => {
    setActive(i);
    const el = scroller.current?.children[i] as HTMLElement | undefined;
    el?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
  };

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    const i = Math.round(el.scrollTop / Math.max(el.clientHeight, 1));
    setActive(Math.min(Math.max(i, 0), shots.length - 1));
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center sm:p-4">
      <div className="absolute inset-0 bg-foreground/50 backdrop-blur-md" onClick={onClose} />
      <div
        role="dialog"
        aria-label={`Quick view: ${p.name}`}
        className="relative w-full sm:max-w-[28rem] max-h-[92vh] overflow-hidden flex flex-col bg-card border border-border rounded-t-3xl sm:rounded-2xl shadow-2xl"
      >
        <button
          onClick={onClose}
          className="absolute top-3 left-3 z-10 w-9 h-9 grid place-items-center rounded-full bg-background/90 backdrop-blur shadow-sm ring-1 ring-border hover:bg-muted transition-colors"
          aria-label="Close quick view"
        >
          <X className="w-4 h-4" strokeWidth={1.5} />
        </button>

        <div className="flex gap-2 p-2 pb-0 min-h-0">
          <div
            ref={scroller}
            onScroll={onScroll}
            className="flex-1 min-w-0 overflow-y-auto snap-y snap-mandatory rounded-xl bg-ivory max-h-[52vh] sm:max-h-[58vh] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {shots.map((src, i) => (
              <div key={src + i} className="snap-start">
                <img
                  src={src}
                  alt={`${p.name} — photo ${i + 1}`}
                  className="w-full aspect-[4/5] object-cover"
                  loading={i === 0 ? "eager" : "lazy"}
                />
              </div>
            ))}
          </div>

          {shots.length > 1 && (
            <div className="flex flex-col gap-2 overflow-y-auto pr-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {shots.map((src, i) => (
                <button
                  key={"t" + i}
                  type="button"
                  onClick={() => jump(i)}
                  aria-label={`Photo ${i + 1}`}
                  aria-pressed={active === i}
                  className={`w-14 shrink-0 overflow-hidden rounded-lg ring-1 transition-all ${
                    active === i ? "ring-2 ring-bordeaux" : "ring-border opacity-70 hover:opacity-100"
                  }`}
                >
                  <img src={src} alt="" className="w-full aspect-[4/5] object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="px-5 pt-4 sm:px-6">
          <h3 className="serif text-2xl leading-snug pr-10">{p.name}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{priceLabel}</p>
          <p className="mt-1 text-[10px] tracking-[0.16em] uppercase text-bordeaux">
            {p.shipsInstantly ? "Ready to ship" : "Made to order"}
          </p>
          {p.blurb && (
            <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground line-clamp-4">{p.blurb}</p>
          )}
        </div>

        <div className="mt-4 px-5 sm:px-6 pb-6 pt-4 bg-card border-t border-border space-y-3">
          <Link
            to="/contact"
            onClick={onClose}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-bordeaux to-primary text-primary-foreground px-6 py-3.5 text-xs uppercase tracking-widest shadow-sm hover:shadow-lg hover:brightness-110 active:scale-[0.98] transition-all duration-300"
          >
            <Mail className="w-4 h-4" strokeWidth={1.5} /> Enquire about this piece
          </Link>
          <Link
            to="/flowers/$slug"
            params={{ slug: p.slug }}
            onClick={onClose}
            className="block text-center text-[11px] tracking-[0.16em] uppercase text-muted-foreground hover:text-bordeaux transition-colors"
          >
            View full details
          </Link>
        </div>
      </div>
    </div>
  );
}
