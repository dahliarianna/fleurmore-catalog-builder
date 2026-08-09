import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, Phone, MapPin, MessageCircle } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PageHeader } from "@/components/shop-data";
import { submitContactMessage } from "@/lib/contact.functions";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Fleurmore | Talk to a Wedding Florist" },
      { name: "description", content: "Chat with a Fleurmore designer, request a custom palette, or book a virtual consultation." },
      { property: "og:title", content: "Contact Fleurmore" },
      { property: "og:description", content: "Talk to a wedding florist. Nashville & Los Angeles studios, shipping nationwide." },
      { property: "og:url", content: "https://fleurmore.com/contact" },
    ],
    links: [{ rel: "canonical", href: "https://fleurmore.com/contact" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "LocalBusiness",
              name: "Fleurmore Nashville Studio",
              url: "https://fleurmore.com/contact",
              email: "support@fleurmore.com",
              telephone: "1-240-970-9718",
              address: {
                "@type": "PostalAddress",
                addressLocality: "Nashville",
                addressRegion: "TN",
                addressCountry: "US",
              },
              openingHours: "Mo-Fr 10:00-18:00",
            },
            {
              "@type": "LocalBusiness",
              name: "Fleurmore Los Angeles Studio",
              url: "https://fleurmore.com/contact",
              email: "support@fleurmore.com",
              telephone: "1-240-970-9718",
              address: {
                "@type": "PostalAddress",
                addressLocality: "Los Angeles",
                addressRegion: "CA",
                addressCountry: "US",
              },
              openingHours: "Mo-Fr 10:00-18:00",
            },
          ],
        }),
      },
    ],
  }),
  component: Contact,
});

function Contact() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
      <PageHeader
        eyebrow="Contact"
        title="Talk to a designer."
        sub="Reserve your date, request a custom palette, or ask us anything about the rental process."
      />

      <section className="max-w-[1440px] mx-auto px-6 py-16 grid lg:grid-cols-[1fr_1.2fr] gap-14">
        <div>
          <h2 className="serif text-3xl mb-6">Reach us directly</h2>
          <div className="space-y-6 text-sm">
            {[
              // { icon: MessageCircle, t: "Live chat", d: "The fastest option. Available 9a–9p ET, seven days a week.", link: "Start chat" },
              { icon: Mail, t: "Email", d: "support@fleurmore.com", link: "Compose" },
              { icon: Phone, t: "Phone", d: "1-240-970-9718", link: "Call now" },
              { icon: MapPin, t: "Studio", d: "Houston, Texas" },
            ].map((c) => (
              <div key={c.t} className="flex gap-4 pb-6 border-b border-border">
                <c.icon className="w-5 h-5 text-bordeaux shrink-0 mt-1" strokeWidth={1.25} />
                <div>
                  <h3 className="serif text-lg">{c.t}</h3>
                  <p className="text-muted-foreground mt-1">{c.d}</p>
                  {c.link && <a href="#" className="text-xs uppercase tracking-widest border-b border-primary pb-0.5 mt-2 inline-block">{c.link} →</a>}
                </div>
              </div>
            ))}
          </div>

          {/* <div className="mt-10 bg-ivory border border-border p-6">
            <h3 className="serif text-xl mb-2">Press & partnerships</h3>
            <p className="text-sm text-muted-foreground">Press inquiries — press@fleurmore.com<br />Design trade — trade@fleurmore.com<br />Careers — join@fleurmore.com</p>
          </div> */}
        </div>

        <ContactForm />
      </section>
      </main>
      <SiteFooter />
    </div>
  );
}

const TOPICS = [
  "Reserve a date",
  "Custom palette",
  "Trade / planner inquiry",
  "Existing order",
  "Something else",
];

function ContactForm() {
  const send = useServerFn(submitContactMessage);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    eventDate: "",
    topic: TOPICS[0],
    message: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const set = (key: keyof typeof form) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (error) setError(null);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim()) return setError("Please add your first name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      return setError("Please enter a valid email address.");
    if (!form.message.trim()) return setError("Please tell us a little about your wedding.");

    setSending(true);
    setError(null);
    try {
      const res = await send({ data: form });
      if (res?.ok) setSent(true);
      else setError("Something went wrong. Please email support@fleurmore.com.");
    } catch {
      setError("Something went wrong. Please email support@fleurmore.com.");
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="bg-card border border-border p-8 lg:p-10">
        <h2 className="serif text-3xl mb-3">Your note is on its way</h2>
        <p className="text-sm text-muted-foreground">
          Thank you, {form.firstName.trim()}. A Fleurmore stylist will reply to{" "}
          {form.email.trim()} within one business day. We've sent you a confirmation email as well.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border p-8 lg:p-10">
      <h2 className="serif text-3xl mb-2">Send us a note</h2>
      <p className="text-sm text-muted-foreground mb-8">A Fleurmore stylist responds within one business day.</p>
      <form className="space-y-5" onSubmit={onSubmit} noValidate>
        <div className="grid md:grid-cols-2 gap-5">
          <Field label="First name" placeholder="Alex" maxLength={80} value={form.firstName} onChange={(e) => set("firstName")(e.target.value)} />
          <Field label="Last name" placeholder="Ramirez" maxLength={80} value={form.lastName} onChange={(e) => set("lastName")(e.target.value)} />
        </div>
        <Field label="Email" type="email" placeholder="you@example.com" maxLength={255} value={form.email} onChange={(e) => set("email")(e.target.value)} />
        <Field label="Wedding date (approx.)" type="date" value={form.eventDate} onChange={(e) => set("eventDate")(e.target.value)} />
        <div>
          <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">What can we help with?</label>
          <select
            value={form.topic}
            onChange={(e) => set("topic")(e.target.value)}
            className="w-full bg-transparent border border-border px-3 py-3 text-sm focus:border-bordeaux outline-none"
          >
            {TOPICS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">Message</label>
          <textarea
            rows={5}
            maxLength={2000}
            value={form.message}
            onChange={(e) => set("message")(e.target.value)}
            className="w-full bg-transparent border border-border px-3 py-3 text-sm focus:border-bordeaux outline-none resize-none"
            placeholder="Tell us about your wedding — venue, vibe, palette you love…"
          />
        </div>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <button
          type="submit"
          disabled={sending}
          className="w-full bg-primary text-primary-foreground py-4 text-sm uppercase tracking-widest hover:bg-bordeaux transition-colors disabled:opacity-60"
        >
          {sending ? "Sending…" : "Send message"}
        </button>
      </form>
    </div>
  );
}

function Field({ label, ...rest }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">{label}</label>
      <input {...rest} className="w-full bg-transparent border border-border px-3 py-3 text-sm focus:border-bordeaux outline-none" />
    </div>
  );
}

