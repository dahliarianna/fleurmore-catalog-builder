import { useQuery } from "@tanstack/react-query";
import { ProductCard } from "@/components/shop-data";
import { getProductRecommendations } from "@/lib/products.functions";
import {
  collectionOf,
  completeTheLook,
  isCatalogProduct,
} from "@/lib/merchandising";
import type { MappedProduct } from "@/lib/shopify";

/**
 * Cross-sell grid below the product details, powered by Shopify's native
 * Product Recommendations and narrowed to the product's own collection.
 */
export function CompleteTheLook({
  product,
  allProducts,
}: {
  product: MappedProduct;
  allProducts: MappedProduct[];
}) {
  const { data: recommendations = [] } = useQuery({
    queryKey: ["shopify-recommendations", product.id],
    queryFn: () => getProductRecommendations({ data: { productId: product.id } }),
    staleTime: 5 * 60 * 1000,
  });

  const collection = collectionOf(product);
  const fallback = allProducts.filter(
    (p) => isCatalogProduct(p) && p.cat === product.cat,
  );
  const picks = completeTheLook(product, recommendations, fallback, 4);
  if (picks.length === 0) return null;

  return (
    <section className="max-w-[1440px] mx-auto px-6 py-20 border-t border-border">
      <h2 className="serif text-3xl">Complete the Look</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        More pieces from the {collection?.title ?? product.cat} collection, reserved together.
      </p>
      <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
        {picks.map((p) => (
          <div key={p.slug}>
            <ProductCard p={p} />
            <p className="mt-2 text-[11px] tracking-[0.12em] uppercase text-bordeaux/70">
              Pairs with your {product.cat.toLowerCase()}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
