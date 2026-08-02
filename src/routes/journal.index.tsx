import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PageHeader } from "@/components/shop-data";
import { journalPosts, featuredPost, journalCategories } from "@/lib/journal-data";

type JournalSearch = { category?: string };

export const Route = createFileRoute("/journal/")({
  validateSearch: (s: Record<string, unknown>): JournalSearch => ({
    category: typeof s.category === "string" ? s.category : undefined,
  }),
  head: () => ({
    meta: [
      { title: "The Fleurmore Journal | Wedding Planning & Styling Guides" },
      { name: "description", content: "Planning guides, styling tips and real Fleurmore weddings — floral timelines, budgets, and how to style every piece." },
      { property: "og:title", content: "The Fleurmore Journal" },
      { property: "og:description", content: "Wedding planning, less wilted." },
      { property: "og:url", content: "https://fleurmore.com/journal" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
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
          blogPost: journalPosts.map((p) => ({
            "@type": "BlogPosting" as const,
            headline: p.title,
            description: p.excerpt,
            image: p.img,
            articleSection: p.category,
            url: `https://fleurmore.com/journal/${p.slug}`,
            author: { "@type": "Organization", name: "Fleurmore" },
          })),
        }),
      },
    ],
  }),
  component: Journal,
});

function Journal() {
  const { category } = Route.useSearch();
  const active = category && journalCategories.includes(category as never) ? category : "All";
  const list = journalPosts.filter((p) => active === "All" || p.category === active);
  const showFeatured = active === "All" || featuredPost.category === active;
  const grid = list.filter((p) => !(showFeatured && p.slug === featuredPost.slug));

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <PageHeader
          eyebrow="The Journal"
          title="Wedding planning, less wilted."
          sub="Long-form planning guides, styling tips from our design studio, and real Fleurmore weddings."
        />

        <section className="max-w-[1440px] mx-auto px-6 py-10 border-b border-border">
          <div className="flex flex-wrap gap-2">
            {journalCategories.map((c) => (
              <Link
                key={c}
                to="/journal"
                search={c === "All" ? {} : { category: c }}
                className={`px-4 py-2 text-xs uppercase tracking-widest border transition-colors ${
                  active === c ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-primary"
                }`}
              >
                {c}
              </Link>
            ))}
          </div>
        </section>

        <section className="max-w-[1440px] mx-auto px-6 py-16">
          {showFeatured && (
            <Link to="/journal/$slug" params={{ slug: featuredPost.slug }} className="grid lg:grid-cols-2 gap-8 lg:gap-14 group mb-20">
              <div className="aspect-[4/3] overflow-hidden bg-muted">
                <img src={featuredPost.img} alt={featuredPost.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              </div>
              <div className="flex flex-col justify-center">
                <span className="text-[11px] tracking-widest uppercase text-bordeaux">Featured · {featuredPost.category}</span>
                <h2 className="serif text-4xl lg:text-5xl mt-4 group-hover:text-bordeaux transition-colors">{featuredPost.title}</h2>
                <p className="text-muted-foreground mt-5 leading-relaxed">{featuredPost.excerpt}</p>
                <span className="mt-6 text-xs uppercase tracking-widest border-b border-primary self-start pb-0.5">Read the guide →</span>
              </div>
            </Link>
          )}

          {grid.length === 0 && !showFeatured ? (
            <p className="text-center text-muted-foreground py-16">More {active.toLowerCase()} coming soon.</p>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
              {grid.map((p) => (
                <Link key={p.slug} to="/journal/$slug" params={{ slug: p.slug }} className="group">
                  <div className="aspect-[4/5] overflow-hidden mb-4 bg-muted">
                    <img src={p.img} alt={p.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  </div>
                  <span className="text-[11px] tracking-widest uppercase text-bordeaux">{p.category}</span>
                  <h3 className="serif text-xl mt-1 group-hover:text-bordeaux transition-colors leading-snug">{p.title}</h3>
                  <span className="text-xs text-muted-foreground uppercase tracking-wider mt-2 inline-block">{p.read}</span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
