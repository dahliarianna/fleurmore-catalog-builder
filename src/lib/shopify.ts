// Shopify Storefront API integration for Fleurmore
// The Storefront Access Token is publishable and safe for client-side use.
import { stripHtml } from "@/lib/feed-text";


export const SHOPIFY_API_VERSION = "2025-07";
export const SHOPIFY_STORE_PERMANENT_DOMAIN =
  "fleurmore-catalog-builder-kw5ji-s9dc6dhh.myshopify.com";
export const SHOPIFY_STOREFRONT_URL = `https://${SHOPIFY_STORE_PERMANENT_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`;
export const SHOPIFY_STOREFRONT_TOKEN = "06be02910ae401021ba8d8b24222ce06";

// ---- Types ----

export interface ShopifySellingPlan {
  id: string;
  name: string;
  description: string | null;
  options: Array<{ name: string; value: string }>;
}

export interface ShopifySellingPlanAllocation {
  sellingPlan: ShopifySellingPlan;
  checkoutChargeAmount: { amount: string };
}

export interface ShopifyVariant {
  id: string;
  title: string;
  price: { amount: string; currencyCode: string };
  availableForSale: boolean;
  selectedOptions: Array<{ name: string; value: string }>;
  // Requires the unauthenticated_read_selling_plans Storefront API scope.
  // Not granted on the current token, so it is never requested and stays undefined.
  sellingPlanAllocations?: {
    edges: Array<{ node: ShopifySellingPlanAllocation }>;
  };
}

export interface ShopifyProductNode {
  id: string;
  title: string;
  descriptionHtml: string;
  handle: string;
  productType: string;
  tags: string[];
  priceRange: {
    minVariantPrice: { amount: string; currencyCode: string };
  };
  images: {
    edges: Array<{
      node: { url: string; altText: string | null };
    }>;
  };
  variants: {
    edges: Array<{ node: ShopifyVariant }>;
  };
  options: Array<{ name: string; values: string[] }>;
  collections?: {
    edges: Array<{ node: { handle: string; title: string } }>;
  };
}

export interface MappedSellingPlan {
  id: string;
  name: string;
  description: string | null;
  checkoutChargeAmount: number;
  options: Array<{ name: string; value: string }>;
}

export interface MappedProduct {
  id: string;
  slug: string; // = Shopify handle, used for routing
  name: string;
  price: string; // rental price formatted "$62"
  buyPrice: string; // buy price formatted "$155"
  rentAmount: number; // numeric rental price
  buyAmount: number; // numeric purchase price
  currencyCode: string; // e.g. "USD"
  tag: string; // color tag
  tags: string[]; // raw Shopify tags
  collections: Array<{ handle: string; title: string }>; // live collection membership
  img: string; // first image URL
  gallery: string[];
  cat: string; // productType
  sub: string; // subcategory slug from tags
  blurb: string;
  details: string[];
  rentVariantId: string;
  buyVariantId: string;
  canRent: boolean; // a Rent Ownership variant exists
  canBuy: boolean; // a Buy Ownership variant exists
  available: boolean;
  shipsInstantly: boolean;
  giftBouquet: boolean; // tagged gift-bouquet: stocked, buy-only, no event date needed
  vaseIncluded: boolean; // true when tagged vase_included
  sizeLabel: string; // e.g. 'Approximately 11.5" x 11.5"' derived from size tags
  rentSellingPlans: MappedSellingPlan[]; // Downpay/split-payment plans for the rent variant
  buySellingPlans: MappedSellingPlan[]; // Downpay/split-payment plans for the buy variant
}


// ---- Storefront API request helper ----

export async function storefrontApiRequest<T = any>(
  query: string,
  variables: Record<string, unknown> = {},
): Promise<T> {
  const response = await fetch(SHOPIFY_STOREFRONT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": SHOPIFY_STOREFRONT_TOKEN,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    throw new Error(`Shopify Storefront API error: status ${response.status}`);
  }

  const data = await response.json();
  if (data.errors) {
    throw new Error(
      `Shopify GraphQL error: ${data.errors.map((e: any) => e.message).join(", ")}`,
    );
  }
  return data as T;
}

/**
 * Selling-plan reads require an extra Shopify Storefront scope. Try the richer
 * query first, but keep the catalog available while Shopify is issuing a token
 * without that scope. Once the scope is present, no code change is required.
 */
export async function storefrontApiRequestWithSellingPlanFallback<T>(
  queryWithSellingPlans: string,
  fallbackQuery: string,
  variables: Record<string, unknown> = {},
): Promise<T> {
  try {
    return await storefrontApiRequest<T>(queryWithSellingPlans, variables);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (!message.includes("unauthenticated_read_selling_plans")) throw error;
    return storefrontApiRequest<T>(fallbackQuery, variables);
  }
}

// ---- GraphQL queries ----

const SELLING_PLAN_ALLOCATION_FIELDS = `
  sellingPlanAllocations(first: 10) {
    edges {
      node {
        sellingPlan { id name description options { name value } }
        checkoutChargeAmount { amount currencyCode }
      }
    }
  }
`;

function addSellingPlans(query: string): string {
  return query.replaceAll("# SELLING_PLAN_ALLOCATIONS", SELLING_PLAN_ALLOCATION_FIELDS);
}

export const PRODUCTS_QUERY_FALLBACK = `
  query GetProducts($first: Int!) {
    products(first: $first) {
      edges {
        node {
          id
          title
          descriptionHtml
          handle
          productType
          tags
          priceRange { minVariantPrice { amount currencyCode } }
          images(first: 5) { edges { node { url altText } } }
          variants(first: 10) {
            edges {
              node {
                id
                title
                price { amount currencyCode }
                availableForSale
                selectedOptions { name value }
                # SELLING_PLAN_ALLOCATIONS
              }
            }
          }
          options { name values }
          collections(first: 5) { edges { node { handle title } } }
        }
      }
    }
  }
`;
export const PRODUCTS_QUERY = addSellingPlans(PRODUCTS_QUERY_FALLBACK);

export const PRODUCT_BY_HANDLE_QUERY_FALLBACK = `
  query GetProductByHandle($handle: String!) {
    productByHandle(handle: $handle) {
      id
      title
      descriptionHtml
      handle
      productType
      tags
      priceRange { minVariantPrice { amount currencyCode } }
      images(first: 5) { edges { node { url altText } } }
      variants(first: 10) {
        edges {
          node {
            id
            title
            price { amount currencyCode }
            availableForSale
            selectedOptions { name value }
            # SELLING_PLAN_ALLOCATIONS
          }
        }
      }
      options { name values }
      collections(first: 5) { edges { node { handle title } } }
    }
  }
`;
export const PRODUCT_BY_HANDLE_QUERY = addSellingPlans(PRODUCT_BY_HANDLE_QUERY_FALLBACK);

// Cart mutations
export const CART_CREATE_MUTATION = `
  mutation cartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart {
        id
        checkoutUrl
        lines(first: 100) { edges { node { id merchandise { ... on ProductVariant { id } } } } }
      }
      userErrors { field message }
    }
  }
`;

export const CART_LINES_ADD_MUTATION = `
  mutation cartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart {
        id
        lines(first: 100) { edges { node { id merchandise { ... on ProductVariant { id } } } } }
      }
      userErrors { field message }
    }
  }
`;

export const CART_LINES_UPDATE_MUTATION = `
  mutation cartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
    cartLinesUpdate(cartId: $cartId, lines: $lines) {
      cart { id }
      userErrors { field message }
    }
  }
`;

export const CART_LINES_REMOVE_MUTATION = `
  mutation cartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
      cart { id }
      userErrors { field message }
    }
  }
`;

export const PRODUCT_RECOMMENDATIONS_QUERY_FALLBACK = `
  query GetRecommendations($productId: ID!) {
    productRecommendations(productId: $productId) {
      id
      title
      descriptionHtml
      handle
      productType
      tags
      priceRange { minVariantPrice { amount currencyCode } }
      images(first: 5) { edges { node { url altText } } }
      variants(first: 10) {
        edges {
          node {
            id
            title
            price { amount currencyCode }
            availableForSale
            selectedOptions { name value }
            # SELLING_PLAN_ALLOCATIONS
          }
        }
      }
      options { name values }
      collections(first: 5) { edges { node { handle title } } }
    }
  }
`;
export const PRODUCT_RECOMMENDATIONS_QUERY = addSellingPlans(PRODUCT_RECOMMENDATIONS_QUERY_FALLBACK);

export const CART_DISCOUNT_CODES_UPDATE_MUTATION = `
  mutation cartDiscountCodesUpdate($cartId: ID!, $discountCodes: [String!]) {
    cartDiscountCodesUpdate(cartId: $cartId, discountCodes: $discountCodes) {
      cart { id discountCodes { code applicable } }
      userErrors { field message }
    }
  }
`;

export const CART_QUERY = `
  query cart($id: ID!) {
    cart(id: $id) { id totalQuantity }
  }
`;

// ---- Product mapper ----

const SUBCAT_SLUGS = new Set([
  "low-centerpieces", "tall-centerpieces", "pedestal-arrangements",
  "aisle-arrangements", "altar-arrangements",
  "sweetheart-table", "stage-arrangements",
  "bar-arrangements",
  "welcome-table", "entry-arrangements",
]);

const CATEGORY_NAMES = new Set([
  "Centerpieces", "Aisle & Ceremony", "Sweetheart & Stage", "Bar & Accent", "Entryway",
]);


function parseDescription(html: string): { blurb: string; details: string[] } {
  const blurbMatch = html.match(/<p[^>]*>([\s\S]*?)<\/p>/);
  const blurb = blurbMatch ? stripHtml(blurbMatch[1]) : stripHtml(html);
  const details: string[] = [];
  const liRegex = /<li[^>]*>([\s\S]*?)<\/li>/g;
  let m: RegExpExecArray | null;
  while ((m = liRegex.exec(html)) !== null) {
    details.push(stripHtml(m[1]));
  }
  return { blurb, details };
}

export const SHIPS_INSTANTLY_TAG = "ships-instantly";
export const AVAILABLE_NOW_TAG = "available_now";
export const VASE_INCLUDED_TAG = "vase_included";

/** Lowercase and treat - and _ the same so tag spelling variants all match. */
const normTag = (t: string) => t.trim().toLowerCase().replace(/[\s_]+/g, "-");

const AVAILABILITY_TAGS = new Set([normTag(SHIPS_INSTANTLY_TAG), normTag(AVAILABLE_NOW_TAG)]);

export function hasTag(tags: string[], tag: string): boolean {
  const target = normTag(tag);
  return (tags || []).some((t) => normTag(t) === target);
}

/** Shopify size tags mapped to the square dimension we advertise. */
export const SIZE_TAG_DIMENSIONS: Record<string, string> = {
  "30": '11.5"',
  "35": '13.75"',
  "40": '15.75"',
  "50": '19.5"',
  "60": '23.5"',
  "70": '27.5"',
  "80": '31.5"',
  "90": '35.5"',
  "100": '39.5"',
};

/** Returns e.g. 'Approximately 11.5" x 11.5"' when a size tag is present. */
export function sizeLabelFromTags(tags: string[]): string {
  const found = tags
    .map((t) => t.trim())
    .filter((t) => t in SIZE_TAG_DIMENSIONS)
    .sort((a, b) => Number(a) - Number(b));
  if (!found.length) return "";
  const dim = SIZE_TAG_DIMENSIONS[found[0]];
  return `Approximately ${dim} x ${dim}`;
}

function extractMeta(tags: string[], productType: string): { sub: string; tag: string; cat: string } {
  let sub = "";
  let tag = "";
  for (const t of tags.map((t) => t.trim())) {
    if (SUBCAT_SLUGS.has(t)) sub = t;
    else if (AVAILABILITY_TAGS.has(normTag(t))) continue;
    else if (normTag(t) === normTag(VASE_INCLUDED_TAG)) continue;
    else if (t in SIZE_TAG_DIMENSIONS) continue;
    else if (!CATEGORY_NAMES.has(t)) tag = t;
  }
  // Fallback: if no sub found but productType matches a category, try to infer
  if (!sub && productType === "Cake & Extras") sub = "bud-vases";
  return { sub, tag, cat: productType || "Reception" };
}

/** Gift bouquets sell outright, so a single-variant bouquet is purchase-only. */
export const GIFT_BOUQUET_TAG = "gift-bouquet";

function findVariants(
  variants: { edges: Array<{ node: ShopifyVariant }> },
  tags: string[] = [],
) {
  let rentVariant: ShopifyVariant | null = null;
  let buyVariant: ShopifyVariant | null = null;
  for (const edge of variants.edges) {
    const v = edge.node;
    const ownership = v.selectedOptions.find((o) => o.name === "Ownership");
    if (ownership?.value === "Rent") rentVariant = v;
    if (ownership?.value === "Buy") buyVariant = v;
  }
  // Fallback: no Ownership option at all. Gift bouquets are bought outright;
  // everything else in the catalog defaults to the rental variant.
  if (!rentVariant && !buyVariant) {
    const only = variants.edges[0]?.node ?? null;
    if (only && hasTag(tags, GIFT_BOUQUET_TAG)) buyVariant = only;
    else rentVariant = only;
  }
  return { rentVariant, buyVariant };
}

function mapSellingPlans(variant: ShopifyVariant | null): MappedSellingPlan[] {
  if (!variant) return [];
  return (variant.sellingPlanAllocations?.edges ?? []).map((edge) => {
    const plan = edge.node.sellingPlan;
    return {
      id: plan.id,
      name: plan.name,
      description: plan.description,
      checkoutChargeAmount: parseFloat(edge.node.checkoutChargeAmount?.amount || "0"),
      options: plan.options || [],
    };
  });
}

export function mapShopifyProduct(node: ShopifyProductNode): MappedProduct {
  const { blurb, details } = parseDescription(node.descriptionHtml || "");
  const { sub, tag, cat } = extractMeta(node.tags || [], node.productType);
  const { rentVariant, buyVariant } = findVariants(node.variants, node.tags || []);

  const images = node.images.edges.map((e) => e.node.url);
  // A missing Ownership variant means that mode isn't purchasable: never invent a
  // price for it, or the storefront renders a button that cannot check out.
  const canRent = Boolean(rentVariant);
  const canBuy = Boolean(buyVariant);
  const rentAmount = rentVariant ? parseFloat(rentVariant.price.amount) : 0;
  const buyAmount = buyVariant ? parseFloat(buyVariant.price.amount) : 0;

  return {
    id: node.id,
    slug: node.handle,
    name: node.title,
    price: canRent ? `$${rentAmount}` : "",
    buyPrice: canBuy ? `$${buyAmount}` : "",
    rentAmount,
    buyAmount,
    currencyCode:
      rentVariant?.price.currencyCode ||
      buyVariant?.price.currencyCode ||
      node.priceRange.minVariantPrice.currencyCode ||
      "USD",
    tag: tag || "",
    tags: (node.tags || []).map((t) => t.trim()),
    collections: (node.collections?.edges || []).map((e) => e.node),
    img: images[0] || "",
    gallery: images.length ? images : [images[0] || ""],
    cat,
    sub,
    blurb,
    details,
    rentVariantId: rentVariant?.id ?? "",
    buyVariantId: buyVariant?.id ?? "",
    canRent,
    canBuy,
    available:
      (rentVariant?.availableForSale ?? false) || (buyVariant?.availableForSale ?? false),

    shipsInstantly:
      (node.tags || []).some((t) => AVAILABILITY_TAGS.has(normTag(t))) ||
      hasTag(node.tags || [], GIFT_BOUQUET_TAG),
    giftBouquet: hasTag(node.tags || [], GIFT_BOUQUET_TAG),
    vaseIncluded: hasTag(node.tags || [], VASE_INCLUDED_TAG),
    sizeLabel: sizeLabelFromTags(node.tags || []),
    rentSellingPlans: mapSellingPlans(rentVariant),
    buySellingPlans: mapSellingPlans(buyVariant),
  };
}

/**
 * Downpay split payment is automatic: every non-bouquet line silently carries
 * its variant's first selling plan so Shopify checkout applies the deposit
 * split. Shoppers never see or choose a plan on the storefront. Gift bouquets
 * are excluded — they always check out at full price.
 */
export function defaultSellingPlanId(
  product: MappedProduct,
  mode: "rent" | "buy",
): string | undefined {
  if (product.giftBouquet) return undefined;
  const plans = mode === "rent" ? product.rentSellingPlans : product.buySellingPlans;
  return plans[0]?.id;
}

/**
 * Extracts the numeric ID from a Shopify GID.
 * e.g. "gid://shopify/ProductVariant/49971307512058" → "49971307512058"
 * Meta's catalog feed uses numeric variant IDs as content_id, so pixel events
 * must send this value rather than the full GID or the parent product GID.
 */
export function gidToNumericId(gid: string): string {
  const parts = gid.split("/");
  return parts[parts.length - 1] ?? gid;
}

// Customer accounts are served by the native Fleurmore portal (/auth, /account),
// so no Shopify-hosted account URLs are linked from the storefront.


// ---- Collections ----

export interface MappedCollection {
  id: string;
  handle: string;
  title: string;
  description: string;
  image: string;
  productCount: number;
}

const PRODUCT_NODE_FIELDS_FALLBACK = `
  id
  title
  descriptionHtml
  handle
  productType
  tags
  priceRange { minVariantPrice { amount currencyCode } }
  images(first: 5) { edges { node { url altText } } }
  variants(first: 10) {
    edges {
      node {
        id
        title
        price { amount currencyCode }
        availableForSale
        selectedOptions { name value }
        # SELLING_PLAN_ALLOCATIONS
      }
    }
  }
  options { name values }
  collections(first: 5) { edges { node { handle title } } }
`;
const PRODUCT_NODE_FIELDS = addSellingPlans(PRODUCT_NODE_FIELDS_FALLBACK);

export const COLLECTIONS_QUERY = `
  query GetCollections($first: Int!) {
    collections(first: $first) {
      edges {
        node {
          id
          handle
          title
          description
          image { url }
          products(first: 250) { edges { node { id } } }
        }
      }
    }
  }
`;

export const COLLECTION_BY_HANDLE_QUERY = `
  query GetCollectionByHandle($handle: String!, $first: Int!) {
    collection(handle: $handle) {
      id
      handle
      title
      description
      image { url }
      products(first: $first) {
        edges {
          node {
            ${PRODUCT_NODE_FIELDS}
          }
        }
      }
    }
  }
`;

export const COLLECTION_BY_HANDLE_QUERY_FALLBACK = `
  query GetCollectionByHandle($handle: String!, $first: Int!) {
    collection(handle: $handle) {
      id
      handle
      title
      description
      image { url }
      products(first: $first) {
        edges {
          node {
            ${PRODUCT_NODE_FIELDS_FALLBACK}
          }
        }
      }
    }
  }
`;

/** Service SKUs that must never appear in the shoppable catalog. */
export function isHiddenShopifyProduct(handle: string): boolean {
  return handle === "refundable-damage-deposit" || handle === "extended-rental-5-days";
}

export interface ShopifyCollectionNode {
  id: string;
  handle: string;
  title: string;
  description: string | null;
  image: { url: string } | null;
  products: { edges: Array<{ node: { id: string } }> };
}

export function mapShopifyCollection(node: ShopifyCollectionNode): MappedCollection {
  return {
    id: node.id,
    handle: node.handle,
    title: node.title,
    description: node.description?.trim() ?? "",
    image: node.image?.url ?? "",
    productCount: node.products?.edges.length ?? 0,
  };
}
