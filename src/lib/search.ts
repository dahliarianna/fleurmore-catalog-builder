import type { MappedProduct } from "@/lib/shopify";
import { colorFamiliesOf, colorFamilyByKey } from "@/lib/colors";

/** Split a typed term into the words the matcher uses. */
export function searchWords(term: string): string[] {
  return term.trim().toLowerCase().split(/\s+/).filter(Boolean);
}

/** Named, user-facing chunks of a product that a search word can hit. */
function fields(p: MappedProduct): { label: string; text: string }[] {
  const families = colorFamiliesOf(p)
    .map((k) => colorFamilyByKey[k]?.label ?? k)
    .join(" ");
  return [
    { label: "name", text: p.name },
    { label: "category", text: `${p.cat} ${p.sub?.replace(/-/g, " ") ?? ""}` },
    { label: "palette", text: `${p.tag ?? ""} ${families}` },
    { label: "size", text: p.sizeLabel ?? "" },
    { label: "description", text: `${p.blurb ?? ""} ${(p.details ?? []).join(" ")}` },
    {
      label: "availability",
      text: p.shipsInstantly ? "ships instantly available now in stock" : "made to order preorder",
    },
  ];
}

/** Everything a shopper might reasonably type to find this product. */
function haystack(p: MappedProduct): string {
  return fields(p)
    .map((f) => f.text)
    .join(" ")
    .toLowerCase();
}

/** Which named fields the given words matched, in field order. */
export function matchFields(p: MappedProduct, words: string[]): string[] {
  if (words.length === 0) return [];
  return fields(p)
    .filter((f) => {
      const text = f.text.toLowerCase();
      return words.some((w) => text.includes(w));
    })
    .map((f) => f.label);
}

/** Multi-word AND matching: every word must appear somewhere in the product. */
export function searchProducts<T extends MappedProduct>(products: T[], term: string): T[] {
  const words = searchWords(term);
  if (words.length === 0) return [];
  return products.filter((p) => {
    const hay = haystack(p);
    return words.every((w) => hay.includes(w));
  });
}

/** Same matcher, for in-page filtering where an empty term means "keep everything". */
export function matchesSearch(p: MappedProduct, term: string): boolean {
  const words = searchWords(term);
  if (words.length === 0) return true;
  const hay = haystack(p);
  return words.every((w) => hay.includes(w));
}

/** A word the shopper can append to narrow the current result set. */
export type FacetSuggestion = { label: string; word: string; count: number };

/** Refinement words derived from the products that currently match `term`. */
export function suggestFacets(
  products: MappedProduct[],
  term: string,
  limit = 4,
): FacetSuggestion[] {
  const words = searchWords(term);
  if (words.length === 0) return [];
  const matched = searchProducts(products, term);
  if (matched.length === 0) return [];

  const seen = new Map<string, FacetSuggestion>();
  const add = (label: string, count: number) => {
    const word = label.toLowerCase();
    if (!word || count === 0 || count === matched.length) return;
    if (words.some((w) => word.includes(w) || w.includes(word))) return;
    const prev = seen.get(word);
    if (!prev || prev.count < count) seen.set(word, { label, word, count });
  };

  const tally = (pick: (p: MappedProduct) => string[]) => {
    const m = new Map<string, number>();
    for (const p of matched) for (const v of pick(p)) if (v) m.set(v, (m.get(v) ?? 0) + 1);
    for (const [label, count] of m) add(label, count);
  };

  tally((p) => [p.cat]);
  tally((p) => colorFamiliesOf(p).map((k) => colorFamilyByKey[k]?.label ?? k));
  tally((p) => (p.sub ? [p.sub.replace(/-/g, " ")] : []));

  return [...seen.values()].sort((a, b) => b.count - a.count).slice(0, limit);
}
