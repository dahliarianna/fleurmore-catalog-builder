import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  storefrontApiRequest,
  storefrontApiRequestWithSellingPlanFallback,
  PRODUCTS_QUERY,
  PRODUCTS_QUERY_FALLBACK,
  PRODUCT_BY_HANDLE_QUERY,
  PRODUCT_BY_HANDLE_QUERY_FALLBACK,
  PRODUCT_RECOMMENDATIONS_QUERY,
  PRODUCT_RECOMMENDATIONS_QUERY_FALLBACK,
  COLLECTIONS_QUERY,
  COLLECTION_BY_HANDLE_QUERY,
  COLLECTION_BY_HANDLE_QUERY_FALLBACK,
  mapShopifyProduct,
  mapShopifyCollection,
  type MappedProduct,
  type ShopifyProductNode,
  type ShopifyCollectionNode,
  isHiddenShopifyProduct,
} from "./shopify";


// Fetch all products from Shopify Storefront API (server-side)
export const getAllProducts = createServerFn({ method: "GET" }).handler(
  async () => {
    const data = await storefrontApiRequestWithSellingPlanFallback<{
      data: { products: { edges: Array<{ node: ShopifyProductNode }> } };
    }>(PRODUCTS_QUERY, PRODUCTS_QUERY_FALLBACK, { first: 100 });

    return data.data.products.edges
      .filter((e) => !isHiddenShopifyProduct(e.node.handle))
      .map((e) => mapShopifyProduct(e.node));
  },
);

// Fetch a single product by its Shopify handle (used as slug in routes)
export const getProductByHandle = createServerFn({ method: "GET" })
  .validator((data) =>
    z.object({ handle: z.string() }).parse(data),
  )
  .handler(async ({ data }) => {
    const result = await storefrontApiRequestWithSellingPlanFallback<{
      data: { productByHandle: ShopifyProductNode | null };
    }>(PRODUCT_BY_HANDLE_QUERY, PRODUCT_BY_HANDLE_QUERY_FALLBACK, { handle: data.handle });

    return result.data.productByHandle
      ? mapShopifyProduct(result.data.productByHandle)
      : null;
  }) as (opts: { data: { handle: string } }) => Promise<MappedProduct | null>;

// Fetch every Shopify collection (live curation source for /collections)
export const getCollections = createServerFn({ method: "GET" }).handler(
  async () => {
    const data = await storefrontApiRequest<{
      data: { collections: { edges: Array<{ node: ShopifyCollectionNode }> } };
    }>(COLLECTIONS_QUERY, { first: 50 });

    return data.data.collections.edges.map((e) => mapShopifyCollection(e.node));
  },
);

// Fetch a single collection plus the products currently inside it
export const getCollectionByHandle = createServerFn({ method: "GET" })
  .validator((data) => z.object({ handle: z.string() }).parse(data))
  .handler(async ({ data }) => {
    const result = await storefrontApiRequestWithSellingPlanFallback<{
      data: {
        collection:
          | (Omit<ShopifyCollectionNode, "products"> & {
              products: { edges: Array<{ node: ShopifyProductNode }> };
            })
          | null;
      };
    }>(COLLECTION_BY_HANDLE_QUERY, COLLECTION_BY_HANDLE_QUERY_FALLBACK, { handle: data.handle, first: 100 });

    const node = result.data.collection;
    if (!node) return null;

    return {
      id: node.id,
      handle: node.handle,
      title: node.title,
      description: node.description?.trim() ?? "",
      image: node.image?.url ?? "",
      products: node.products.edges.map((e) => mapShopifyProduct(e.node)),
    };
  }) as (opts: { data: { handle: string } }) => Promise<{
  id: string;
  handle: string;
  title: string;
  description: string;
  image: string;
  products: MappedProduct[];
} | null>;

// Shopify's native Product Recommendations for cross-sell modules
export const getProductRecommendations = createServerFn({ method: "GET" })
  .validator((data) => z.object({ productId: z.string() }).parse(data))
  .handler(async ({ data }) => {
    const result = await storefrontApiRequestWithSellingPlanFallback<{
      data: { productRecommendations: ShopifyProductNode[] | null };
    }>(PRODUCT_RECOMMENDATIONS_QUERY, PRODUCT_RECOMMENDATIONS_QUERY_FALLBACK, { productId: data.productId });

    return (result.data.productRecommendations ?? []).map(mapShopifyProduct);
  }) as (opts: { data: { productId: string } }) => Promise<MappedProduct[]>;
