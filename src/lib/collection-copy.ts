// Local copy/imagery fallbacks for the Shopify collections.
// Shopify values always win; these only fill in what the store hasn't set yet.
import { images } from "@/components/shop-data";

type Fallback = { tagline: string; desc: string; img: string };

const FALLBACKS: Record<string, Fallback> = {
  bouquet: {
    tagline: "Hand-tied, ready for any day",
    desc: "Our newest addition: single hand-tied bouquets for the moments before the big one. Same designer stems as our wedding work, sized for a dinner table, a birthday, a thank you, or a just-because.",
    img: images.colAtelier,
  },
  atelier: {
    tagline: "Linen, alabaster, and soft travertine",
    desc: "Cream garden roses, bleached ruscus, and crisp white ranunculus with delicate greenery accents. Designed for timeless black-tie affairs and understated elegance.",
    img: images.colAtelier,
  },
  solstice: {
    tagline: "Marigold, poppy, and wild citrus",
    desc: "Coral peonies, vibrant golden ranunculus, tangerine dahlias, and fresh greenery. Built for vibrant outdoor celebrations, summer soirées, and joyful color-block palettes.",
    img: images.colAiry,
  },
  midnight: {
    tagline: "Plum, obsidian, and deep espresso",
    desc: "Velvety dark calla lilies, moody chocolate cosmos, rich blackberry accents, and shadowy eucalyptus. Crafted for candlelit evening vows and dramatic winter receptions.",
    img: images.colTerra,
  },
};

export function collectionFallback(handle: string): Fallback {
  return FALLBACKS[handle] ?? { tagline: "", desc: "", img: "" };
}
