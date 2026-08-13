import type { MappedProduct } from "@/lib/shopify";

/** Discount code applied when a shopper reserves a full three-piece set. */
export const FULL_SET_DISCOUNT_CODE = "FULLSET10";
export const FULL_SET_DISCOUNT_PERCENT = 10;

/** Internal, non-catalog items that must never surface in merchandising. */
export function isCatalogProduct(p: MappedProduct): boolean {
  return p.slug !== "refundable-damage-deposit" && !!p.rentVariantId;
}

const lower = (p: MappedProduct) => p.tags.map((t) => t.toLowerCase());

/** The live Shopify collection a product belongs to (Atelier / Solstice / Midnight). */
export function collectionOf(p: MappedProduct): { handle: string; title: string } | null {
  return p.collections[0] ?? null;
}

export function sameCollection(a: MappedProduct, b: MappedProduct): boolean {
  const handles = new Set(a.collections.map((c) => c.handle));
  return b.collections.some((c) => handles.has(c.handle));
}

export function isCenterpiece(p: MappedProduct): boolean {
  return p.cat === "Centerpieces" || lower(p).some((t) => t.includes("centerpiece"));
}

export function isAisle(p: MappedProduct): boolean {
  return lower(p).some((t) => t.includes("aisle"));
}

export function isWelcome(p: MappedProduct): boolean {
  return lower(p).some((t) => t.includes("welcome-table") || t.includes("entry-arrangements"));
}

export function isBarAccent(p: MappedProduct): boolean {
  return p.cat === "Bar & Accent" || lower(p).some((t) => t.includes("bar-arrangements") || t.includes("bar-accent"));
}

/**
 * Picks recommendations for "Complete the Look": Shopify's own recommendation
 * order, narrowed to the current product's collection when it has one.
 */
export function completeTheLook(
  current: MappedProduct,
  recommendations: MappedProduct[],
  fallback: MappedProduct[],
  limit = 4,
): MappedProduct[] {
  const pool = [...recommendations, ...fallback].filter(
    (p) => isCatalogProduct(p) && p.slug !== current.slug,
  );
  const seen = new Set<string>();
  const unique = pool.filter((p) => (seen.has(p.slug) ? false : (seen.add(p.slug), true)));

  const hasCollection = current.collections.length > 0;
  const inCollection = hasCollection ? unique.filter((p) => sameCollection(current, p)) : [];
  const rest = unique.filter((p) => !inCollection.includes(p));
  return [...inCollection, ...rest].slice(0, limit);
}

/** Finds the matching aisle + entryway pieces for the full-set bundle. */
export function fullSetPartners(
  current: MappedProduct,
  all: MappedProduct[],
): { aisle: MappedProduct | null; entry: MappedProduct | null } {
  const pool = all.filter((p) => isCatalogProduct(p) && p.slug !== current.slug && p.available);
  const preferred = current.collections.length
    ? pool.filter((p) => sameCollection(current, p))
    : [];
  const pick = (test: (p: MappedProduct) => boolean) =>
    preferred.find(test) ?? pool.find(test) ?? null;

  const aisle = pick(isAisle);
  const entry = pick((p) => isWelcome(p) && p.slug !== aisle?.slug);
  return { aisle, entry };
}

/** Finds one bar accent that matches the collections already in the cart. */
export function barAccentFor(
  cartSlugs: string[],
  all: MappedProduct[],
): MappedProduct | null {
  const inCart = all.filter((p) => cartSlugs.includes(p.slug));
  const handles = new Set(inCart.flatMap((p) => p.collections.map((c) => c.handle)));
  const pool = all.filter(
    (p) => isCatalogProduct(p) && p.available && isBarAccent(p) && !cartSlugs.includes(p.slug),
  );
  return (
    pool.find((p) => p.collections.some((c) => handles.has(c.handle))) ?? pool[0] ?? null
  );
}

export const money = (n: number, currency = "USD") => {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: n % 1 === 0 ? 0 : 2,
    }).format(n);
  } catch {
    return `$${n}`;
  }
};

export function bundleTotals(products: MappedProduct[]) {
  const full = products.reduce((sum, p) => sum + p.rentAmount, 0);
  const discounted = full * (1 - FULL_SET_DISCOUNT_PERCENT / 100);
  return { full, discounted, saving: full - discounted };
}
