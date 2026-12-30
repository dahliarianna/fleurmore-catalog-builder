/**
 * Product data access layer — static catalog, no Shopify API calls.
 *
 * Formerly backed by TanStack Start server functions calling the Shopify
 * Storefront API. All functions now return synchronously from the local
 * static-products catalog so the app works without any external service.
 */

import {
  getAllStaticProducts,
  getStaticProductByHandle,
  getAllStaticCollections,
  getStaticCollectionByHandle,
} from "@/lib/static-products";
import type { MappedProduct } from "@/lib/shopify";

// ---------------------------------------------------------------------------
// Drop-in replacements for the former createServerFn wrappers.
// The call signatures are identical so no changes are needed in routes.
// ---------------------------------------------------------------------------

export async function getAllProducts(): Promise<MappedProduct[]> {
  return getAllStaticProducts();
}

export async function getProductByHandle(opts: {
  data: { handle: string };
}): Promise<MappedProduct | null> {
  return getStaticProductByHandle(opts.data.handle);
}

export async function getCollections() {
  return getAllStaticCollections();
}

export async function getCollectionByHandle(opts: { data: { handle: string } }) {
  return getStaticCollectionByHandle(opts.data.handle);
}

/**
 * Product recommendations — returns products from the same category,
 * excluding the current product.
 */
export async function getProductRecommendations(opts: {
  data: { productId: string };
}): Promise<MappedProduct[]> {
  const all = getAllStaticProducts();
  const current = all.find((p) => p.id === opts.data.productId);
  if (!current) return all.slice(0, 4);
  return all
    .filter(
      (p) =>
        p.id !== opts.data.productId &&
        (p.cat === current.cat ||
          p.collections.some((c) =>
            current.collections.some((cc) => cc.handle === c.handle),
          )),
    )
    .slice(0, 4);
}
