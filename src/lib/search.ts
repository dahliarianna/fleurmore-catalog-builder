import type { MappedProduct } from "@/lib/shopify";
import { colorFamiliesOf, colorFamilyByKey } from "@/lib/colors";

/** Everything a shopper might reasonably type to find this product. */
function haystack(p: MappedProduct): string {
  const families = colorFamiliesOf(p)
    .map((k) => colorFamilyByKey[k]?.label ?? k)
    .join(" ");
  return [
    p.name,
    p.cat,
    p.sub?.replace(/-/g, " ") ?? "",
    p.blurb ?? "",
    p.tag ?? "",
    families,
    p.sizeLabel ?? "",
    p.shipsInstantly ? "ships instantly available now in stock" : "made to order preorder",
    ...(p.details ?? []),
  ]
    .join(" ")
    .toLowerCase();
}

/** Multi-word AND matching: every word must appear somewhere in the product. */
export function searchProducts<T extends MappedProduct>(products: T[], term: string): T[] {
  const words = term.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  return products.filter((p) => {
    const hay = haystack(p);
    return words.every((w) => hay.includes(w));
  });
}

/** Same matcher, for in-page filtering where an empty term means "keep everything". */
export function matchesSearch(p: MappedProduct, term: string): boolean {
  const words = term.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const hay = haystack(p);
  return words.every((w) => hay.includes(w));
}
