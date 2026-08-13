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
