import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PageHeader } from "@/components/shop-data";
import { PolicyList } from "@/components/policy";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service | Fleurmore" },
      {
        name: "description",
        content:
          "The terms for renting and buying Fleurmore event florals: pre-orders, lead times, the refundable rental deposit, returns, damage, and cancellations.",
      },
      { property: "og:title", content: "Terms of Service | Fleurmore" },
      {
        property: "og:description",
        content: "Rental and purchase terms, deposits, returns, damage, and cancellation rules for Fleurmore orders.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://fleurmore.com/terms" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://fleurmore.com/terms" }],
  }),
  component: Terms,
});

const EFFECTIVE = "August 7, 2026";

const sections: { title: string; body: React.ReactNode }[] = [
  {
    title: "Agreement to these terms",
    body: (
      <p>
        These Terms of Service are an agreement between you and Fleurmore Floral Co. ("Fleurmore", "we", "us"), a
        Houston, Texas florist that rents and sells event florals nationwide. By browsing fleurmore.com, creating an
        account, or placing an order, you accept these terms. If you don't agree, please don't use the site.
      </p>
    ),
  },
  {
    title: "Accounts",
    body: (
      <p>
        You must be at least 18 to place an order, and you're responsible for keeping your sign-in credentials — email,
        password, or connected Google account — secure and for everything done under your account. Please provide
        accurate contact, shipping, and event-date information: production and delivery are scheduled from it. We may
        suspend accounts used for fraud, abuse, or resale.
      </p>
    ),
  },
  {
    title: "Products, pricing, and availability",
    body: (
      <ul className="space-y-2">
        <li>
          Each design is offered at two price points — a rental price and a purchase price — shown together as a range on
          listing pages.
        </li>
        <li>
          Florals are handmade, so stems, tones, and dimensions vary slightly from the photographs. Screen color is not
          an exact match to the real product.
        </li>
        <li>
          Prices are in U.S. dollars and exclude tax and shipping, which are calculated at checkout. We may correct
          obvious pricing errors and cancel affected orders with a full refund.
        </li>
        <li>
          Inventory is finite and reserved against your event date. Some designs are pre-order and are made after you
          reserve.
        </li>
      </ul>
    ),
  },
  {
    title: "Orders, lead times, and event dates",
    body: (
      <p>
        Every order is tied to the event date you select. Each product page shows an "order by" deadline and a guaranteed
        arrival window ahead of that date; we can only accept dates that fall inside the available production and
        shipping window. Your order is confirmed when we send the confirmation email, not when checkout completes.
        Fleurmore may decline or cancel an order we cannot produce or deliver in time, with a full refund.
      </p>
    ),
  },
  {
    title: "Rentals: deposit, use, and return",
    body: (
      <ul className="space-y-2">
        <li>
          <strong>The full rental fee is charged at checkout.</strong> Rented florals remain the property of Fleurmore
          for the whole rental period.
        </li>
        <li>
          <strong>A separate refundable damage deposit of 25% of the rental fee</strong> is authorized on your card at
          the time of booking. It is not a rental charge.
        </li>
        <li>
          <strong>Release.</strong> The deposit is released in full within 5 days of us receiving your return in
          acceptable condition. How quickly it appears on your statement depends on your bank.
        </li>
        <li>
          <strong>Return window.</strong> Ship the rental back using the prepaid label and packaging provided,
          postmarked by the return date in your confirmation email. Late returns may forfeit part or all of the deposit
          and, past 14 days, be charged as a purchase at the full purchase price.
        </li>
        <li>
          <strong>Damage and loss.</strong> Normal handling wear is expected and never charged. We may deduct from the
          deposit for missing pieces, broken stems or hard goods, water, smoke, mud, or pet damage, and permanent stains.
          Deductions are itemized and emailed to you.
        </li>
        <li>
          <strong>Please don't alter rentals.</strong> No cutting, gluing, painting, dyeing, or re-wiring. Rentals may
          not be sublet, resold, or shipped onward to a third party.
        </li>
      </ul>
    ),
  },
  {
    title: "Purchases",
    body: (
      <p>
        Purchased designs are yours to keep. Because they're made to your event date, purchases are final sale once
        production begins. If an item arrives damaged in transit or is not what you ordered, email us photos within 3
        days of delivery and we'll repair, replace, or refund it.
      </p>
    ),
  },
  {
    title: "Payments",
    body: (
      <p>
        Checkout and payment are handled by our commerce and payment providers on their hosted pages; Fleurmore never
        stores your full card details. You authorize us to charge the order total, applicable tax and shipping, the
        refundable rental deposit, and any documented late-return or damage amounts to the card you provide. Failed
        authorizations may cancel a reservation.
      </p>
    ),
  },
  {
    title: "Shipping and delivery",
    body: (
      <p>
        We ship nationwide within the United States and time arrival ahead of your event date, typically 2–5 days
        before. Title and risk of loss for purchases pass on delivery; rentals remain ours throughout. We're not
        responsible for delays caused by carriers, weather, or an incorrect address supplied at checkout, but we will
        always work with you on a fix.
      </p>
    ),
  },
  {
    title: "Changes and cancellations",
    body: (
      <>
        <p>Our current change and cancellation policy applies to every order:</p>
        <PolicyList className="mt-3" />
      </>
    ),
  },
  {
    title: "Acceptable use and content",
    body: (
      <p>
        The site, our photography, product designs, copy, and the Fleurmore name and marks are our property; please
        don't copy, scrape, or reuse them commercially without permission. Don't attempt to breach, overload, or
        reverse-engineer the site. If you post reviews or tag us in photos, you grant Fleurmore a non-exclusive,
        royalty-free license to reshare that content in our marketing with credit.
      </p>
    ),
  },
  {
    title: "Disclaimers and limitation of liability",
    body: (
      <p>
        The site and products are provided "as is" without warranties beyond those we state here and those that cannot be
        waived by law. To the maximum extent permitted, Fleurmore's total liability for any claim is limited to the
        amount you paid for the order in question, and we are not liable for indirect or consequential losses, including
        other event-related costs. Nothing here limits liability we cannot legally limit.
      </p>
    ),
  },
  {
    title: "Governing law and disputes",
    body: (
      <p>
        These terms are governed by the laws of the State of Texas, without regard to conflict-of-laws rules. Disputes
        will be brought in the state or federal courts located in Harris County, Texas. Please email us first — nearly
        everything is resolved directly.
      </p>
    ),
  },
  {
    title: "Changes to these terms",
    body: (
      <p>
        We may update these terms; the effective date above will change and material updates will be emailed to account
        holders. The terms in force when you placed an order govern that order.
      </p>
    ),
  },
  {
    title: "Contact us",
    body: (
      <p>
        Fleurmore Floral Co., Houston, Texas ·{" "}
        <a className="text-bordeaux underline underline-offset-4" href="mailto:support@fleurmore.com">
          support@fleurmore.com
        </a>
        . See also our{" "}
        <Link to="/privacy" className="text-bordeaux underline underline-offset-4">
          Privacy Policy
        </Link>
        .
      </p>
    ),
  },
];

function Terms() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <PageHeader
          eyebrow="Legal"
          title="Terms of Service"
          sub={`Renting, buying, deposits, and returns — in plain language. Effective ${EFFECTIVE}.`}
        />

        <div className="max-w-[820px] mx-auto px-6 py-16">
          <nav aria-label="On this page" className="mb-12 border-y border-border/60 py-5">
            <p className="text-[10px] tracking-[0.24em] uppercase text-muted-foreground mb-3">On this page</p>
            <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-1.5 text-sm">
              {sections.map((s, i) => (
                <li key={s.title}>
                  <a href={`#t-${i}`} className="text-muted-foreground hover:text-bordeaux transition-colors">
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-12">
            {sections.map((s, i) => (
              <section key={s.title} id={`t-${i}`} className="scroll-mt-28">
                <h2 className="serif text-2xl lg:text-[28px] mb-4">{s.title}</h2>
                <div className="space-y-3 text-[15px] leading-relaxed text-muted-foreground [&_strong]:text-foreground [&_strong]:font-medium [&_ul]:list-disc [&_ul]:pl-5">
                  {s.body}
                </div>
              </section>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
