// Color families derived from Shopify colorway tags ("Blush + Ivory", "Crimson + Burgundy", …)
import type { MappedProduct } from "@/lib/shopify";

export type ColorFamily = {
  key: string;
  label: string;
  keywords: string[];
  swatches: string[];
  desc: string;
};

export const colorFamilies: ColorFamily[] = [
  {
    key: "ivory-white",
    label: "Ivory & White",
    keywords: ["ivory", "white", "cream", "pearl"],
    swatches: ["#ffffff", "#f6f1e7", "#efe6d7", "#e3d8c6"],
    desc: "Minimal, sculptural, absolutely timeless.",
  },
  {
    key: "blush-pink",
    label: "Blush & Pink",
    keywords: ["blush", "pink", "rose", "rosewater", "mauve"],
    swatches: ["#f9e3e0", "#f2c6c6", "#e4a7ad", "#c98f96"],
    desc: "The signature Fleurmore palette — soft and forever photogenic.",
  },
  {
    key: "red-burgundy",
    label: "Red & Burgundy",
    keywords: ["red", "crimson", "scarlet", "ruby", "burgundy", "merlot", "claret", "plum", "magenta", "fuchsia"],
    swatches: ["#7a1f2b", "#4a1017", "#a32234", "#c0446b"],
    desc: "Deep, moody, romantic — built for candlelight.",
  },
  {
    key: "blue",
    label: "Blue",
    keywords: ["blue", "sky", "cerulean"],
    swatches: ["#c9d8e8", "#8fb0cc", "#5b7fa6", "#2f4f6f"],
    desc: "Something blue, from powder to deep dusk.",
  },
  {
    key: "green-sage",
    label: "Green & Sage",
    keywords: ["green", "sage", "emerald", "jade", "chartreuse"],
    swatches: ["#c9d4b5", "#8fa47a", "#4a6741", "#22402c"],
    desc: "Foliage-forward and garden fresh.",
  },
  {
    key: "warm-sunset",
    label: "Warm & Sunset",
    keywords: ["peach", "apricot", "coral", "orange", "amber", "rust", "butter", "lemon", "yellow"],
    swatches: ["#f8d7a1", "#f4a261", "#e76f51", "#b45a3c"],
    desc: "Golden hour, bottled — terracotta to buttercream.",
  },
  {
    key: "purple-lilac",
    label: "Purple & Lilac",
    keywords: ["lilac", "iris", "purple", "violet"],
    swatches: ["#e3d6ef", "#c0a3d1", "#8b6bab", "#4b2d67"],
    desc: "Soft lavender through deep iris.",
  },
  {
    key: "multi-pastel",
    label: "Multi & Pastel",
    keywords: ["multi", "rainbow", "mixed", "pastel"],
    swatches: ["#f2c6c6", "#f8d7a1", "#c9d4b5", "#c9d8e8"],
    desc: "Every color at once — playful, garden-picked mixes.",
  },
];

export const colorFamilyByKey = Object.fromEntries(colorFamilies.map((f) => [f.key, f]));

/** Color family keys that a product's colorway tag belongs to. */
export function colorFamiliesOf(p: Pick<MappedProduct, "tag">): string[] {
  const tag = (p.tag || "").toLowerCase();
  if (!tag) return [];
  return colorFamilies.filter((f) => f.keywords.some((k) => tag.includes(k))).map((f) => f.key);
}

export function matchesColors(p: Pick<MappedProduct, "tag">, selected: string[]): boolean {
  if (selected.length === 0) return true;
  const fams = colorFamiliesOf(p);
  return selected.some((s) => fams.includes(s));
}

export function countByFamily(products: Array<Pick<MappedProduct, "tag">>): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const f of colorFamilies) counts[f.key] = 0;
  for (const p of products) for (const k of colorFamiliesOf(p)) counts[k] += 1;
  return counts;
}
