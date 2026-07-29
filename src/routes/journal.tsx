import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PageHeader, images } from "@/components/shop-data";

export const Route = createFileRoute("/journal")({
  head: () => ({
    meta: [
      { title: "The Fleurmore Journal | Wedding Planning & Real Weddings" },
      { name: "description", content: "Planning guides, real Fleurmore weddings, styling tips from our design studio, and press." },
      { property: "og:title", content: "The Fleurmore Journal" },
      { property: "og:description", content: "Wedding planning, less wilted." },
      { property: "og:url", content: "https://fleurmore.com/journal" },
    ],
    links: [{ rel: "canonical", href: "https://fleurmore.com/journal" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Blog",
          name: "The Fleurmore Journal",
          url: "https://fleurmore.com/journal",
          publisher: { "@type": "Organization", name: "Fleurmore" },
          blogPost: [
            {
              "@type": "BlogPosting",
              headline: featured.title,
              description: featured.excerpt,
              image: featured.img,
              author: { "@type": "Organization", name: "Fleurmore" },
            },
            ...posts.map((p) => ({
              "@type": "BlogPosting" as const,
              headline: p.title,
              image: p.img,
              articleSection: p.tag,
              author: { "@type": "Organization", name: "Fleurmore" },
            })),
          ],
        }),
      },
    ],
  }),
  component: Journal,
});

const featured = {
  tag: "Planning Guide",
  title: "The 18-month floral countdown, one milestone at a time.",
  excerpt: "The single most-asked question we get from newly-engaged couples: when do I actually book the flowers? Here's the answer, week by week.",
  img: images.prodBridal,
};

const posts = [
  { tag: "Real Wedding", title: "A garden ceremony in the Hudson Valley", img: images.prodCeremony, read: "6 min read" },
  { tag: "Design Studio", title: "Why we're obsessed with bordeaux this fall", img: images.colNoir, read: "4 min read" },
  { tag: "Styling Tips", title: "How to style a sweetheart swag in 15 minutes", img: images.prodSwag, read: "5 min read" },
  { tag: "Planning Guide", title: "The realistic wedding floral budget", img: images.prodBridal, read: "8 min read" },
  { tag: "Real Wedding", title: "Terracotta and stone in Marfa, TX", img: images.colTerra, read: "7 min read" },
  { tag: "Press", title: "Fleurmore featured in Vogue's 2026 wedding report", img: images.colAiry, read: "3 min read" },
  { tag: "Design Studio", title: "Three ways to reuse bridesmaid bouquets at the reception", img: images.prodBridesmaid, read: "5 min read" },
  { tag: "Styling Tips", title: "Boutonnieres that actually stay pinned", img: images.prodBout, read: "3 min read" },
];

const categories = ["All", "Planning Guides", "Real Weddings", "Styling Tips", "Design Studio", "Press"];

function Journal() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
      <PageHeader
        eyebrow="The Journal"
        title="Wedding planning, less wilted."
        sub="Long-form planning guides, real Fleurmore weddings, and dispatches from our design studio."
      />

      <section className="max-w-[1440px] mx-auto px-6 py-10 border-b border-border">
        <div className="flex flex-wrap gap-2">
          {categories.map((c, i) => (
            <button key={c} className={`px-4 py-2 text-xs uppercase tracking-widest border transition-colors ${
              i === 0 ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-primary"
            }`}>{c}</button>
          ))}
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-6 py-16">
        <a href="#" className="grid lg:grid-cols-2 gap-8 lg:gap-14 group mb-20">
          <div className="aspect-[4/3] overflow-hidden bg-muted">
            <img src={featured.img} alt={featured.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
          </div>
          <div className="flex flex-col justify-center">
            <span className="text-[11px] tracking-widest uppercase text-bordeaux">Featured · {featured.tag}</span>
            <h2 className="serif text-4xl lg:text-5xl mt-4 group-hover:text-bordeaux transition-colors">{featured.title}</h2>
            <p className="text-muted-foreground mt-5 leading-relaxed">{featured.excerpt}</p>
            <span className="mt-6 text-xs uppercase tracking-widest border-b border-primary self-start pb-0.5">Read the guide →</span>
          </div>
        </a>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
          {posts.map((p) => (
            <a key={p.title} href="#" className="group">
              <div className="aspect-[4/5] overflow-hidden mb-4 bg-muted">
                <img src={p.img} alt={p.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              </div>
              <span className="text-[11px] tracking-widest uppercase text-bordeaux">{p.tag}</span>
              <h3 className="serif text-xl mt-1 group-hover:text-bordeaux transition-colors leading-snug">{p.title}</h3>
              <span className="text-xs text-muted-foreground uppercase tracking-wider mt-2 inline-block">{p.read}</span>
            </a>
          ))}
        </div>
      </section>
      </main>
      <SiteFooter />
    </div>
  );
}
