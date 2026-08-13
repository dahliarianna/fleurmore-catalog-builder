import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Search as SearchIcon, Clock, Plus, X } from "lucide-react";
import { getAllProducts } from "@/lib/products.functions";
import { searchProducts, suggestFacets } from "@/lib/search";
import { Highlight } from "@/components/search-highlight";
import { formatPriceRange } from "@/components/shop-data";
import { DEPOSIT_PRODUCT_HANDLE } from "@/lib/deposit";

const RECENT_KEY = "fleurmore:recent-searches";
const MAX_RECENT = 5;

function readRecent(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((x) => typeof x === "string").slice(0, MAX_RECENT) : [];
  } catch {
    return [];
  }
}

function pushRecent(term: string): string[] {
  const t = term.trim();
  if (!t) return readRecent();
  const next = [t, ...readRecent().filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, MAX_RECENT);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable */
  }
  return next;
}

type Row =
  | { kind: "product"; id: string; slug: string; name: string; img: string; price: string }
  | { kind: "facet"; id: string; label: string; word: string; count: number }
  | { kind: "recent"; id: string; term: string };

/**
 * Search input with an autocomplete panel built from the same catalog index
 * `/search` uses: matching products, refinement words, and recent searches.
 */
export function SearchSuggest({
  value,
  onChange,
  onSubmit,
  placeholder,
  className,
  inputClassName,
  autoFocus,
  showClear,
  ariaLabel = "Search Fleurmore florals",
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: (v: string) => void;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  autoFocus?: boolean;
  showClear?: boolean;
  ariaLabel?: string;
}) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [recent, setRecent] = useState<string[]>([]);
  const wrap = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = `search-suggest-list-${useId()}`;

  useEffect(() => setRecent(readRecent()), []);

  // Focus imperatively (not the autoFocus attribute) so callers can keep the
  // keyboard closed on touch devices, where the flag resolves after mount.
  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  const term = value.trim();

  const { data: all } = useQuery({
    queryKey: ["shopify-products"],
    queryFn: () => getAllProducts(),
    enabled: open,
    staleTime: 5 * 60 * 1000,
  });

  const catalog = useMemo(
    () => (all ?? []).filter((p) => p.slug !== DEPOSIT_PRODUCT_HANDLE),
    [all],
  );

  const rows = useMemo<Row[]>(() => {
    if (term === "") return recent.map((t, i) => ({ kind: "recent", id: `r-${i}`, term: t }));
    const products = searchProducts(catalog, term).slice(0, 5);
    const facets = suggestFacets(catalog, term);
    return [
      ...products.map((p) => ({
        kind: "product" as const,
        id: `p-${p.slug}`,
        slug: p.slug,
        name: p.name,
        img: p.img,
        price: formatPriceRange(p.price, p.buyPrice),
      })),
      ...facets.map((f) => ({ kind: "facet" as const, id: `f-${f.word}`, ...f })),
    ];
  }, [catalog, term, recent]);

  useEffect(() => setActive(-1), [term]);

  // close on outside click
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
    };
  }, [open]);

  const words = useMemo(() => term.toLowerCase().split(/\s+/).filter(Boolean), [term]);

  /** Dismiss the on-screen keyboard before navigating away on touch devices. */
  const blurInput = () => {
    const el = wrap.current?.querySelector("input");
    (el as HTMLInputElement | null)?.blur();
  };

  const submit = (v: string) => {
    setRecent(pushRecent(v));
    setOpen(false);
    setActive(-1);
    blurInput();
    onSubmit(v);
  };

  const choose = (row: Row) => {
    if (row.kind === "product") {
      setRecent(pushRecent(term));
      setOpen(false);
      blurInput();
      navigate({ to: "/flowers/$slug", params: { slug: row.slug } });
      return;
    }
    if (row.kind === "facet") {
      const next = `${term} ${row.word}`.trim();
      onChange(next);
      setActive(-1);
      return;
    }
    onChange(row.term);
    submit(row.term);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setOpen(false);
      setActive(-1);
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (rows.length === 0) return;
      e.preventDefault();
      setOpen(true);
      setActive((i) => {
        const d = e.key === "ArrowDown" ? 1 : -1;
        const n = i + d;
        if (n < 0) return rows.length - 1;
        if (n >= rows.length) return 0;
        return n;
      });
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (open && active >= 0 && rows[active]) choose(rows[active]);
      else submit(value);
    }
  };

  const panelOpen = open && rows.length > 0;

  return (
    <div ref={wrap} className={`relative ${className ?? ""}`}>
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        
        role="combobox"
        aria-expanded={panelOpen}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 && rows[active] ? rows[active].id : undefined}
        aria-label={ariaLabel}
        placeholder={placeholder}
        className={
          inputClassName ??
          "bg-transparent outline-none placeholder:text-muted-foreground/60 w-48 text-base sm:text-sm"
        }
      />
      {showClear && value !== "" && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      {panelOpen && (
        <div
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-50 max-h-[60svh] overflow-y-auto overscroll-contain border border-border bg-card shadow-xl sm:min-w-[20rem]"
        >
          {rows.map((row, i) => {
            const highlighted = i === active;
            const base = `flex w-full items-center gap-3 px-3 py-3 text-left transition-colors ${
              highlighted ? "bg-blush/50" : "hover:bg-blush/40"
            }`;
            if (row.kind === "product") {
              return (
                <button
                  key={row.id}
                  id={row.id}
                  role="option"
                  aria-selected={highlighted}
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(row)}
                  className={base}
                >
                  <img src={row.img} alt="" className="h-11 w-9 shrink-0 object-cover bg-ivory" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm">
                      <Highlight text={row.name} words={words} />
                    </span>
                    <span className="block text-xs text-muted-foreground">{row.price}</span>
                  </span>
                </button>
              );
            }
            if (row.kind === "facet") {
              return (
                <button
                  key={row.id}
                  id={row.id}
                  role="option"
                  aria-selected={highlighted}
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(row)}
                  className={`${base} border-t border-border/50`}
                >
                  <Plus className="h-3.5 w-3.5 shrink-0 text-bordeaux" />
                  <span className="min-w-0 flex-1 truncate text-[13px]">
                    <span className="text-muted-foreground">{term} +</span> {row.label}
                  </span>
                  <span className="text-[11px] text-muted-foreground">{row.count}</span>
                </button>
              );
            }
            return (
              <button
                key={row.id}
                id={row.id}
                role="option"
                aria-selected={highlighted}
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(row)}
                className={base}
              >
                <Clock className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1 truncate text-[13px]">{row.term}</span>
              </button>
            );
          })}
          {term !== "" && (
            <button
              type="button"
              onClick={() => submit(value)}
              className="flex w-full items-center gap-2 border-t border-border/50 px-3 py-2.5 text-left text-[11px] uppercase tracking-[0.14em] text-muted-foreground hover:bg-blush/40 hover:text-bordeaux"
            >
              <SearchIcon className="h-3.5 w-3.5" /> See all results for "{term}"
            </button>
          )}
        </div>
      )}
    </div>
  );
}
