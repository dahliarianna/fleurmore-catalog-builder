/**
 * Static product catalog — replaces the Shopify Storefront API.
 * Each product uses a matched productshot_NNN / closeup_NNN pair from assets.
 */

import type { MappedProduct } from "@/lib/shopify";

// ── Matched productshot + closeup pairs ────────────────────────────────────
import ps002 from "@/assets/productshot_002.jpg";
import cu002 from "@/assets/closeup002.jpg";

import ps003 from "@/assets/productshot_003.jpg";
import cu003 from "@/assets/closeup_003.jpg";

import ps008 from "@/assets/productshot_008.jpg";
import cu008 from "@/assets/closeup_008.jpg";

import ps009 from "@/assets/productshot_009.JPEG";
import cu009 from "@/assets/closeup_009.JPEG";

import ps012 from "@/assets/productshot_012.jpg";
import cu012 from "@/assets/closeup_012.jpg";

import ps013 from "@/assets/productshot_013.jpg";
import cu013 from "@/assets/closeup_013.jpg";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

let _id = 1;
function pid() {
  return `gid://shopify/Product/${_id++}`;
}

function makeProduct(fields: {
  slug: string;
  name: string;
  price: string;
  buyPrice?: string;
  cat: string;
  sub?: string;
  tag?: string;
  img: string;
  gallery?: string[];
  blurb?: string;
  details?: string[];
  shipsInstantly?: boolean;
  vaseIncluded?: boolean;
  sizeLabel?: string;
  collections?: Array<{ handle: string; title: string }>;
  canBuy?: boolean;
}): MappedProduct {
  const rentAmount = parseFloat(fields.price.replace(/[^0-9.]/g, "")) || 0;
  const canBuy = fields.canBuy ?? false;
  const buyAmount = canBuy ? parseFloat((fields.buyPrice ?? "0").replace(/[^0-9.]/g, "")) : 0;
  const id = pid();
  return {
    id,
    slug: fields.slug,
    name: fields.name,
    price: fields.price,
    buyPrice: canBuy ? (fields.buyPrice ?? "") : "",
    rentAmount,
    buyAmount,
    currencyCode: "USD",
    tag: fields.tag ?? "",
    tags: [fields.sub ?? "", fields.tag ?? ""].filter(Boolean),
    collections: fields.collections ?? [],
    img: fields.img,
    gallery: fields.gallery ?? [fields.img],
    cat: fields.cat,
    sub: fields.sub ?? "",
    blurb: fields.blurb ?? "",
    details: fields.details ?? [],
    // Stub variant IDs — no longer used for cart/checkout
    rentVariantId: `${id}-rent`,
    buyVariantId: canBuy ? `${id}-buy` : "",
    canRent: true,
    canBuy,
    available: true,
    shipsInstantly: fields.shipsInstantly ?? false,
    vaseIncluded: fields.vaseIncluded ?? false,
    sizeLabel: fields.sizeLabel ?? "",
  };
}

// ---------------------------------------------------------------------------
// Catalog  (6 matched pairs → 12 products, one pair each)
// ---------------------------------------------------------------------------

export const STATIC_PRODUCTS: MappedProduct[] = [
  // ── Centerpieces ──────────────────────────────────────────────────────────
  makeProduct({
    slug: "atelier-low-centerpiece",
    name: "Atelier Low Centerpiece",
    price: "$85",
    buyPrice: "$175",
    canBuy: true,
    cat: "Centerpieces",
    sub: "low-centerpieces",
    tag: "ivory",
    img: ps002,
    gallery: [ps002, cu002],
    blurb:
      "Cream garden roses, bleached ruscus, and crisp white ranunculus with delicate greenery accents. Designed for timeless black-tie affairs and understated elegance.",
    details: ["Vase included", 'Approximately 11.5" × 11.5"', "Made to order"],
    shipsInstantly: false,
    vaseIncluded: true,
    sizeLabel: 'Approximately 11.5" × 11.5"',
    collections: [{ handle: "atelier", title: "Atelier" }],
  }),
  makeProduct({
    slug: "solstice-low-centerpiece",
    name: "Solstice Low Centerpiece",
    price: "$78",
    cat: "Centerpieces",
    sub: "low-centerpieces",
    tag: "coral",
    img: ps003,
    gallery: [ps003, cu003],
    blurb:
      "Coral peonies, vibrant golden ranunculus, and tangerine dahlias nestled in fresh greenery. Built for vibrant outdoor celebrations and joyful color-block palettes.",
    details: ["Vase not included", 'Approximately 13.75" × 13.75"'],
    shipsInstantly: true,
    vaseIncluded: false,
    sizeLabel: 'Approximately 13.75" × 13.75"',
    collections: [{ handle: "solstice", title: "Solstice" }],
  }),
  makeProduct({
    slug: "midnight-tall-centerpiece",
    name: "Midnight Tall Centerpiece",
    price: "$130",
    buyPrice: "$260",
    canBuy: true,
    cat: "Centerpieces",
    sub: "tall-centerpieces",
    tag: "plum",
    img: ps008,
    gallery: [ps008, cu008],
    blurb:
      "Velvety dark calla lilies, moody chocolate cosmos, rich blackberry accents, and shadowy eucalyptus. Crafted for candlelit evening vows and dramatic winter receptions.",
    details: ["Vase included", 'Approximately 27.5" tall'],
    shipsInstantly: false,
    vaseIncluded: true,
    sizeLabel: 'Approximately 27.5" tall',
    collections: [{ handle: "midnight", title: "Midnight" }],
  }),
  makeProduct({
    slug: "atelier-pedestal-arrangement",
    name: "Atelier Pedestal Arrangement",
    price: "$145",
    cat: "Centerpieces",
    sub: "pedestal-arrangements",
    tag: "ivory",
    img: ps009,
    gallery: [ps009, cu009],
    blurb:
      "A generous linen-toned arrangement designed to anchor a pedestal or urn. Garden roses, white lisianthus, and Italian ruscus in an organic, asymmetric silhouette.",
    details: ["Pedestal not included", 'Approximately 19.5" × 19.5"'],
    shipsInstantly: false,
    vaseIncluded: false,
    sizeLabel: 'Approximately 19.5" × 19.5"',
    collections: [{ handle: "atelier", title: "Atelier" }],
  }),

  // ── Ceremony ──────────────────────────────────────────────────────────────
  makeProduct({
    slug: "atelier-aisle-arrangement",
    name: "Atelier Aisle Arrangement",
    price: "$62",
    cat: "Aisle & Ceremony",
    sub: "aisle-arrangements",
    tag: "ivory",
    img: ps012,
    gallery: [ps012, cu012],
    blurb:
      "Soft ivory blooms designed to line the aisle in pairs or single file. Each piece coordinates seamlessly with the Atelier centrepiece range.",
    details: ["Sold individually", "Chair clip compatible"],
    shipsInstantly: false,
    vaseIncluded: false,
    collections: [{ handle: "atelier", title: "Atelier" }],
  }),
  makeProduct({
    slug: "solstice-ceremony-arrangement",
    name: "Solstice Ceremony Arrangement",
    price: "$110",
    cat: "Aisle & Ceremony",
    sub: "altar-arrangements",
    tag: "coral",
    img: ps013,
    gallery: [ps013, cu013],
    blurb:
      "A bold altar arrangement that frames your ceremony backdrop with layers of coral, peach, and golden blooms. Freestanding or attaches to an arch.",
    details: ["Arch mount hardware included", 'Approximately 23.5" × 23.5"'],
    shipsInstantly: true,
    vaseIncluded: true,
    sizeLabel: 'Approximately 23.5" × 23.5"',
    collections: [{ handle: "solstice", title: "Solstice" }],
  }),

  // ── Head Table & Stage ────────────────────────────────────────────────────
  makeProduct({
    slug: "atelier-sweetheart-table",
    name: "Atelier Sweetheart Table Runner",
    price: "$95",
    cat: "Sweetheart & Stage",
    sub: "sweetheart-table",
    tag: "ivory",
    img: ps002,
    gallery: [ps002, cu002],
    blurb:
      "A lush garland-style runner for the sweetheart or head table. Cream florals, trailing ivy, and delicate white astilbe that photographs beautifully from every angle.",
    details: ['Approximately 60" long', "Vase not applicable"],
    shipsInstantly: false,
    vaseIncluded: false,
    sizeLabel: 'Approximately 60" long',
    collections: [{ handle: "atelier", title: "Atelier" }],
  }),
  makeProduct({
    slug: "midnight-stage-arrangement",
    name: "Midnight Stage Arrangement",
    price: "$118",
    cat: "Sweetheart & Stage",
    sub: "stage-arrangements",
    tag: "plum",
    img: ps008,
    gallery: [ps008, cu008],
    blurb:
      "A dramatic statement piece for a stage, altar, or photo wall. Dark blooms, velvet textures, and trailing amaranthus in deep burgundy and near-black.",
    details: ["Vase included", 'Approximately 31.5" × 31.5"'],
    shipsInstantly: false,
    vaseIncluded: true,
    sizeLabel: 'Approximately 31.5" × 31.5"',
    collections: [{ handle: "midnight", title: "Midnight" }],
  }),

  // ── Bar & Accent ──────────────────────────────────────────────────────────
  makeProduct({
    slug: "solstice-bar-arrangement",
    name: "Solstice Bar Arrangement",
    price: "$58",
    cat: "Bar & Accent",
    sub: "bar-arrangements",
    tag: "coral",
    img: ps003,
    gallery: [ps003, cu003],
    blurb:
      "A compact, eye-catching bar-top piece in the Solstice palette. Coral peonies and ranunculus in a low, generously proportioned vessel.",
    details: ["Vase included", 'Approximately 11.5" × 11.5"'],
    shipsInstantly: true,
    vaseIncluded: true,
    sizeLabel: 'Approximately 11.5" × 11.5"',
    collections: [{ handle: "solstice", title: "Solstice" }],
  }),
  makeProduct({
    slug: "atelier-bar-arrangement",
    name: "Atelier Bar Arrangement",
    price: "$55",
    cat: "Bar & Accent",
    sub: "bar-arrangements",
    tag: "ivory",
    img: ps009,
    gallery: [ps009, cu009],
    blurb:
      "A refined ivory bar-top piece. White garden roses, bleached ruscus, and a dusting of baby's breath in a sleek low vessel.",
    details: ["Vase included", 'Approximately 11.5" × 11.5"'],
    shipsInstantly: false,
    vaseIncluded: true,
    sizeLabel: 'Approximately 11.5" × 11.5"',
    collections: [{ handle: "atelier", title: "Atelier" }],
  }),

  // ── Entryway ──────────────────────────────────────────────────────────────
  makeProduct({
    slug: "atelier-welcome-table",
    name: "Atelier Welcome Table Arrangement",
    price: "$72",
    cat: "Entryway",
    sub: "welcome-table",
    tag: "ivory",
    img: ps012,
    gallery: [ps012, cu012],
    blurb:
      "An elegant welcome table arrangement that sets the tone before guests step inside. Cream tones, soft greenery, and a relaxed silhouette that works with escort cards or signage.",
    details: ["Vase included", 'Approximately 15.75" × 15.75"'],
    shipsInstantly: false,
    vaseIncluded: true,
    sizeLabel: 'Approximately 15.75" × 15.75"',
    collections: [{ handle: "atelier", title: "Atelier" }],
  }),
  makeProduct({
    slug: "midnight-entry-arrangement",
    name: "Midnight Entry Arrangement",
    price: "$88",
    cat: "Entryway",
    sub: "entry-arrangements",
    tag: "plum",
    img: ps013,
    gallery: [ps013, cu013],
    blurb:
      "A moody, sculptural entry piece in deep plum and near-black. Dark calla lilies, chocolate cosmos, and trailing jasmine vine create an arrival moment guests won't forget.",
    details: ["Vase included", 'Approximately 19.5" × 19.5"'],
    shipsInstantly: false,
    vaseIncluded: true,
    sizeLabel: 'Approximately 19.5" × 19.5"',
    collections: [{ handle: "midnight", title: "Midnight" }],
  }),
];

// ---------------------------------------------------------------------------
// Look-up helpers
// ---------------------------------------------------------------------------

export function getAllStaticProducts(): MappedProduct[] {
  return STATIC_PRODUCTS;
}

export function getStaticProductByHandle(handle: string): MappedProduct | null {
  return STATIC_PRODUCTS.find((p) => p.slug === handle) ?? null;
}

// ---------------------------------------------------------------------------
// Static collections
// ---------------------------------------------------------------------------

import type { MappedCollection } from "@/lib/shopify";

export const STATIC_COLLECTIONS: MappedCollection[] = [
  {
    id: "gid://shopify/Collection/atelier",
    handle: "atelier",
    title: "Atelier",
    description:
      "Cream garden roses, bleached ruscus, and crisp white ranunculus with delicate greenery accents. Designed for timeless black-tie affairs and understated elegance.",
    image: ps002,
    productCount: STATIC_PRODUCTS.filter((p) =>
      p.collections.some((c) => c.handle === "atelier"),
    ).length,
  },
  {
    id: "gid://shopify/Collection/solstice",
    handle: "solstice",
    title: "Solstice",
    description:
      "Coral peonies, vibrant golden ranunculus, tangerine dahlias, and fresh greenery. Built for vibrant outdoor celebrations, summer soirées, and joyful color-block palettes.",
    image: ps003,
    productCount: STATIC_PRODUCTS.filter((p) =>
      p.collections.some((c) => c.handle === "solstice"),
    ).length,
  },
  {
    id: "gid://shopify/Collection/midnight",
    handle: "midnight",
    title: "Midnight",
    description:
      "Velvety dark calla lilies, moody chocolate cosmos, rich blackberry accents, and shadowy eucalyptus. Crafted for candlelit evening vows and dramatic winter receptions.",
    image: ps008,
    productCount: STATIC_PRODUCTS.filter((p) =>
      p.collections.some((c) => c.handle === "midnight"),
    ).length,
  },
];

export function getAllStaticCollections(): MappedCollection[] {
  return STATIC_COLLECTIONS;
}

export function getStaticCollectionByHandle(handle: string): {
  id: string;
  handle: string;
  title: string;
  description: string;
  image: string;
  products: MappedProduct[];
} | null {
  const col = STATIC_COLLECTIONS.find((c) => c.handle === handle);
  if (!col) return null;
  return {
    ...col,
    products: STATIC_PRODUCTS.filter((p) =>
      p.collections.some((c) => c.handle === handle),
    ),
  };
}
