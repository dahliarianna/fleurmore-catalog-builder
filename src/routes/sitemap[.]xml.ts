import { createFileRoute } from "@tanstack/react-router";
import { storefrontApiRequest, PRODUCTS_QUERY, mapShopifyProduct } from "@/lib/shopify";
import { categoryGroups } from "@/components/shop-data";
import { journalPosts } from "@/lib/journal-data";

const BASE_URL = "https://fleurmore.com";

interface SitemapEntry {
  path: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        // Fetch live product slugs from Shopify
        let productPaths: SitemapEntry[] = [];
        try {
          const data = await storefrontApiRequest<{
            data: { products: { edges: Array<{ node: any }> } };
          }>(PRODUCTS_QUERY, { first: 100 });
          const products = data.data.products.edges.map((e) => mapShopifyProduct(e.node));
          productPaths = products.map((p) => ({
            path: `/flowers/${p.slug}`,
            changefreq: "weekly" as const,
            priority: "0.6",
          }));
        } catch (e) {
          console.error("Sitemap: failed to fetch products", e);
        }

        const entries: SitemapEntry[] = [
          { path: "/", changefreq: "weekly", priority: "1.0" },
          { path: "/flowers", changefreq: "weekly", priority: "0.9" },
          { path: "/collections", changefreq: "monthly", priority: "0.8" },
          { path: "/shop-by-color", changefreq: "monthly", priority: "0.8" },
          { path: "/how-it-works", changefreq: "monthly", priority: "0.7" },
          { path: "/journal", changefreq: "weekly", priority: "0.6" },
          { path: "/about", changefreq: "yearly", priority: "0.5" },
          { path: "/contact", changefreq: "yearly", priority: "0.5" },
          { path: "/search", changefreq: "yearly", priority: "0.3" },
          { path: "/privacy", changefreq: "yearly", priority: "0.3" },
          { path: "/terms", changefreq: "yearly", priority: "0.3" },

          ...categoryGroups.flatMap((g) =>
            g.items.map((i) => ({
              path: `/flowers/category/${i.slug}`,
              changefreq: "weekly" as const,
              priority: "0.7",
            })),
          ),
          ...journalPosts.map((p) => ({
            path: `/journal/${p.slug}`,
            changefreq: "monthly" as const,
            priority: "0.5",
          })),
          ...productPaths,
        ];

        const urls = entries.map((e) =>
          [
            `  <url>`,
            `    <loc>${BASE_URL}${e.path}</loc>`,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            `  </url>`,
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
