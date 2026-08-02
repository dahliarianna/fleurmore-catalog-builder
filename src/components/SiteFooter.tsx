import { Link } from "@tanstack/react-router";
import { Instagram, MessageCircle } from "lucide-react";

export function SiteFooter() {
  const cols: [string, { label: string; to: string }[]][] = [
    ["Shop", [
      { label: "Bridal Bouquets", to: "/flowers" },
      { label: "Bridesmaid", to: "/flowers" },
      { label: "Centerpieces", to: "/flowers" },
      { label: "Ceremony", to: "/flowers" },
      { label: "Boutonnieres", to: "/flowers" },
      // { label: "Cake Florals", to: "/flowers" },
      { label: "Reception Decor", to: "/flowers" },
      { label: "Gift Cards", to: "/contact" },
    ]],
    ["Learn", [
      { label: "How It Works", to: "/how-it-works" },
      { label: "FAQ", to: "/how-it-works" },
      { label: "Shipping & Returns", to: "/how-it-works" },
      { label: "Rental Timeline", to: "/how-it-works" },
      { label: "Sustainability", to: "/about" },
      { label: "Design Trade", to: "/contact" },
    ]],
    ["Fleurmore", [
      { label: "About", to: "/about" },
      { label: "Journal", to: "/journal" },
      { label: "Press", to: "/journal" },
      { label: "Careers", to: "/about" },
      { label: "Refer a Couple", to: "/contact" },
      { label: "Contact", to: "/contact" },
    ]],
  ];
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="max-w-[1440px] mx-auto px-6 py-16 grid lg:grid-cols-5 gap-10">
        <div className="lg:col-span-2">
          <div className="serif text-3xl mb-4">Fleurmore</div>
          <p className="text-sm text-primary-foreground/70 max-w-sm">Designer wedding florals, rented and returned. Founded in 2018, shipping nationwide from studios in Nashville and Los Angeles.</p>
          <div className="flex items-center gap-4 mt-6">
            <a href="#" aria-label="Instagram"><Instagram className="w-5 h-5" /></a>
            <a href="#" aria-label="Pinterest" className="text-lg">P</a>
            <a href="#" aria-label="TikTok" className="text-lg">t</a>
            <a href="#" className="flex items-center gap-1.5 text-sm hover:opacity-70"><MessageCircle className="w-4 h-4" /> Chat with a designer</a>
          </div>
        </div>
        {cols.map(([title, links]) => (
          <div key={title}>
            <h4 className="text-xs tracking-widest uppercase text-blush mb-4">{title}</h4>
            <ul className="space-y-2.5 text-sm text-primary-foreground/80">
              {links.map((l) => (<li key={l.label}><Link to={l.to} className="hover:text-primary-foreground">{l.label}</Link></li>))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-primary-foreground/15">
        <div className="max-w-[1440px] mx-auto px-6 py-5 flex flex-col md:flex-row justify-between gap-2 text-xs text-primary-foreground/60">
          <span>© {new Date().getFullYear()} Fleurmore Floral Co. All rights reserved.</span>
          <div className="flex gap-6">
            <a href="#" className="hover:text-primary-foreground">Privacy</a>
            <a href="#" className="hover:text-primary-foreground">Terms</a>
            <a href="#" className="hover:text-primary-foreground">Accessibility</a>
            <a href="#" className="hover:text-primary-foreground">Do Not Sell My Info</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
