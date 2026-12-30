import ps002 from "@/assets/productshot_002.jpg";
import ps003 from "@/assets/productshot_003.jpg";
import ps008 from "@/assets/productshot_008.jpg";

type Fallback = { tagline: string; desc: string; img: string };

const FALLBACKS: Record<string, Fallback> = {
  atelier: {
    tagline: "Linen, alabaster, and soft travertine",
    desc: "Cream garden roses, bleached ruscus, and crisp white ranunculus with delicate greenery accents. Designed for timeless black-tie affairs and understated elegance.",
    img: ps002,
  },
  solstice: {
    tagline: "Marigold, poppy, and wild citrus",
    desc: "Coral peonies, vibrant golden ranunculus, tangerine dahlias, and fresh greenery. Built for vibrant outdoor celebrations, summer soirées, and joyful color-block palettes.",
    img: ps003,
  },
  midnight: {
    tagline: "Plum, obsidian, and deep espresso",
    desc: "Velvety dark calla lilies, moody chocolate cosmos, rich blackberry accents, and shadowy eucalyptus. Crafted for candlelit evening vows and dramatic winter receptions.",
    img: ps008,
  },
};

export function collectionFallback(handle: string): Fallback {
  return FALLBACKS[handle] ?? { tagline: "", desc: "", img: "" };
}
