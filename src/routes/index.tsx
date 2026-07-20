import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Search, ShoppingBag, User, Heart, ChevronDown, Truck, Recycle, Sparkles,
  CalendarDays, MessageCircle, Star, ArrowRight, Menu, X, MapPin, Instagram,
} from "lucide-react";

import hero from "@/assets/hero-bride.jpg";
import prodBridal from "@/assets/prod-bridal.jpg";
import prodBridesmaid from "@/assets/prod-bridesmaid.jpg";
import prodCenter from "@/assets/prod-centerpiece.jpg";
import prodCeremony from "@/assets/prod-ceremony.jpg";
import prodBout from "@/assets/prod-boutonniere.jpg";
import prodCake from "@/assets/prod-cake.jpg";
import prodSwag from "@/assets/prod-swag.jpg";
import prodAisle from "@/assets/prod-aisle.jpg";
import colNoir from "@/assets/collection-noir.jpg";
import colAiry from "@/assets/collection-airy.jpg";
import colTerra from "@/assets/collection-terra.jpg";

export const Route = createFileRoute("/")({ component: Home });

const primaryNav = [
  {
    label: "Flowers",
    children: [
      ["Shop All Florals", "Every stem in one place"],
      ["Bridal Bouquets", "Cascading, hand-tied, petite"],
      ["Bridesmaid Bouquets", "Coordinated for the party"],
      ["Boutonnieres & Corsages", "Lapel pieces & wristlets"],
      ["Ceremony Florals", "Arches, aisle markers, altar pieces"],
      ["Centerpieces", "Vaseless, tall, low, bud vases"],
      ["Reception Decor", "Sweetheart swags, bars, welcome"],
      ["Cake Florals", "Toppers & tiers"],
      ["Petals & Extras", "Toss petals, greenery, ribbons"],
    ],
  },
  {
    label: "Collections",
    children: [
      ["Spring '26 Lookbook", "Airy, ivory, garden picked"],
      ["Fall / Winter Lookbook", "Moody bordeaux & burnt orange"],
      ["Everlast Editorial", "Signature designer palettes"],
      ["Build Your Own Palette", "Mix and match by color"],
    ],
  },
  {
    label: "Shop by Color",
    children: [
      ["Blush & Ivory", "The classic Fleurmore palette"],
      ["Bordeaux & Wine", "Deep, moody, romantic"],
      ["Terracotta & Sage", "Warm, earthy, boho"],
      ["White & Green", "Timeless minimalist"],
      ["Sunset Pastels", "Peach, coral, buttercream"],
    ],
  },
  {
    label: "How It Works",
    children: [
      ["The Process", "Six steps, zero stress"],
      ["Shipping & Returns", "Door to door, both ways"],
      ["Rental Timeline", "When to reserve, when to send back"],
      ["FAQ", "Everything couples ask us"],
    ],
  },
  {
    label: "The Journal",
    children: [
      ["Planning Guides", "Timelines, checklists, budgets"],
      ["Real Weddings", "Fleurmore in the wild"],
      ["Styling Tips", "From our design studio"],
      ["Press", "Where we've been featured"],
    ],
  },
  { label: "About" },
  { label: "Contact" },
];

const categoryStrip = [
  "Bridal", "Bridesmaid", "Centerpieces", "Ceremony", "Boutonnieres",
  "Cake", "Swags", "Aisle", "Petals", "Bud Vases", "Arches", "Welcome",
];

const products = [
  { name: "Wren Cascade Bridal Bouquet", price: "$78 – $260", tag: "New Season", img: hero, cat: "Bridal" },
  { name: "Ivory Anthurium Petite Bouquet", price: "$26", tag: "Bridesmaid Favorite", img: prodBridesmaid, cat: "Bridesmaid" },
  { name: "Stella Bordeaux Bridal Bouquet", price: "$82 – $260", tag: "Available 9/1", img: prodBridal, cat: "Bridal" },
  { name: "Gemma Blended Floral Swag", price: "$72", tag: "Bestseller", img: prodSwag, cat: "Reception" },
  { name: "Rowan Vaseless Centerpiece", price: "$58", tag: "Reception", img: prodCenter, cat: "Centerpieces" },
  { name: "Linden Arch Florals", price: "$340", tag: "Ceremony", img: prodCeremony, cat: "Ceremony" },
  { name: "Ashby Ivory Boutonniere", price: "$14", tag: "Lapel", img: prodBout, cat: "Boutonnieres" },
  { name: "June Cascading Cake Florals", price: "$44", tag: "Cake", img: prodCake, cat: "Cake" },
  { name: "Aisle Chair Posy", price: "$18", tag: "Ceremony", img: prodAisle, cat: "Aisle" },
];

const collections = [
  { name: "Noir", tagline: "Bordeaux, ink and ember", img: colNoir },
  { name: "Halcyon", tagline: "Airy pastels, cathedral light", img: colAiry },
  { name: "Sunbaked", tagline: "Terracotta, clay and sage", img: colTerra },
];

const filterTabs = ["All", "Bridal", "Bridesmaid", "Centerpieces", "Ceremony", "Boutonnieres", "Cake", "Reception", "Aisle"];

function Home() {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [filter, setFilter] = useState("All");
  const [mobile, setMobile] = useState(false);

  const shown = filter === "All" ? products : products.filter((p) => p.cat === filter);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Announcement bar */}
      <div className="bg-primary text-primary-foreground text-[11px] tracking-[0.18em] uppercase">
        <div className="max-w-[1440px] mx-auto px-6 py-2.5 flex items-center justify-between gap-4">
          <span className="hidden md:inline opacity-75">Free carbon-neutral shipping on rentals over $250</span>
          <span className="mx-auto md:mx-0">Planning a Fall wedding? Reserve your florals — Spring dates closing soon</span>
          <span className="hidden md:inline opacity-75">Trusted by 41,000+ couples</span>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-[1440px] mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-6 flex-1">
              <button className="lg:hidden" onClick={() => setMobile(!mobile)} aria-label="Menu">
                {mobile ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <div className="hidden lg:flex items-center gap-1 text-sm text-muted-foreground">
                <Search className="w-4 h-4 mr-1" />
                <input className="bg-transparent outline-none placeholder:text-muted-foreground/60 w-48" placeholder="Search bouquets, palettes…" />
              </div>
            </div>
            <a href="/" className="serif text-3xl tracking-[0.02em]">Fleurmore</a>
            <div className="flex items-center gap-5 flex-1 justify-end text-sm">
              <a href="#" className="hidden md:flex items-center gap-1.5 hover:opacity-70"><MapPin className="w-4 h-4" /> Ship to US</a>
              <a href="#" className="hidden md:flex items-center gap-1.5 hover:opacity-70"><User className="w-4 h-4" /> Sign in</a>
              <a href="#" className="hover:opacity-70"><Heart className="w-4 h-4" /></a>
              <a href="#" className="flex items-center gap-1.5 hover:opacity-70"><ShoppingBag className="w-4 h-4" /><span className="text-xs">(0)</span></a>
            </div>
          </div>
          {/* Primary nav */}
          <nav className="hidden lg:flex items-center justify-center gap-8 h-11 border-t border-border/60 text-[13px] tracking-[0.14em] uppercase">
            {primaryNav.map((item) => (
              <div key={item.label} className="relative h-full flex items-center"
                onMouseEnter={() => item.children && setOpenMenu(item.label)}
                onMouseLeave={() => setOpenMenu(null)}>
                <button className="flex items-center gap-1 hover:text-bordeaux transition-colors">
                  {item.label}
                  {item.children && <ChevronDown className="w-3 h-3" />}
                </button>
                {item.children && openMenu === item.label && (
                  <div className="absolute top-full left-1/2 -translate-x-1/2 mt-0 w-[520px] bg-card border border-border shadow-xl">
                    <div className="grid grid-cols-2 gap-x-6 gap-y-1 p-6">
                      {item.children.map(([label, desc]) => (
                        <a key={label} href="#" className="group py-2 border-b border-border/40 last:border-0">
                          <div className="text-sm normal-case tracking-normal font-medium group-hover:text-bordeaux">{label}</div>
                          <div className="text-xs text-muted-foreground normal-case tracking-normal mt-0.5">{desc}</div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </nav>
        </div>
        {mobile && (
          <div className="lg:hidden border-t border-border bg-card">
            {primaryNav.map((i) => (
              <a key={i.label} href="#" className="block px-6 py-3 border-b border-border text-sm uppercase tracking-widest">{i.label}</a>
            ))}
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="relative">
        <div className="max-w-[1440px] mx-auto grid lg:grid-cols-2 gap-0">
          <div className="relative aspect-[4/5] lg:aspect-auto lg:min-h-[640px] bg-muted overflow-hidden">
            <img src={hero} alt="Bride with Fleurmore cascading bouquet" className="absolute inset-0 w-full h-full object-cover" width={1600} height={1800} />
          </div>
          <div className="flex flex-col justify-center px-8 lg:px-16 py-16 lg:py-24 bg-ivory">
            <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux mb-6">Spring / Summer 2026 Lookbook</span>
            <h1 className="serif text-5xl lg:text-7xl leading-[1.02] mb-6">
              Keep the<br />memory.<br /><em className="text-bordeaux">Return the flowers.</em>
            </h1>
            <p className="text-muted-foreground max-w-md mb-8 leading-relaxed">
              Fleurmore is the modern florist for couples who want designer wedding blooms without the last-minute panic — or the landfill afterward. Reserve today, delivered days before, returned in one prepaid box.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#shop" className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 text-sm tracking-wider uppercase hover:bg-bordeaux transition-colors">
                Shop the Lookbook <ArrowRight className="w-4 h-4" />
              </a>
              <a href="#how" className="inline-flex items-center gap-2 border border-primary px-6 py-3 text-sm tracking-wider uppercase hover:bg-primary hover:text-primary-foreground transition-colors">
                How It Works
              </a>
            </div>
            <div className="mt-10 flex items-center gap-6 text-xs text-muted-foreground">
              <div className="flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-bordeaux stroke-bordeaux" /><Star className="w-3.5 h-3.5 fill-bordeaux stroke-bordeaux" /><Star className="w-3.5 h-3.5 fill-bordeaux stroke-bordeaux" /><Star className="w-3.5 h-3.5 fill-bordeaux stroke-bordeaux" /><Star className="w-3.5 h-3.5 fill-bordeaux stroke-bordeaux" /></div>
              <span>4.9 from 8,200+ reviews</span>
              <span className="hidden md:inline">· As seen in Vogue, Brides, Martha Stewart</span>
            </div>
          </div>
        </div>
      </section>

      {/* Category chip strip */}
      <section className="border-y border-border bg-card">
        <div className="max-w-[1440px] mx-auto px-6 py-4 flex items-center gap-2 overflow-x-auto scrollbar-none">
          <span className="text-xs uppercase tracking-widest text-muted-foreground shrink-0 mr-4">Shop by piece</span>
          {categoryStrip.map((c) => (
            <button key={c} className="shrink-0 text-xs tracking-wider uppercase px-4 py-2 border border-border hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors">
              {c}
            </button>
          ))}
        </div>
      </section>

      {/* Value props */}
      <section className="max-w-[1440px] mx-auto px-6 py-14 grid md:grid-cols-4 gap-8 text-center">
        {[
          { icon: Sparkles, t: "Designer Grade", d: "Museum-quality florals styled by our in-house designers." },
          { icon: Truck, t: "Door to Door", d: "Arrives 2 days before. Returns in the same box, prepaid." },
          { icon: Recycle, t: "Circular by Design", d: "Every rental keeps 40+ stems out of landfills." },
          { icon: CalendarDays, t: "Reserve 18 Months Out", d: "Lock your palette early. Adjust anytime for free." },
        ].map((v) => (
          <div key={v.t} className="flex flex-col items-center gap-3">
            <v.icon className="w-6 h-6 text-bordeaux" strokeWidth={1.25} />
            <h3 className="serif text-xl">{v.t}</h3>
            <p className="text-sm text-muted-foreground max-w-xs">{v.d}</p>
          </div>
        ))}
      </section>

      {/* Shop filter section */}
      <section id="shop" className="bg-ivory">
        <div className="max-w-[1440px] mx-auto px-6 py-16">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
            <div>
              <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">The Shop</span>
              <h2 className="serif text-4xl lg:text-5xl mt-3">Our most reserved pieces</h2>
            </div>
            <a href="#" className="text-sm uppercase tracking-widest border-b border-primary pb-1 self-start lg:self-auto">View all 240 pieces →</a>
          </div>

          <div className="flex flex-wrap gap-1 border-b border-border mb-8">
            {filterTabs.map((t) => (
              <button key={t} onClick={() => setFilter(t)}
                className={`px-5 py-3 text-sm tracking-wider uppercase transition-colors border-b-2 -mb-px ${
                  filter === t ? "border-bordeaux text-bordeaux" : "border-transparent text-muted-foreground hover:text-foreground"
                }`}>
                {t}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
            {shown.map((p) => (
              <a key={p.name} href="#" className="group">
                <div className="relative aspect-[4/5] bg-muted overflow-hidden mb-4">
                  <img src={p.img} alt={p.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <span className="absolute top-3 left-3 bg-background/90 backdrop-blur px-2.5 py-1 text-[10px] tracking-widest uppercase">{p.tag}</span>
                  <button className="absolute top-3 right-3 w-9 h-9 bg-background/90 flex items-center justify-center hover:bg-bordeaux hover:text-primary-foreground transition-colors" aria-label="Add to wishlist">
                    <Heart className="w-4 h-4" />
                  </button>
                  <div className="absolute inset-x-3 bottom-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="w-full bg-primary text-primary-foreground py-2.5 text-xs tracking-widest uppercase">Quick add</button>
                  </div>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <h3 className="serif text-lg leading-snug">{p.name}</h3>
                  <span className="text-sm text-muted-foreground shrink-0">{p.price}</span>
                </div>
                <span className="text-xs text-muted-foreground uppercase tracking-wider">{p.cat}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Collections */}
      <section className="max-w-[1440px] mx-auto px-6 py-20">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">The Collections</span>
          <h2 className="serif text-4xl lg:text-5xl mt-3">Three seasons, one story.</h2>
          <p className="text-muted-foreground mt-4">Pick the palette that speaks first. Every collection ships as a coordinated set — bouquets, bouts, centerpieces and installations, all designed together.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {collections.map((c) => (
            <a key={c.name} href="#" className="group block">
              <div className="relative aspect-[3/4] overflow-hidden bg-muted">
                <img src={c.img} alt={c.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/60 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 text-primary-foreground">
                  <h3 className="serif text-3xl">{c.name}</h3>
                  <p className="text-sm opacity-90 mt-1">{c.tagline}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs tracking-widest uppercase border-b border-primary-foreground/70 pb-0.5">Enter the collection →</span>
                </div>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="bg-primary text-primary-foreground">
        <div className="max-w-[1440px] mx-auto px-6 py-20">
          <div className="grid lg:grid-cols-[1fr_2fr] gap-12">
            <div>
              <span className="text-[11px] tracking-[0.24em] uppercase text-blush">How It Works</span>
              <h2 className="serif text-4xl lg:text-5xl mt-3">Six steps between<br />you and the aisle.</h2>
              <p className="mt-6 text-primary-foreground/70 max-w-md">Ordered as easily as a dress. Delivered like a wedding gift. Returned like a rental car — with none of the effort.</p>
              <a href="#" className="mt-8 inline-flex items-center gap-2 bg-blush text-primary px-6 py-3 text-sm tracking-wider uppercase hover:bg-background transition-colors">
                Read full guide <ArrowRight className="w-4 h-4" />
              </a>
            </div>
            <ol className="grid sm:grid-cols-2 gap-x-10 gap-y-8">
              {[
                ["Browse & reserve", "Lock in your date up to 18 months out — no commitment beyond a small deposit."],
                ["Personalize your palette", "Swap stems, add bouts, upgrade centerpieces. Free changes until 60 days out."],
                ["Final review", "Your designer confirms every detail 6 weeks before the wedding."],
                ["Delivered to your door", "Arrives two days early, styled and stem-perfect, in reusable Fleurmore crates."],
                ["Say I do", "Carry it. Toss it. Pose with it. It's yours for the weekend."],
                ["Ship it home", "Repack, drop off. We refresh, redesign, and rehome every single stem."],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-4">
                  <span className="serif text-3xl text-blush shrink-0 w-10">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h4 className="serif text-xl mb-1">{t}</h4>
                    <p className="text-sm text-primary-foreground/70 leading-relaxed">{d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="max-w-[1440px] mx-auto px-6 py-20">
        <div className="grid md:grid-cols-3 gap-8">
          {[
            ["Priya & Jonah", "Ojai, CA", "The Wren cascade was so much more than a bouquet — it was the exact palette from my mood board, delivered without a single wilted petal. And returning it was easier than shipping a sweater back."],
            ["Amelia & Chris", "Charleston, SC", "We spent a quarter of the fresh floral quote we were getting locally, and the pieces were more elevated. Guests still ask who did our flowers."],
            ["Talia & Ben", "Brooklyn, NY", "As a planner, I've booked Fleurmore for 14 clients now. Their design team gets seasonality, and their logistics team never misses."],
          ].map(([n, city, quote]) => (
            <figure key={n} className="border-t border-border pt-6">
              <div className="flex gap-0.5 mb-4">{Array.from({length: 5}).map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-bordeaux stroke-bordeaux" />)}</div>
              <blockquote className="serif text-xl leading-snug mb-6">"{quote}"</blockquote>
              <figcaption className="text-sm">
                <div className="font-medium">{n}</div>
                <div className="text-muted-foreground text-xs">{city}</div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Journal / Instagram feed */}
      <section className="bg-ivory">
        <div className="max-w-[1440px] mx-auto px-6 py-20">
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">The Journal</span>
              <h2 className="serif text-4xl lg:text-5xl mt-3">Wedding planning, less wilted.</h2>
            </div>
            <a href="#" className="hidden md:inline text-sm uppercase tracking-widest border-b border-primary pb-1">Read the journal →</a>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              ["Planning Guide", "The 18-month floral countdown", prodBridal],
              ["Real Wedding", "A garden ceremony in the Hudson Valley", prodCeremony],
              ["Design Studio", "Why we're obsessed with bordeaux this fall", colNoir],
            ].map(([tag, title, img]) => (
              <a key={title as string} href="#" className="group">
                <div className="aspect-[4/3] overflow-hidden mb-4 bg-muted">
                  <img src={img as string} alt={title as string} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                </div>
                <span className="text-[11px] tracking-widest uppercase text-bordeaux">{tag as string}</span>
                <h3 className="serif text-2xl mt-1 group-hover:text-bordeaux transition-colors">{title as string}</h3>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="border-t border-border">
        <div className="max-w-[1440px] mx-auto px-6 py-16 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <h2 className="serif text-3xl lg:text-4xl">Join the Fleurmore letter.</h2>
            <p className="text-muted-foreground mt-2">Seasonal drops, planning guides, and first access to lookbooks. Twice a month, never more.</p>
          </div>
          <form className="flex gap-2">
            <input type="email" placeholder="Your email address" className="flex-1 bg-transparent border border-border px-4 py-3 text-sm outline-none focus:border-bordeaux" />
            <button className="bg-primary text-primary-foreground px-6 py-3 text-sm tracking-widest uppercase hover:bg-bordeaux transition-colors">Subscribe</button>
          </form>
        </div>
      </section>

      {/* Footer */}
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
          {[
            ["Shop", ["Bridal Bouquets", "Bridesmaid", "Centerpieces", "Ceremony", "Boutonnieres", "Cake Florals", "Reception Decor", "Gift Cards"]],
            ["Learn", ["How It Works", "FAQ", "Shipping & Returns", "Rental Timeline", "Sustainability", "Design Trade"]],
            ["Fleurmore", ["About", "Journal", "Press", "Careers", "Refer a Couple", "Contact"]],
          ].map(([title, links]) => (
            <div key={title as string}>
              <h4 className="text-xs tracking-widest uppercase text-blush mb-4">{title as string}</h4>
              <ul className="space-y-2.5 text-sm text-primary-foreground/80">
                {(links as string[]).map((l) => (<li key={l}><a href="#" className="hover:text-primary-foreground">{l}</a></li>))}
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
    </div>
  );
}
