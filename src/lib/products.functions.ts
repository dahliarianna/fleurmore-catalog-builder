import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  storefrontApiRequest,
  PRODUCTS_QUERY,
  PRODUCT_BY_HANDLE_QUERY,
  mapShopifyProduct,
  type MappedProduct,
  type ShopifyProductNode,
} from "./shopify";

// Fetch all products from Shopify Storefront API (server-side)
export const getAllProducts = createServerFn({ method: "GET" }).handler(
  async () => {
    const data = await storefrontApiRequest<{
      data: { products: { edges: Array<{ node: ShopifyProductNode }> } };
    }>(PRODUCTS_QUERY, { first: 100 });

    return data.data.products.edges.map((e) => mapShopifyProduct(e.node));
  },
);

// Fetch a single product by its Shopify handle (used as slug in routes)
export const getProductByHandle = createServerFn({ method: "GET" })
  .inputValidator((data) =>
    z.object({ handle: z.string() }).parse(data),
  )
  .handler(async ({ data }) => {
    const result = await storefrontApiRequest<{
      data: { productByHandle: ShopifyProductNode | null };
    }>(PRODUCT_BY_HANDLE_QUERY, { handle: data.handle });

    return result.data.productByHandle
      ? mapShopifyProduct(result.data.productByHandle)
      : null;
  }) as (opts: { data: { handle: string } }) => Promise<MappedProduct | null>;
