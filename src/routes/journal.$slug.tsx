import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getPost, journalPosts, type JournalPost as JournalPostType } from "@/lib/journal-data";

export const Route = createFileRoute("/journal/$slug")({
  loader: ({ params }) => {
    const post = getPost(params.slug);
    if (!post) throw notFound();
    return { post };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) {
      return { meta: [{ title: "Article not found | Fleurmore" }, { name: "robots", content: "noindex" }] };
    }
    const { post } = loaderData;
    const url = `https://fleurmore.com/journal/${params.slug}`;
    return {
      meta: [
        { title: `${post.title} | The Fleurmore Journal` },
        { name: "description", content: post.excerpt },
        { property: "og:title", content: post.title },
        { property: "og:description", content: post.excerpt },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            description: post.excerpt,
            image: post.img,
            articleSection: post.category,
            url,
            author: { "@type": "Organization", name: "Fleurmore" },
            publisher: { "@type": "Organization", name: "Fleurmore" },
          }),
        },
      ],
    };
  },
  notFoundComponent: PostNotFound,
  component: JournalPost,
});

function PostNotFound() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-6 py-32 text-center">
        <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">404</span>
        <h1 className="serif text-5xl mt-4">Article not found.</h1>
        <Link to="/journal" className="inline-block mt-8 border border-primary px-8 py-3 text-sm uppercase tracking-widest hover:bg-primary hover:text-primary-foreground transition-colors">
          Back to the journal
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}

function JournalPost() {
  const { post } = Route.useLoaderData() as { post: JournalPostType };
  const more = journalPosts.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <article>
          <div className="bg-ivory border-b border-border">
            <div className="max-w-3xl mx-auto px-6 py-16 lg:py-20 text-center">
              <Link to="/journal" search={{ category: post.category }} className="text-[11px] tracking-[0.24em] uppercase text-bordeaux hover:underline">
                {post.category}
              </Link>
              <h1 className="serif text-4xl lg:text-6xl mt-4 leading-tight">{post.title}</h1>
              <p className="text-muted-foreground mt-5 leading-relaxed">{post.excerpt}</p>
              <span className="text-xs uppercase tracking-widest text-muted-foreground mt-5 inline-block">{post.read}</span>
            </div>
          </div>

          <div className="max-w-5xl mx-auto px-6 pt-12">
            <div className="aspect-[16/9] overflow-hidden bg-muted">
              <img src={post.img} alt={post.title} className="w-full h-full object-cover" />
            </div>
          </div>

          <div className="max-w-2xl mx-auto px-6 py-14 space-y-10">
            {post.sections.map((s) => (
              <section key={s.heading}>
                <h2 className="serif text-2xl lg:text-3xl mb-4">{s.heading}</h2>
                {s.body.map((para) => (
                  <p key={para.slice(0, 24)} className="text-muted-foreground leading-relaxed mb-4">{para}</p>
                ))}
              </section>
            ))}

            <div className="border-t border-border pt-10 flex flex-wrap gap-3">
              <Link to="/flowers" className="bg-primary text-primary-foreground px-6 py-3 text-xs uppercase tracking-widest hover:bg-bordeaux transition-colors">
                Shop the florals
              </Link>
              <Link to="/how-it-works" className="border border-primary px-6 py-3 text-xs uppercase tracking-widest hover:bg-primary hover:text-primary-foreground transition-colors">
                How it works
              </Link>
            </div>
          </div>
        </article>

        <section className="bg-ivory">
          <div className="max-w-[1440px] mx-auto px-6 py-16">
            <h2 className="serif text-3xl mb-8">More from the journal</h2>
            <div className="grid md:grid-cols-3 gap-8">
              {more.map((p) => (
                <Link key={p.slug} to="/journal/$slug" params={{ slug: p.slug }} className="group">
                  <div className="aspect-[4/3] overflow-hidden mb-4 bg-muted">
                    <img src={p.img} alt={p.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  </div>
                  <span className="text-[11px] tracking-widest uppercase text-bordeaux">{p.category}</span>
                  <h3 className="serif text-xl mt-1 group-hover:text-bordeaux transition-colors leading-snug">{p.title}</h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
