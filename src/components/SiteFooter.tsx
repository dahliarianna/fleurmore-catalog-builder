import { Link } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";

// Inline brand SVGs — Lucide doesn't ship official Facebook/TikTok icons
function IconInstagram({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

function IconFacebook({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function IconTikTok({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.79 1.53V6.77a4.85 4.85 0 0 1-1.02-.08z" />
    </svg>
  );
}

export function SiteFooter() {
  const cols: [string, { label: string; to: string; search?: Record<string, string> }[]][] = [
    ["Shop", [
      { label: "Shop All Florals", to: "/flowers" },
      { label: "Bouquets (New)", to: "/collections/bouquet" },
      { label: "Centerpieces", to: "/flowers/category/low-centerpieces" },
      { label: "Ceremony", to: "/flowers/category/aisle-arrangements" },
      { label: "Head Table & Stage", to: "/flowers/category/sweetheart-table" },
      { label: "Bar & Accent", to: "/flowers/category/bar-arrangements" },
      { label: "Entryway", to: "/flowers/category/welcome-table" },
      // { label: "Gift Cards", to: "/contact" },
    ]],
    ["Learn", [
      { label: "How It Works", to: "/how-it-works" },
      { label: "Rental Process", to: "/how-it-works", search: { tab: "rent" } },
      { label: "Purchase Process", to: "/how-it-works", search: { tab: "buy" } },
      { label: "Preorder & Timing", to: "/how-it-works", search: { tab: "preorder" } },
      { label: "Shipping & Returns", to: "/how-it-works", search: { tab: "shipping" } },
      { label: "Policies", to: "/how-it-works", search: { tab: "policies" } },
      { label: "FAQ", to: "/how-it-works", search: { tab: "faq" } },
      // { label: "Sustainability", to: "/about" },
      // { label: "Design Trade", to: "/contact" },
    ]],
    ["Fleurmore", [
      { label: "About", to: "/about" },
      { label: "Journal", to: "/journal" },
      // { label: "Press", to: "/journal" },
      // { label: "Careers", to: "/about" },
      // { label: "Refer a Couple", to: "/contact" },
      { label: "Contact", to: "/contact" },
    ]],
  ];
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="max-w-[1440px] mx-auto px-6 py-16 grid lg:grid-cols-5 gap-10">
        <div className="lg:col-span-2">
          <div className="serif text-3xl mb-4">Fleurmore</div>
          <p className="text-sm text-primary-foreground/70 max-w-sm">Designer event florals. Shipping nationwide from studio in Houston, Texas.</p>
          <div className="flex items-center gap-4 mt-6">
            <a href="https://www.instagram.com/fleurmoreco" target="_blank" rel="noopener noreferrer" aria-label="Fleurmore on Instagram" className="hover:opacity-70 transition-opacity">
              <IconInstagram className="w-5 h-5" />
            </a>
            <a href="https://www.facebook.com/fleurmoreco" target="_blank" rel="noopener noreferrer" aria-label="Fleurmore on Facebook" className="hover:opacity-70 transition-opacity">
              <IconFacebook className="w-5 h-5" />
            </a>
            <a href="https://www.tiktok.com/@fleurmoreco" target="_blank" rel="noopener noreferrer" aria-label="Fleurmore on TikTok" className="hover:opacity-70 transition-opacity">
              <IconTikTok className="w-5 h-5" />
            </a>
            <a href="#" className="flex items-center gap-1.5 text-sm hover:opacity-70"><MessageCircle className="w-5 h-5 mr-1" /> Chat with a designer</a>
          </div>
          <div className="mt-5 text-sm">
            <Link
              to="/order-status"
              className="inline-flex items-center gap-2 text-primary-foreground/80 underline underline-offset-4 hover:text-primary-foreground"
            >
              Track your order status
            </Link>
            <span className="mx-3 text-primary-foreground/40">·</span>
            <Link
              to="/collections/saved"
              className="inline-flex items-center gap-2 text-primary-foreground/80 underline underline-offset-4 hover:text-primary-foreground"
            >
              Saved collections
            </Link>
            <span className="mx-3 text-primary-foreground/40">·</span>
            <Link
              to="/account"
              className="inline-flex items-center gap-2 text-primary-foreground/80 underline underline-offset-4 hover:text-primary-foreground"
            >
              Sign in
            </Link>
          </div>
        </div>
        {cols.map(([title, links]) => (
          <div key={title}>
            <h4 className="text-xs tracking-widest uppercase text-blush mb-4">{title}</h4>
            <ul className="space-y-2.5 text-sm text-primary-foreground/80">
              {links.map((l) => (<li key={l.label}><Link to={l.to} search={l.search as never} className="hover:text-primary-foreground">{l.label}</Link></li>))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-primary-foreground/15">
        <div className="max-w-[1440px] mx-auto px-6 py-5 flex flex-col md:flex-row justify-between gap-2 text-xs text-primary-foreground/60">
          <span>© {new Date().getFullYear()} Fleurmore Floral Co. All rights reserved.</span>
          <div className="flex gap-6">
            <Link to="/privacy" className="hover:text-primary-foreground">Privacy</Link>
            <Link to="/terms" className="hover:text-primary-foreground">Terms</Link>

            <a href="#" className="hover:text-primary-foreground">Accessibility</a>
            <a href="#" className="hover:text-primary-foreground">Do Not Sell My Info</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
