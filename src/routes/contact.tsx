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

        <div className="bg-card border border-border p-8 lg:p-10">
          <h2 className="serif text-3xl mb-2">Send us a note</h2>
          <p className="text-sm text-muted-foreground mb-8">A Fleurmore stylist responds within one business day.</p>
          <form className="space-y-5">
            <div className="grid md:grid-cols-2 gap-5">
              <Field label="First name" placeholder="Alex" />
              <Field label="Last name" placeholder="Ramirez" />
            </div>
            <Field label="Email" type="email" placeholder="you@example.com" />
            <Field label="Wedding date (approx.)" type="date" />
            <div>
              <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">What can we help with?</label>
              <select className="w-full bg-transparent border border-border px-3 py-3 text-sm focus:border-bordeaux outline-none">
                <option>Reserve a date</option>
                <option>Custom palette</option>
                <option>Trade / planner inquiry</option>
                <option>Existing order</option>
                <option>Something else</option>
              </select>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">Message</label>
              <textarea rows={5} className="w-full bg-transparent border border-border px-3 py-3 text-sm focus:border-bordeaux outline-none resize-none" placeholder="Tell us about your wedding — venue, vibe, palette you love…" />
            </div>
            <button type="button" className="w-full bg-primary text-primary-foreground py-4 text-sm uppercase tracking-widest hover:bg-bordeaux transition-colors">Send message</button>
          </form>
        </div>
      </section>
      </main>
      <SiteFooter />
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
