import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PageHeader, images } from "@/components/shop-data";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Fleurmore | The Modern Wedding Florist" },
      { name: "description", content: "Fleurmore is rethinking wedding florals — designer-grade blooms, rented instead of thrown away. Meet the team, our studios, and our sustainability commitments." },
      { property: "og:title", content: "About Fleurmore" },
      { property: "og:description", content: "Designer wedding florals, rented and returned. Founded 2018." },
    ],
  }),
  component: About,
});

const stats = [
  // ["41,000+", "Weddings styled"],
  // ["1.6M", "Stems kept out of landfills"],
  ["4.9 / 5", "Average rating"],
  // ["18 mo", "Advance you can book"],
];

// const team = [
//   { name: "Callie Winters", role: "Founder & Head of Design" },
//   { name: "Marcus Ojo", role: "Creative Director" },
//   { name: "Ines Delacroix", role: "Head of Studio, Nashville" },
//   { name: "Priya Rao", role: "Head of Studio, Los Angeles" },
// ];

const values = [
  ["Design first", "Every collection is thoughtfully curated and styled to perfection."],
  ["Sustainably obsessed", "Rental means every stem gets used across hundreds of weddings, not tossed after one."],
  ["Transparent pricing, no surprises", "You see the exact price of every design upfront, so you can budget with total confidence and zero last-minute cost markups."],
  ["Endlessly customizable", "Every collection is a starting point. Swap, add, resize - we'll build it with you."],
];

function About() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
      <PageHeader
        eyebrow="Fleurmore"
        title="A modern floral studio rethinking event florals for hosts who value style, convenience, and zero waste."
        // sub="Fleurmore was born after watching too many hosts spend thousands on flowers that last for a single afternoon and head straight to the landfill the next morning."
      />

      <section className="max-w-[1440px] mx-auto px-6 py-20 grid lg:grid-cols-2 gap-14 items-center">
        <div className="aspect-[4/5] overflow-hidden bg-muted">
          <img src={images.hero} alt="Fleurmore founder" loading="lazy" className="w-full h-full object-cover" />
        </div>
        <div>
          <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">Our story</span>
          <h2 className="serif text-4xl lg:text-5xl mt-3 mb-6">Rent the flowers. Keep the memory.</h2>
          <div className="space-y-4 text-muted-foreground leading-relaxed">
            <p>Fleurmore started with a simple, frustrating truth: event flowers cost a fortune for a single afternoon, and by the next morning, they're sitting in a dumpster. We knew there had to be a better way to host beautiful events without the waste.</p>
            <p>So we created a better system: zero-waste floral rentals. We use high-grade, realistic florals to create arrangements that deliver maximum visual impact without the single-use price tag.</p>
            {/* <p>Today, more than 41,000 couples have gotten married with Fleurmore florals in their hands. Our design studios in Nashville and Los Angeles ship weekly to every corner of the country.</p> */}
          </div>
          <Link to="/how-it-works" className="mt-8 inline-block bg-primary text-primary-foreground px-6 py-3 text-sm uppercase tracking-widest hover:bg-bordeaux transition-colors">See how it works</Link>
        </div>
      </section>

      <section className="bg-primary text-primary-foreground">
        <div className="max-w-[1440px] mx-auto px-6 py-4 grid gap-8 text-center">
          {stats.map(([n, l]) => (
            <div key={l}>
              <div className="serif text-3xl text-blush">{n}</div>
              <div className="text-xs uppercase tracking-widest mt-3 text-primary-foreground/70">{l}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-6 py-20">
        <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">What we believe</span>
        <h2 className="serif text-4xl lg:text-5xl mt-3 mb-12">Four things, held very tightly.</h2>
        <div className="grid md:grid-cols-2 gap-10">
          {values.map(([t, d]) => (
            <div key={t} className="border-t border-border pt-6">
              <h3 className="serif text-2xl mb-3">{t}</h3>
              <p className="text-muted-foreground leading-relaxed">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-ivory">
        <div className="max-w-[1440px] mx-auto px-6 py-20">
          {/* <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">The team</span> */}
          {/* <h2 className="serif text-4xl lg:text-5xl mt-3 mb-12">The designers behind the blooms.</h2> */}
          {/* <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {team.map((m) => (
              <div key={m.name}>
                <div className="aspect-square bg-muted mb-3 overflow-hidden">
                  <img src={images.prodBridesmaid} alt={m.name} loading="lazy" className="w-full h-full object-cover" />
                </div>
                <h3 className="serif text-xl">{m.name}</h3>
                <p className="text-xs uppercase tracking-widest text-muted-foreground">{m.role}</p>
              </div>
            ))}
          </div> */}
        </div>
      </section>
      </main>
      <SiteFooter />
    </div>
  );
}
