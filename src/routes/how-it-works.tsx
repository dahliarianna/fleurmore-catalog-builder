import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronDown, Truck, Recycle, Sparkles, CalendarDays, ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PageHeader } from "@/components/shop-data";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How Fleurmore Works | Rent Wedding Flowers" },
      { name: "description", content: "Six steps, zero stress. Reserve, personalize, ship, celebrate, return. See how Fleurmore delivers designer wedding florals to your door." },
      { property: "og:title", content: "How Fleurmore Works" },
      { property: "og:description", content: "Reserve. Personalize. Celebrate. Return. That's it." },
      { property: "og:url", content: "https://fleurmore.com/how-it-works" },
    ],
    links: [{ rel: "canonical", href: "https://fleurmore.com/how-it-works" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map(([q, a]) => ({
            "@type": "Question",
            name: q,
            acceptedAnswer: { "@type": "Answer", text: a },
          })),
        }),
      },
    ],
  }),
  component: HowItWorks,
});

const steps = [
  ["Browse & reserve", "Lock in your date up to 18 months out — no commitment beyond a small refundable deposit."],
  ["Personalize your palette", "Swap stems, add bouts, upgrade centerpieces. Free changes until 60 days out."],
  ["Final review", "Your designer confirms every detail 6 weeks before the wedding."],
  ["Delivered to your door", "Arrives two days early, styled and stem-perfect, in reusable Fleurmore crates."],
  ["Say I do", "Carry it. Toss it. Pose with it. It's yours for the weekend."],
  ["Ship it home", "Repack, drop off. We refresh, redesign, and rehome every single stem."],
];

const timeline = [
  ["12–18 months out", "Reserve your date. Pay a $200 deposit to hold your palette."],
  ["6–12 months out", "Explore lookbooks and start pinning your bouquet."],
  ["3–6 months out", "Book a virtual design call with a Fleurmore stylist."],
  ["60 days out", "Finalize all pieces. Final invoice sent."],
  ["Wedding week", "Florals arrive Wednesday. Styled by Thursday."],
  ["Monday after", "Repack and drop off with the prepaid label."],
];

const faqs: [string, string][] = [
  ["Are the flowers real?", "Every Fleurmore piece is designed with premium real-touch florals — indistinguishable from fresh on camera, and made to be used again for hundreds of weddings."],
  ["How does shipping work?", "Your florals arrive at your door two days before your wedding via FedEx priority. Returns ship in the same Fleurmore crates using the prepaid label included."],
  ["Can I keep the flowers?", "The Fleurmore rental model is what makes the pricing possible. If you want a keepsake bouquet, we offer a designer-made replica for purchase at checkout."],
  ["What if a stem arrives damaged?", "Every crate ships with a stylist repair kit and a 24/7 hotline. We also send 10% extra stems standard."],
  ["Do you ship internationally?", "Currently the US and Canada. UK launches early 2027 — join the waitlist."],
  ["Can I customize a set?", "Yes. Every collection is a starting point. Add, remove, resize — our stylists build the final set with you."],
];

function HowItWorks() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
      <PageHeader
        eyebrow="How It Works"
        title="Six steps between you and the aisle."
        sub="Ordered as easily as a dress. Delivered like a wedding gift. Returned like a rental car — with none of the effort."
      />

      <section className="max-w-[1440px] mx-auto px-6 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {steps.map(([t, d], i) => (
            <div key={t} className="border-t border-border pt-6">
              <span className="serif text-4xl text-bordeaux">{String(i+1).padStart(2,"0")}</span>
              <h2 className="serif text-2xl mt-3 mb-2">{t}</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-ivory">
        <div className="max-w-[1440px] mx-auto px-6 py-16 grid md:grid-cols-4 gap-8">
          {[
            { icon: Sparkles, t: "Designer Grade", d: "Museum-quality florals." },
            { icon: Truck, t: "Door to Door", d: "Both ways, prepaid." },
            { icon: Recycle, t: "Circular", d: "40+ stems saved per rental." },
            { icon: CalendarDays, t: "Reserve Early", d: "18 months out, no risk." },
          ].map((v) => (
            <div key={v.t} className="flex items-start gap-4">
              <v.icon className="w-6 h-6 text-bordeaux shrink-0 mt-1" strokeWidth={1.25} />
              <div>
                <h2 className="serif text-xl">{v.t}</h2>
                <p className="text-sm text-muted-foreground">{v.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-6 py-20">
        <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">The Rental Timeline</span>
        <h2 className="serif text-4xl lg:text-5xl mt-3 mb-12">From "yes" to "I do."</h2>
        <div className="space-y-1">
          {timeline.map(([when, what]) => (
            <div key={when} className="grid md:grid-cols-[240px_1fr] gap-6 py-6 border-t border-border">
              <span className="serif text-xl text-bordeaux">{when}</span>
              <p className="text-muted-foreground">{what}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-ivory">
        <div className="max-w-3xl mx-auto px-6 py-20">
          <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">FAQ</span>
          <h2 className="serif text-4xl lg:text-5xl mt-3 mb-10">Everything couples ask us.</h2>
          <div className="border-t border-border">
            {faqs.map(([q, a], i) => (
              <div key={q} className="border-b border-border">
                <button onClick={() => setOpen(open === i ? null : i)} className="w-full flex items-center justify-between py-5 text-left">
                  <span className="serif text-xl">{q}</span>
                  <ChevronDown className={`w-5 h-5 transition-transform ${open === i ? "rotate-180" : ""}`} />
                </button>
                {open === i && <p className="pb-5 text-muted-foreground leading-relaxed max-w-2xl">{a}</p>}
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link to="/contact" className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 text-sm uppercase tracking-widest hover:bg-bordeaux transition-colors">
              Still have questions? Chat with us <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
      </main>
      <SiteFooter />
    </div>
  );
}
