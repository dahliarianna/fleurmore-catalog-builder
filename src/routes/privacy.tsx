import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PageHeader } from "@/components/shop-data";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy | Fleurmore" },
      {
        name: "description",
        content:
          "How Fleurmore collects, uses, and protects your information when you browse, create an account, rent, or buy event florals.",
      },
      { property: "og:title", content: "Privacy Policy | Fleurmore" },
      {
        property: "og:description",
        content: "What data Fleurmore collects, why, who we share it with, and how to request deletion.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://fleurmore.com/privacy" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://fleurmore.com/privacy" }],
  }),
  component: Privacy,
});

const EFFECTIVE = "August 7, 2026";

const sections: { title: string; body: React.ReactNode }[] = [
  {
    title: "Who we are",
    body: (
      <p>
        Fleurmore Floral Co. ("Fleurmore", "we", "us") designs, rents, and sells event florals from our studio in
        Houston, Texas, and ships nationwide. This policy explains what we collect when you use fleurmore.com and how we
        handle it. Questions? Email{" "}
        <a className="text-bordeaux underline underline-offset-4" href="mailto:support@fleurmore.com">
          support@fleurmore.com
        </a>
        .
      </p>
    ),
  },
  {
    title: "Information you give us",
    body: (
      <ul className="space-y-2">
        <li>
          <strong>Account details.</strong> Your name, email address, and password — or the basic profile Google returns
          if you sign in with Google. We never receive your Google password.
        </li>
        <li>
          <strong>Order details.</strong> Shipping and billing address, phone number, event date, and the items you rent
          or buy.
        </li>
        <li>
          <strong>Payment details.</strong> Card data is entered on our checkout provider's hosted, PCI-compliant pages.
          Fleurmore never sees or stores your full card number — including the refundable rental deposit, which is held
          and released by the payment processor, not by us.
        </li>
        <li>
          <strong>Things you save.</strong> Favorites, saved collections, and event dates, so they follow you between
          devices when you're signed in.
        </li>
        <li>
          <strong>Messages.</strong> Anything you send us through the contact form, email, or chat, plus marketing
          sign-ups such as the welcome-offer popup.
        </li>
      </ul>
    ),
  },
  {
    title: "Information collected automatically",
    body: (
      <p>
        Like most sites, we log device and browser type, approximate location derived from IP address, referring pages,
        and how you move through the site. We use first-party storage (cookies and local storage) to keep you signed in,
        remember your cart, favorites, and event date, and measure which pages and collections perform well. You can
        clear or block this storage in your browser; sign-in and cart features will stop working if you do.
      </p>
    ),
  },
  {
    title: "How we use your information",
    body: (
      <ul className="space-y-2">
        <li>
          Fulfilling rentals and purchases, including production scheduling around your event date and return shipping.
        </li>
        <li>Authorizing, charging, and releasing the refundable rental damage deposit.</li>
        <li>
          Sending transactional email: order confirmation, in production, shipped, return reminders, and deposit release.
        </li>
        <li>Providing your account: order history, saved collections, and favorites.</li>
        <li>Answering support requests and resolving damage or loss claims.</li>
        <li>Marketing email, only if you opted in — every message has an unsubscribe link.</li>
        <li>Preventing fraud and abuse, and meeting our tax and legal obligations.</li>
      </ul>
    ),
  },
  {
    title: "Who we share it with",
    body: (
      <>
        <p>We do not sell your personal information. We share only what a provider needs to do its job, under contract:</p>
        <ul className="mt-3 space-y-2">
          <li>
            <strong>Commerce and payments</strong> — our storefront and checkout platform and its payment processors, to
            take orders, process cards, and handle deposits and refunds.
          </li>
          <li>
            <strong>Hosting, database, and authentication</strong> — the cloud infrastructure that runs this site and
            stores your account.
          </li>
          <li>
            <strong>Email delivery</strong> — the service that sends our transactional and marketing email from our
            fleurmore.com sending domain.
          </li>
          <li>
            <strong>Shipping carriers</strong> — to deliver your florals and collect the return.
          </li>
          <li>
            <strong>Analytics</strong> — aggregate site-usage measurement.
          </li>
          <li>
            <strong>Legal</strong> — when required by law, subpoena, or to protect our rights, and to a successor in a
            merger or acquisition.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "Google sign-in",
    body: (
      <p>
        If you sign in with Google, Google shares your name, email address, and profile picture with us so we can create
        or match your Fleurmore account. That's the only Google data we request, we use it solely for authentication and
        account identification, and we don't share it onward or use it for advertising. You can disconnect Fleurmore at
        any time in your Google account's third-party access settings.
      </p>
    ),
  },
  {
    title: "How long we keep it",
    body: (
      <p>
        Account, order, and deposit records are kept while your account is active and afterwards for as long as we need
        them for warranty, tax, and accounting purposes — generally seven years for order and payment records. Marketing
        contacts are kept until you unsubscribe. Favorites and saved collections are deleted with your account.
      </p>
    ),
  },
  {
    title: "Your choices and rights",
    body: (
      <ul className="space-y-2">
        <li>Access, correct, or download the personal information we hold about you.</li>
        <li>Delete your account and associated data, subject to records we must legally retain.</li>
        <li>Unsubscribe from marketing at any time; transactional order email continues while an order is open.</li>
        <li>
          Opt out of any sale or sharing of personal information for targeted advertising — we don't do either, so there's
          nothing to opt out of.
        </li>
        <li>
          Depending on where you live (including California, Colorado, Connecticut, Texas, Virginia, and the EU/UK), you
          may have additional statutory rights and a right to appeal a decision we make about your request.
        </li>
      </ul>
    ),
  },
  {
    title: "Security",
    body: (
      <p>
        Traffic to fleurmore.com is encrypted in transit, passwords are stored hashed, and access to customer data is
        limited to staff who need it. No system is perfectly secure — if we ever learn of a breach affecting your
        information, we'll notify you and the appropriate regulators as required by law.
      </p>
    ),
  },
  {
    title: "Children",
    body: (
      <p>
        Fleurmore is intended for adults. We don't knowingly collect information from anyone under 16. If you believe a
        child has given us information, email us and we'll delete it.
      </p>
    ),
  },
  {
    title: "Changes to this policy",
    body: (
      <p>
        We'll update the effective date above when this policy changes and, for material changes, notify account holders
        by email. Continuing to use the site after an update means you accept the revised policy.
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
        . Automated messages arrive from notify@fleurmore.com; replies route to our support team. See also our{" "}
        <Link to="/terms" className="text-bordeaux underline underline-offset-4">
          Terms of Service
        </Link>
        .
      </p>
    ),
  },
];

function Privacy() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <PageHeader
          eyebrow="Legal"
          title="Privacy Policy"
          sub={`How we collect, use, and protect your information. Effective ${EFFECTIVE}.`}
        />

        <div className="max-w-[820px] mx-auto px-6 py-16">
          <nav aria-label="On this page" className="mb-12 border-y border-border/60 py-5">
            <p className="text-[10px] tracking-[0.24em] uppercase text-muted-foreground mb-3">On this page</p>
            <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-1.5 text-sm">
              {sections.map((s, i) => (
                <li key={s.title}>
                  <a href={`#p-${i}`} className="text-muted-foreground hover:text-bordeaux transition-colors">
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-12">
            {sections.map((s, i) => (
              <section key={s.title} id={`p-${i}`} className="scroll-mt-28">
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
