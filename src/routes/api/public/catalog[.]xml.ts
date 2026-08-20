import { createFileRoute } from "@tanstack/react-router";
import {
  storefrontApiRequest,
  PRODUCTS_QUERY,
  mapShopifyProduct,
  gidToNumericId,
  type ShopifyProductNode,
  type MappedProduct,
} from "@/lib/shopify";

const BASE_URL = "https://fleurmore.com";

/** Service SKUs that must never appear in the Meta catalog. */
const HIDDEN_HANDLES = new Set(["refundable-damage-deposit", "extended-rental-5-days"]);

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

type FeedItem = {
  id: string;
  title: string;
  description: string;
  link: string;
  image: string;
  additionalImages: string[];
  price: number;
  currency: string;
  available: boolean;
  category: string;
  group: string;
};

function itemsForProduct(p: MappedProduct): FeedItem[] {
  const base = {
    description:
      (p.blurb || `${p.name} by Fleurmore — designer event florals delivered nationwide.`).slice(0, 4900),
    link: `${BASE_URL}/flowers/${p.slug}`,
    image: p.img,
    additionalImages: p.gallery.filter((g) => g && g !== p.img).slice(0, 10),
    currency: p.currencyCode || "USD",
    available: p.available,
    category: p.cat || "Home & Garden > Decor > Artificial Flowers",
    group: gidToNumericId(p.id),
  };

  const items: FeedItem[] = [];
  if (p.canRent && p.rentVariantId) {
    items.push({
      ...base,
      id: gidToNumericId(p.rentVariantId),
      title: `${p.name} — Rental`,
      price: p.rentAmount,
    });
  }
  if (p.canBuy && p.buyVariantId) {
    items.push({
      ...base,
      id: gidToNumericId(p.buyVariantId),
      title: `${p.name} — Purchase`,
      price: p.buyAmount,
    });
  }
  return items.filter((i) => i.id && i.image && i.price > 0);
}

function renderItem(i: FeedItem): string {
  const extra = i.additionalImages
    .map((url) => `      <g:additional_image_link>${esc(url)}</g:additional_image_link>`)
    .join("\n");
  return `    <item>
      <g:id>${esc(i.id)}</g:id>
      <g:item_group_id>${esc(i.group)}</g:item_group_id>
      <g:title>${esc(i.title)}</g:title>
      <g:description>${esc(i.description)}</g:description>
      <g:link>${esc(i.link)}</g:link>
      <g:image_link>${esc(i.image)}</g:image_link>
${extra}
      <g:availability>${i.available ? "in stock" : "out of stock"}</g:availability>
      <g:condition>new</g:condition>
      <g:price>${i.price.toFixed(2)} ${esc(i.currency)}</g:price>
      <g:brand>Fleurmore</g:brand>
      <g:product_type>${esc(i.category)}</g:product_type>
    </item>`;
}

export const Route = createFileRoute("/api/public/catalog.xml")({
  server: {
    handlers: {
      GET: async () => {
        let items: FeedItem[] = [];
        try {
          const data = await storefrontApiRequest<{
            data: { products: { edges: Array<{ node: ShopifyProductNode }> } };
          }>(PRODUCTS_QUERY, { first: 100 });

          items = data.data.products.edges
            .filter((e) => !HIDDEN_HANDLES.has(e.node.handle))
            .flatMap((e) => itemsForProduct(mapShopifyProduct(e.node)));
        } catch (e) {
          console.error("Meta catalog feed: failed to fetch products", e);
          return new Response("Catalog temporarily unavailable", { status: 503 });
        }

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>Fleurmore Product Catalog</title>
    <link>${BASE_URL}</link>
    <description>Designer wedding florals and hand-tied bouquets — rent or buy.</description>
${items.map(renderItem).join("\n")}
  </channel>
</rss>`;

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=1800",
          },
        });
      },
    },
  },
});
