import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronDown, Truck, Recycle, Sparkles, CalendarDays, ArrowRight, PackageCheck, Clock, ShieldCheck, Gift } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CANCELLATION_POLICY } from "@/lib/lead-time";
import { PolicyList } from "@/components/policy";
import { PageHeader } from "@/components/shop-data";

const TABS = ["rent", "buy", "shipping", "faq"] as const;
type Tab = (typeof TABS)[number];

const TAB_LABELS: Record<Tab, string> = {
  rent: "Rental Process",
  buy: "Buy / Preorder",
  shipping: "Shipping & Returns",
  faq: "FAQ",
};

export const Route = createFileRoute("/how-it-works")({
  validateSearch: (s: Record<string, unknown>): { tab?: Tab } => ({
    tab: TABS.includes(s.tab as Tab) ? (s.tab as Tab) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "How Fleurmore Works | Rent or Buy Wedding Flowers" },
      { name: "description", content: "Two ways to order: rent a full floral set and ship it back, or buy pieces outright as a made-to-order preorder. Plus shipping, returns and FAQ." },
      { property: "og:title", content: "How Fleurmore Works" },
      { property: "og:description", content: "Rent it and send it back, or buy it and keep it forever." },
      { property: "og:url", content: "https://fleurmore.com/how-it-works" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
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
  ["Browse & reserve", "Lock in your date up to 18 months out - the rental fee is charged in full at checkout plus a 25% refundable damage deposit."],
  ["Personalize your palette", "Swap stems, add bouts, upgrade centerpieces."],
  ["Final review", "Your designer confirms every detail 6 weeks before the event."],
  ["Delivered to your door", "Arrives ahead of event, styled and stem-perfect, in reusable Fleurmore crates."],
  ["Say I do", "Carry it. Toss it. Pose with it. It's yours for the weekend."],
  ["Ship it home", "Repack, drop off. We refresh, redesign, and rehome every single stem."],
];

const timeline = [
  ["12–18 months out", "Reserve your date. Your rental fee is charged in full, plus a 25% refundable damage deposit."],
  ["6–12 months out", "Explore lookbooks and start pinning your bouquet."],
  ["3–6 months out", "Book a virtual design call with a Fleurmore stylist."],
  ["60 days out", "Finalize all pieces. Final invoice sent."],
  ["Wedding week", "Florals arrive Wednesday. Styled by Thursday."],
  ["Monday after", "Repack and drop off with the prepaid label."],
];

const buySteps = [
  ["Choose Buy at checkout", "Every Fleurmore piece can be purchased outright - the Buy price appears next to the rental price on each product."],
  ["Your piece goes into production", "Purchased pieces are made to order, so nothing is pulled from the rental fleet. Nothing ships from stock."],
  ["Production window: 6-8 weeks", "Standard preorder lead time from the day your order is confirmed."],
  // ["Rush preorder available", "Need it sooner? Rush production compresses the window to 10–14 business days for an added fee, subject to studio capacity."],
  ["Ships once, keeps forever", "Your piece arrives in a keepsake box roughly one week before your date. There is no return crate and no return label - it is yours."],
  ["Final sale", "Because each purchased piece is made for you, buys are final sale and cannot be exchanged or returned. Rentals are the flexible option."],
];

const buyNotes = [
  { icon: Clock, t: "Order 8+ weeks out", d: "Standard preorder needs 6-8 weeks in the studio plus shipping. Order earlier for peak season." },
  { icon: Gift, t: "Arrives as a keepsake", d: "Packed in a lined presentation box, ready to display or preserve." },
  { icon: ShieldCheck, t: "Same designers, same stems", d: "Purchased pieces are built to the exact spec as the rental originals." },
  { icon: PackageCheck, t: "No return step", d: "Nothing to repack, no drop-off deadline, no deposit hold." },
];

const shipping = [
  ["Outbound delivery", "Your florals arrive at your door two days before the wedding via FedEx priority, in reusable Fleurmore crates. Delivery is included on rentals over $250."],
  ["Unpack & stage", "Unpack on arrival, fluff the foliage, and keep everything cool and out of direct sun. Every crate ships with a stylist repair kit and 10% extra stems."],
  ["Return window", "Rentals go back in the same crate with the prepaid label included in your box. Drop off by the Tuesday after your wedding — five days after the event."],
  ["Damaged or missing stems", "Normal wedding wear is expected and never charged. Report anything broken on arrival within 24 hours via the hotline number in your crate and we ship a replacement overnight where possible."],
  ["Deposit release", "Rentals are charged in full at checkout plus a 25% refundable damage deposit. The deposit is refunded within 5 business days of the crate scanning back into the studio in good condition."],
  ["Where we ship", "The United States and Canada today. Purchased pieces ship to the same regions. The UK launches in early 2027 — join the waitlist from the contact page."],
];

const faqs: [string, string][] = [
  ["Are the flowers real?", "Every Fleurmore piece is designed with premium faux florals — *almost* indistinguishable from fresh on camera, and made to be used again for hundreds of events."],
  ["How does shipping work?", "Your florals arrive at your door two days before your wedding via FedEx priority. Rental returns ship in the same Fleurmore crates using the prepaid label included."],
  ["What is the difference between renting and buying?", "Renting is the flexible, lower-cost option: you get the full set for the wedding weekend and ship it back in the prepaid crate. Buying is a made-to-order preorder — the piece is produced for you, ships in a keepsake box, and is yours to keep."],
  // ["How long does a preorder take?", "Standard purchased pieces are produced in 3–5 weeks; installations run 5–7 weeks. Rush production is available at 10–14 business days subject to capacity."],
  ["Can I return something I purchased?", "Purchased pieces are made to order, so they are final sale. If you want flexibility, rent the piece instead — rentals can be changed freely until 60 days out."],
  // ["What if a stem arrives damaged?", "Every crate ships with a stylist repair kit and a 24/7 hotline. We also send 10% extra stems standard."],
  // ["Do you ship internationally?", "Currently the US and Canada. UK launches early 2027 — join the waitlist."],
  ["Can I customize a set?", "Yes. Every collection is a starting point. Add, remove, resize — our stylists build the final set with you."],
];

function HowItWorks() {
  const { tab } = Route.useSearch();
  const active: Tab = tab ?? "rent";
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
      <PageHeader
        eyebrow="How It Works"
        title="Rent it, or make it yours."
        sub="Two ways to order every Fleurmore piece - a full rental set that ships back in one prepaid crate, or a made-to-order purchase you keep forever."
      />

      <section className="bg-ivory">
        <div className="max-w-[1440px] mx-auto px-6 py-12 grid md:grid-cols-4 gap-8">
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

      <div className="sticky top-[64px] z-30 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-[1440px] mx-auto px-6 flex flex-wrap gap-1">
          {TABS.map((t) => (
            <Link
              key={t}
              to="/how-it-works"
              search={t === "rent" ? {} : { tab: t }}
              className={`px-5 py-4 text-xs sm:text-sm tracking-wider uppercase transition-colors border-b-2 -mb-px ${
                active === t ? "border-bordeaux text-bordeaux" : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {TAB_LABELS[t]}
            </Link>
          ))}
        </div>
      </div>

      {active === "rent" && (
        <>
          <section className="max-w-[1440px] mx-auto px-6 py-16">
            <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">The Rental Process</span>
            <h2 className="serif text-4xl lg:text-5xl mt-3 mb-10">Six steps between you and the aisle.</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {steps.map(([t, d], i) => (
                <div key={t} className="border-t border-border pt-6">
                  <span className="serif text-4xl text-bordeaux">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="serif text-2xl mt-3 mb-2">{t}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{d}</p>
                </div>
              ))}
            </div>
          </section>

          {/* <section className="bg-ivory">
            <div className="max-w-[1440px] mx-auto px-6 py-16">
              <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">The Rental Timeline</span>
              <h2 className="serif text-4xl lg:text-5xl mt-3 mb-10">From "yes" to "I do."</h2>
              <div className="space-y-1">
                {timeline.map(([when, what]) => (
                  <div key={when} className="grid md:grid-cols-[240px_1fr] gap-6 py-6 border-t border-border">
                    <span className="serif text-xl text-bordeaux">{when}</span>
                    <p className="text-muted-foreground">{what}</p>
                  </div>
                ))}
              </div>
            </div>
          </section> */}
        </>
      )}

      {active === "buy" && (
        <>
          <section className="max-w-[1440px] mx-auto px-6 py-16">
            <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">Buy & Preorder</span>
            <h2 className="serif text-4xl lg:text-5xl mt-3 mb-4">Made to order, yours to keep.</h2>
            <p className="text-muted-foreground max-w-2xl leading-relaxed mb-10">
              Choosing Buy turns your piece into a preorder: it is produced in our studio after you order, ships once, and never comes back to us.
            </p>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {buySteps.map(([t, d], i) => (
                <div key={t} className="border-t border-border pt-6">
                  <span className="serif text-4xl text-bordeaux">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="serif text-2xl mt-3 mb-2">{t}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{d}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-ivory">
            <div className="max-w-[1440px] mx-auto px-6 py-16">
              <h2 className="serif text-3xl lg:text-4xl mb-10">What a preorder includes</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                {buyNotes.map((v) => (
                  <div key={v.t} className="flex items-start gap-4">
                    <v.icon className="w-6 h-6 text-bordeaux shrink-0 mt-1" strokeWidth={1.25} />
                    <div>
                      <h3 className="serif text-xl">{v.t}</h3>
                      <p className="text-sm text-muted-foreground">{v.d}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-12">
                <Link to="/flowers" className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 text-sm uppercase tracking-widest hover:bg-bordeaux transition-colors">
                  Shop pieces to buy <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </section>
        </>
      )}

      {active === "shipping" && (
        <section className="max-w-3xl mx-auto px-6 py-16">
          <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">Shipping & Returns</span>
          <h2 className="serif text-4xl lg:text-5xl mt-3 mb-10">Door to door, both ways.</h2>
          <div className="space-y-1">
            {shipping.map(([t, d]) => (
              <div key={t} className="py-6 border-t border-border">
                <h3 className="serif text-2xl mb-2">{t}</h3>
                <p className="text-muted-foreground leading-relaxed">{d}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 rounded-2xl border border-border bg-ivory/60 p-6">
            <h3 className="serif text-2xl mb-2">Changes &amp; cancellations</h3>
            <p className="text-muted-foreground leading-relaxed">{CANCELLATION_POLICY}</p>
            <PolicyList className="mt-4" />
          </div>
        </section>
      )}

      {active === "faq" && (
        <section className="max-w-3xl mx-auto px-6 py-16">
          <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">FAQ</span>
          <h2 className="serif text-4xl lg:text-5xl mt-3 mb-10">Everything couples ask us.</h2>
          <div className="border-t border-border">
            {faqs.map(([q, a], i) => (
              <div key={q} className="border-b border-border">
                <button onClick={() => setOpen(open === i ? null : i)} className="w-full flex items-center justify-between py-5 text-left gap-4">
                  <span className="serif text-xl">{q}</span>
                  <ChevronDown className={`w-5 h-5 shrink-0 transition-transform ${open === i ? "rotate-180" : ""}`} />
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
        </section>
      )}
      </main>
      <SiteFooter />
    </div>
  );
}
