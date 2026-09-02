import { createFileRoute } from "@tanstack/react-router";
import {
  storefrontApiRequest,
  PRODUCTS_QUERY,
  mapShopifyProduct,
  gidToNumericId,
  type ShopifyProductNode,
  type MappedProduct,
} from "@/lib/shopify";
import { sanitizeFeedDescription } from "@/lib/feed-text";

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

/** Google taxonomy path Meta expects for artificial floral arrangements. */
const GOOGLE_CATEGORY = "Home & Garden > Decor > Artificial Flowers";

/** Flat US shipping rate advertised in the feed. */
const SHIPPING_PRICE = "9.99 USD";
/** Stocked gift bouquets ship cheaper than made-to-order event pieces. */
const BOUQUET_SHIPPING_PRICE = "4.99 USD";
const SHIPPING_COUNTRY = "US";

/** Stock number reported to Meta for ready-to-ship items (made-to-order is unlimited). */
const IN_STOCK_QUANTITY = 25;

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
  /** rent | buy — used as custom_label_0 so ad sets can split by ownership mode. */
  ownership: "rent" | "buy";
  /** Collection handles, so a collection like `bouquet` can be its own ad set. */
  collections: string;
  color: string;
  size: string;
  /** Advertised US shipping rate for this item. */
  shippingPrice: string;
};

function itemsForProduct(p: MappedProduct): FeedItem[] {
  const base = {
    // Shopify copy is sanitized here: Meta rejects markup and promotional claims.
    description:
      sanitizeFeedDescription(p.blurb) ||
      `${p.name} by Fleurmore — designer event florals delivered nationwide.`,
    link: `${BASE_URL}/flowers/${p.slug}`,
    image: p.img,
    additionalImages: p.gallery.filter((g) => g && g !== p.img).slice(0, 10),
    currency: p.currencyCode || "USD",
    available: p.available,
    category: p.cat || GOOGLE_CATEGORY,
    group: gidToNumericId(p.id),
    collections: (p.collections || []).map((c) => c.handle).join(","),
    color: p.tag || "",
    size: p.sizeLabel || "",
    shippingPrice: p.giftBouquet ? BOUQUET_SHIPPING_PRICE : SHIPPING_PRICE,
  };

  const items: FeedItem[] = [];
  if (p.canRent && p.rentVariantId) {
    items.push({
      ...base,
      id: gidToNumericId(p.rentVariantId),
      title: `${p.name} — Rental`,
      price: p.rentAmount,
      ownership: "rent",
    });
  }
  if (p.canBuy && p.buyVariantId) {
    items.push({
      ...base,
      id: gidToNumericId(p.buyVariantId),
      title: `${p.name} — Purchase`,
      price: p.buyAmount,
      ownership: "buy",
    });
  }
  return items.filter((i) => i.id && i.image && i.price > 0);
}

function renderItem(i: FeedItem): string {
  const extra = i.additionalImages
    .map((url) => `      <g:additional_image_link>${esc(url)}</g:additional_image_link>`)
    .join("\n");
  const optional = [
    i.color ? `      <g:color>${esc(i.color)}</g:color>` : "",
    i.size ? `      <g:custom_label_2>${esc(i.size)}</g:custom_label_2>` : "",
    i.collections ? `      <g:custom_label_1>${esc(i.collections)}</g:custom_label_1>` : "",
    i.available ? `      <g:quantity_to_sell_on_facebook>${IN_STOCK_QUANTITY}</g:quantity_to_sell_on_facebook>` : "",
  ]
    .filter(Boolean)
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
      <g:google_product_category>${esc(GOOGLE_CATEGORY)}</g:google_product_category>
      <g:identifier_exists>no</g:identifier_exists>
      <g:material>Artificial florals</g:material>
      <g:visibility>published</g:visibility>
      <g:custom_label_0>${i.ownership}</g:custom_label_0>
${optional}
      <g:shipping>
        <g:country>${SHIPPING_COUNTRY}</g:country>
        <g:service>Standard</g:service>
        <g:price>${i.shippingPrice}</g:price>
      </g:shipping>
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
