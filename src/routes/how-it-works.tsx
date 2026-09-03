import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronDown, Truck, Recycle, Sparkles, CalendarDays, ArrowRight, PackageCheck, Clock, ShieldCheck, Gift, Zap, CalendarClock } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CANCELLATION_POLICY } from "@/lib/lead-time";
import { PolicyList, DamagePolicyList } from "@/components/policy";
import { PageHeader } from "@/components/shop-data";

const TABS = ["rent", "buy", "preorder", "shipping", "policies", "faq"] as const;
type Tab = (typeof TABS)[number];

const TAB_LABELS: Record<Tab, string> = {
  rent: "Rental Process",
  buy: "Purchase Process",
  preorder: "Preorder & Timing",
  shipping: "Shipping & Returns",
  policies: "Policies",
  faq: "FAQ",
};

export const Route = createFileRoute("/how-it-works")({
  validateSearch: (s: Record<string, unknown>): { tab?: Tab } => ({
    tab: TABS.includes(s.tab as Tab) ? (s.tab as Tab) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "How Fleurmore Works | Rent or Buy Wedding Flowers" },
      { name: "description", content: "Rent a floral set and ship it back, or buy it outright and keep it. Both are made to order in a 6-8 week preorder window - see timing, shipping, returns and FAQ." },
      { property: "og:title", content: "How Fleurmore Works" },
      { property: "og:description", content: "Rent it and send it back, or buy it and keep it forever - plus exactly how preorder timing works." },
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
  ["Reserve your date", "Book up to 18 months out. You pay a 50% deposit today, plus tax and shipping; the remaining 50% is charged when your order ships. We never hold a separate damage deposit."],
  ["Confirm your palette", "Work with a stylist to swap stems, add boutonnieres, or resize centerpieces until the set is exactly yours."],
  ["Made to order for your date", "Unless the piece is marked Available now, your rental is produced in our studio after you order — a 6-8 week window. Nothing is pulled off a shelf."],
  ["Delivered to your door", "Arrives three days before your event, styled and stem-perfect, in reusable Fleurmore crates."],
  ["Say I do", "Carry it. Toss it. Pose with it. It's yours for the event."],
  ["Ship it back", "Repack in the same crate and drop it at any FedEx location on the next business day after your event with the prepaid label."],
];

const timeline = [
  ["12–18 months out", "Reserve your date with a 50% deposit. The balance is charged when your order ships."],
  ["6–12 months out", "Explore lookbooks and start pinning your bouquet."],
  ["3–6 months out", "Book a virtual design call with a Fleurmore stylist."],
  ["Order-by date", "Your set enters the 6-8 week production window. Every product page shows this deadline once your event date is saved."],
  ["Event week", "Florals arrive three days early. Styled the day before."],
  ["Next business day after", "Repack and drop off with the prepaid label."],
];

const buySteps = [
  ["Choose Buy at checkout", "Every Fleurmore piece can be purchased outright - the buy price appears next to the rental price on each product."],
  ["Made to order, same as a rental", "Purchased pieces are built in the same studio, to the same spec, by the same designers. Both paths are a preorder."],
  ["Production window: 6-8 weeks", "Standard lead time from the day your order is confirmed, plus a shipping buffer before your event."],
  ["50% today, 50% on shipping", "Made-to-order purchases split the same way as rentals: half at checkout, half when your piece ships. In-stock gift bouquets are charged in full at checkout. Fleurmore never holds a damage deposit — on purchases or rentals."],
  ["Ships once, keeps forever", "Your piece arrives in a lined keepsake box roughly a week before your date. No return crate, no return label, no drop-off deadline."],
  ["7-day return window", "Purchased goods may be returned within 7 days of delivery, in original packaging and new, unused condition. Refunds go back to the original payment method, less the original shipping cost. Toss bouquets are not eligible."],
];

const buyNotes = [
  { icon: Clock, t: "Order 8+ weeks out", d: "Standard preorder needs 6-8 weeks in the studio plus shipping. Order earlier for peak season." },
  { icon: Gift, t: "Arrives as a keepsake", d: "Packed in a lined presentation box, ready to display or preserve." },
  { icon: ShieldCheck, t: "Split into two payments", d: "50% at checkout with tax and shipping, 50% when your order ships. No damage deposit is ever held." },
  { icon: PackageCheck, t: "No return step", d: "Nothing to repack and no drop-off deadline - the piece is yours." },
];

const preorderStages = [
  ["Order confirmed", "Your event date is locked and a production slot is reserved for your set."],
  ["Build", "Your pieces are assembled by hand."],
  ["Quality check", "Every piece is inspected."],
  ["Pack & ship", "Packed and shipped to arrive before your event."],
];

const preorderNotes = [
  { icon: CalendarClock, t: "Rentals are preorders too", d: "Renting versus buying only changes what happens after the wedding - not how the piece is made." },
  { icon: Zap, t: "Available now is the exception", d: "Pieces tagged Available now are already built and ship in a few days - the only same-week option." },
  { icon: Clock, t: "One 6-8 week window", d: "The same studio window applies to rental and purchase preorders alike." },
  { icon: ShieldCheck, t: "Your slot is protected", d: "We only accept a preorder when the calendar can safely deliver it before your date." },
];

const shipping = [
  ["Outbound delivery", "Timing is measured from the end of production, not the day you order. Once your piece clears quality check it ships to arrive three days before the event via FedEx priority. Delivery is included on rentals over $250."],
  ["Unpack & stage", "Unpack on arrival and fluff the foliage."],
  ["Return window (rentals only)", "Rentals are for five days, beginning three days before your event and ending the next business day after your event. Put everything back in the same crate with the prepaid label inside and drop it at any FedEx location on the next business day. Purchases have no return step."],
  ["Damage policy (rentals only)", "Items returned with damage beyond ordinary wear and tear will incur a fee of 50% of the rental price for the affected piece. Normal wear is covered. See the Damage & Returns policy on any product page for full details."],
  ["Where we ship", "The United States today. Purchased pieces ship to the same regions."],
];

const faqs: [string, string][] = [
  ["Are the flowers real?", "Every Fleurmore piece is designed with premium faux florals — *almost* indistinguishable from fresh on camera, and made to be used again for hundreds of events."],
  ["Are rentals made to order too?", "Yes. Unless a piece is marked Available now, both rentals and purchases are preorders produced after you order, in the same 6-8 week window. Renting versus buying only changes whether the piece comes back to us."],  ["What does Available now mean?", "Available now pieces are already built and in the studio, so they ship within a few days instead of entering the 6-8 week production window. They are the option to shop if your date is close."],
  ["How long does a preorder take?", "Plan on 6-8 weeks of production from order confirmation, plus a few days in transit so the piece lands three days before your event."],
  ["How do I know my order-by date?", "Save your event date anywhere on the site and every product shows its own order-by deadline - production time plus a shipping buffer worked backwards from your date. If your date falls inside the window, we show you Available now pieces instead."],
  ["How am I charged?", "Made-to-order rentals and purchases are split into two payments: 50% at checkout (with tax and shipping) and the remaining 50% when your order ships. In-stock gift bouquets are charged in full at checkout. We never hold a separate damage deposit."],
  ["What is the difference between renting and buying?", "Renting is the flexible, lower-cost option: you get the full set for the event and ship it back in the prepaid crate. Buying costs more but the piece is yours to keep, arrives in a keepsake box, and has no return step."],
  ["Can I return something I purchased?", "Yes. Purchased goods may be returned within 7 days of delivery, in original packaging and new, unused condition. Email support@fleurmore.com to start a return. Refunds go back to the original payment method, less the original shipping cost. Toss bouquets are not eligible for return."],
  ["Can I customize a set?", "Yes. Every collection is a starting point. Add, remove, resize — our stylists build the final set with you."],
];

const rentalPolicy: string[] = [
  "A 50% deposit is charged at checkout, with tax and shipping calculated there. The remaining 50% is charged when your order ships. We never hold a separate damage deposit.",
  "Rented pieces remain the property of Fleurmore for the whole rental period.",
  "Your rental begins three days before your event date and ends the next business day after your event. Return the crate with the prepaid label at any FedEx location on that next business day.",
  "A $25 per day late fee applies to orders not initiated on the return date. Any unreturned item is charged at 150% of its retail value.",
  "Please don't alter rentals — no cutting, gluing, painting, dyeing or re-wiring — and don't sublet, resell or forward them to a third party.",
  "Rental orders can be canceled for a full refund more than 100 days before the event date. Cancellations within 100 days of the event date forfeit any amount paid.",
];

const purchasePolicy: string[] = [
  "Purchased pieces are made to order for your date and ship within 12–15 business days.",
  "Purchased goods may be returned within 7 days of delivery, in original packaging and new, unused condition. Email support@fleurmore.com to start a return.",
  "Refunds are issued to the original payment method, less the original shipping cost. The customer is responsible for the $15 return shipping cost.",
  "Toss bouquets are not eligible for return.",
  "Handmade variation in stems, tones and dimensions is normal and isn't considered a defect.",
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
        sub="Every Fleurmore piece is made to order for your date. Rent the set and ship it back in one prepaid crate, or buy it outright and keep it forever."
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
            <h2 className="serif text-4xl lg:text-5xl mt-3 mb-4">Six steps between you and the aisle.</h2>
            <p className="text-muted-foreground max-w-2xl leading-relaxed mb-10">
              Rentals are made to order for your date, then come home to us. Only the piece's ending differs from a purchase —{" "}
              <Link to="/how-it-works" search={{ tab: "preorder" }} className="border-b border-bordeaux text-bordeaux">see preorder timing</Link>.
            </p>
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

          <section className="bg-ivory">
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
          </section>
        </>
      )}

      {active === "buy" && (
        <>
          <section className="max-w-[1440px] mx-auto px-6 py-16">
            <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">The Purchase Process</span>
            <h2 className="serif text-4xl lg:text-5xl mt-3 mb-4">Made to order, yours to keep.</h2>
            <p className="text-muted-foreground max-w-2xl leading-relaxed mb-10">
              Buying uses the same 6-8 week preorder window as a rental — the difference is the ending: no crate to return, no deposit, and the piece stays with you.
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
              <h2 className="serif text-3xl lg:text-4xl mb-10">What a purchase includes</h2>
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

      {active === "preorder" && (
        <>
          <section className="max-w-[1440px] mx-auto px-6 py-16">
            <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">Preorder &amp; Timing</span>
            <h2 className="serif text-4xl lg:text-5xl mt-3 mb-4">Preorder applies to rentals and purchases alike.</h2>
            <p className="text-muted-foreground max-w-2xl leading-relaxed mb-12">
              Except for items marked <strong className="text-foreground">Available now</strong> (which ship in just a few days), every piece is custom-made to order within 6 to 8 weeks. Whether you choose to rent or buy, your florals are crafted with the exact same timeline.
            </p>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {preorderNotes.map((v) => (
                <div key={v.t} className="flex items-start gap-4">
                  <v.icon className="w-6 h-6 text-bordeaux shrink-0 mt-1" strokeWidth={1.25} />
                  <div>
                    <h3 className="serif text-xl">{v.t}</h3>
                    <p className="text-sm text-muted-foreground">{v.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-ivory">
            <div className="max-w-[1440px] mx-auto px-6 py-16">
              <h2 className="serif text-3xl lg:text-4xl mb-3">Inside the production window</h2>
              <p className="text-muted-foreground max-w-2xl leading-relaxed mb-10">
                What happens between checkout and your doorstep, for rentals and purchases both.
              </p>
              <div className="space-y-1">
                {preorderStages.map(([t, d], i) => (
                  <div key={t} className="grid md:grid-cols-[120px_1fr] gap-6 py-6 border-t border-border">
                    <span className="serif text-4xl text-bordeaux leading-none">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <h3 className="serif text-2xl mb-2">{t}</h3>
                      <p className="text-muted-foreground leading-relaxed">{d}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="max-w-3xl mx-auto px-6 py-16">
            <h2 className="serif text-3xl lg:text-4xl mb-8">Your order-by date</h2>
            <div className="space-y-6 text-muted-foreground leading-relaxed">
              <p>
                Your order-by date is production time plus a shipping buffer, worked backwards from your event date. Save your event date anywhere on the site and every product shows its own deadline — no math on your end.
              </p>
              <p>
                <strong className="text-foreground">If your date falls inside the window,</strong> we don't let you reserve something that can't arrive in time. Instead we surface the <strong className="text-foreground">Available now</strong> pieces that can still make your date.
              </p>
              <p>
                <strong className="text-foreground">Peak season books out.</strong> Spring and fall weekends fill first, so reserve as early as you can — you can adjust the set right up until 60 days out.
              </p>
            </div>
            <div className="mt-10 rounded-2xl border border-border bg-ivory/60 p-6">
              <h3 className="serif text-2xl mb-2">Changes &amp; cancellations</h3>
              <p className="text-muted-foreground leading-relaxed">{CANCELLATION_POLICY}</p>
            </div>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link to="/flowers" className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 text-sm uppercase tracking-widest hover:bg-bordeaux transition-colors">
                Shop all pieces <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/flowers" className="inline-flex items-center gap-2 border border-primary px-6 py-3 text-sm uppercase tracking-widest hover:bg-primary hover:text-primary-foreground transition-colors">
                Find Available now pieces
              </Link>
            </div>
          </section>
        </>
      )}

      {active === "shipping" && (
        <section className="max-w-3xl mx-auto px-6 py-16">
          <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">Shipping &amp; Returns</span>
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

      {active === "policies" && (
        <section className="max-w-3xl mx-auto px-6 py-16">
          <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">Policies</span>
          <h2 className="serif text-4xl lg:text-5xl mt-3 mb-4">Damage, rentals &amp; purchase returns.</h2>
          <p className="text-muted-foreground leading-relaxed mb-12 max-w-2xl">
            The plain-language version of the rules that apply to every Fleurmore order. The full legal wording lives in our{" "}
            <Link to="/terms" className="border-b border-bordeaux text-bordeaux">Terms of Service</Link>.
          </p>

          <div className="space-y-12">
            <div>
              <h3 className="serif text-2xl mb-4">Damage, returns &amp; late returns (rentals)</h3>
              <DamagePolicyList />
            </div>

            <div>
              <h3 className="serif text-2xl mb-4">Rental policy</h3>
              <ul className="space-y-2 text-[13px] leading-relaxed text-muted-foreground">
                {rentalPolicy.map((c) => (
                  <li key={c} className="flex gap-2.5">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-bordeaux/60" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="serif text-2xl mb-4">Purchase return policy</h3>
              <ul className="space-y-2 text-[13px] leading-relaxed text-muted-foreground">
                {purchasePolicy.map((c) => (
                  <li key={c} className="flex gap-2.5">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-bordeaux/60" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="serif text-2xl mb-4">Changes &amp; cancellations</h3>
              <PolicyList />
            </div>
          </div>

          <div className="mt-12 flex flex-wrap gap-3">
            <Link to="/how-it-works" search={{ tab: "shipping" }} className="inline-flex items-center gap-2 border border-primary px-6 py-3 text-sm uppercase tracking-widest hover:bg-primary hover:text-primary-foreground transition-colors">
              Shipping &amp; returns
            </Link>
            <Link to="/contact" className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 text-sm uppercase tracking-widest hover:bg-bordeaux transition-colors">
              Ask us about a policy <ArrowRight className="w-4 h-4" />
            </Link>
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
