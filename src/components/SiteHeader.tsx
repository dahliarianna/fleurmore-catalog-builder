import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Search, ShoppingBag, User, Heart, ChevronDown, MapPin, Menu, X, LogOut, Package, Palette } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { useFavorites } from "@/components/favorites";
import { EventDateButton } from "@/components/event-date";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useAuth, initialsOf, displayName } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";


type NavChild = { label: string; desc: string; to: string; slug?: string; search?: Record<string, string> };
export const primaryNav: { label: string; to: string; children?: NavChild[] }[] = [
  {
    label: "Flowers",
    to: "/flowers",
    children: [
      { label: "Shop All Florals", desc: "Every stem in one place", to: "/flowers" },
      { label: "Bridal Bouquets", desc: "Cascading, hand-tied, petite", to: "/flowers/category/$slug", slug: "bridal-bouquets" },
      { label: "Bridesmaid Bouquets", desc: "Coordinated for the party", to: "/flowers/category/$slug", slug: "bridesmaid-bouquets" },
      { label: "Boutonnieres", desc: "Lapel pieces & pins", to: "/flowers/category/$slug", slug: "boutonnieres" },
      // { label: "Corsages & Wristlets", desc: "For mothers & honored guests", to: "/flowers/category/$slug", slug: "corsages-wristlets" },
      { label: "Arch Florals", desc: "Ceremony backdrops", to: "/flowers/category/$slug", slug: "arch-florals" },
      { label: "Centerpieces", desc: "Vaseless, tall, low, garland", to: "/flowers/category/$slug", slug: "centerpieces" },
      { label: "Sweetheart Swags", desc: "For the head table", to: "/flowers/category/$slug", slug: "sweetheart-swags" },
      // { label: "Cake Florals", desc: "Toppers & tiers", to: "/flowers/category/$slug", slug: "cake-florals" },
      // { label: "Toss Petals & Ribbons", desc: "Send-offs & extras", to: "/flowers/category/$slug", slug: "toss-petals" },
    ],
  },
  {
    label: "Collections",
    to: "/collections",
    children: [
      { label: "Noir", desc: "Bordeaux, ink and ember", to: "/flowers", search: { color: "red-burgundy" } },
      { label: "Halcyon", desc: "Airy ivory & blush pastels", to: "/flowers", search: { color: "blush-pink" } },
      { label: "Sunbaked", desc: "Terracotta, clay and sage", to: "/flowers", search: { color: "warm-sunset" } },
      { label: "Shop by Color", desc: "Browse every palette", to: "/shop-by-color" },
    ],
  },
  // {
  //   label: "Shop by Color",
  //   to: "/shop-by-color",
  //   children: [
  //     { label: "Blush & Ivory", desc: "The classic Fleurmore palette", to: "/shop-by-color" },
  //     { label: "Bordeaux & Wine", desc: "Deep, moody, romantic", to: "/shop-by-color" },
  //     { label: "Terracotta & Sage", desc: "Warm, earthy, boho", to: "/shop-by-color" },
  //     { label: "White & Green", desc: "Timeless minimalist", to: "/shop-by-color" },
  //     { label: "Sunset Pastels", desc: "Peach, coral, buttercream", to: "/shop-by-color" },
  //   ],
  // },
  {
    label: "How It Works",
    to: "/how-it-works",
    children: [
      { label: "Rental Process", desc: "Reserve, receive, send back", to: "/how-it-works" },
      { label: "Buy / Preorder", desc: "Made to order, yours to keep", to: "/how-it-works", search: { tab: "buy" } },
      { label: "Shipping & Returns", desc: "Door to door, both ways", to: "/how-it-works", search: { tab: "shipping" } },
      { label: "FAQ", desc: "Everything couples ask us", to: "/how-it-works", search: { tab: "faq" } },
    ],
  },
  {
    label: "The Journal",
    to: "/journal",
    children: [
      { label: "Planning Guides", desc: "Timelines, checklists, budgets", to: "/journal", search: { category: "Planning Guides" } },
      { label: "Styling Tips", desc: "From our design studio", to: "/journal", search: { category: "Styling Tips" } },
      // { label: "Real Weddings", desc: "Fleurmore in the wild", to: "/journal", search: { category: "Real Weddings" } },
      // { label: "Design Studio", desc: "How we build a palette", to: "/journal", search: { category: "Design Studio" } },
    ],
  },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

export function SiteHeader() {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const items = useCartStore((s) => s.items);
  const setOpen = useCartStore((s) => s.setOpen);
  const count = items.reduce((n, i) => n + i.qty, 0);
  const { count: favCount } = useFavorites();
  return (
    <>
      <div className="bg-primary text-primary-foreground text-[11px] tracking-[0.18em] uppercase">
        <div className="max-w-[1440px] mx-auto px-6 py-2.5 flex items-center justify-center gap-4">
          <span className="hidden md:inline opacity-75">Complimentary shipping on order over $250</span>
          {/* <span className="mx-auto md:mx-0">Planning a Fall wedding? Reserve now — Spring dates closing soon</span> */}
          {/* <span className="hidden md:inline opacity-75">Trusted by 41,000+ couples</span> */}
        </div>
      </div>
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-[1440px] mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-6 flex-1">
              <button className="lg:hidden" onClick={() => setMobile(!mobile)} aria-label="Menu">
                {mobile ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <form
                onSubmit={(e) => { e.preventDefault(); navigate({ to: "/search" }); }}
                className="hidden lg:flex items-center gap-1 text-sm text-muted-foreground"
              >
                <button type="submit" aria-label="Search"><Search className="w-4 h-4 mr-1" /></button>
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  className="bg-transparent outline-none placeholder:text-muted-foreground/60 w-48"
                  placeholder="Search bouquets, palettes…"
                  aria-label="Search bouquets and palettes"
                />
              </form>
            </div>
            <Link to="/" className="serif text-2xl sm:text-3xl tracking-[0.02em] shrink-0 px-1">Fleurmore</Link>
            <div className="flex items-center gap-3 md:gap-5 flex-1 justify-end text-sm">
              <EventDateButton />
              <Link to="/search" className="md:hidden hover:opacity-70" aria-label="Search"><Search className="w-4 h-4" /></Link>
              {/* <a href="#" className="hidden xl:flex items-center gap-1.5 hover:opacity-70"><MapPin className="w-4 h-4" /> Ship to US</a> */}
              <AccountLink />

              <Link to="/favorites" className="flex items-center gap-1 hover:opacity-70" aria-label="Favorites">
                <Heart className="w-4 h-4" />
                {favCount > 0 && <span className="text-xs">({favCount})</span>}
              </Link>
              <button onClick={() => setOpen(true)} className="flex items-center gap-1 md:gap-1.5 hover:opacity-70" aria-label="Open cart"><ShoppingBag className="w-4 h-4" /><span className="text-xs">({count})</span></button>
            </div>

          </div>
          <nav className="hidden lg:flex items-center justify-center gap-8 h-11 border-t border-border/60 text-[13px] tracking-[0.14em] uppercase">
            {primaryNav.map((item) => (
              <div key={item.label} className="relative h-full flex items-center"
                onMouseEnter={() => item.children && setOpenMenu(item.label)}
                onMouseLeave={() => setOpenMenu(null)}>
                <Link to={item.to} className="flex items-center gap-1 hover:text-bordeaux transition-colors" activeProps={{ className: "text-bordeaux" }}>
                  {item.label}
                  {item.children && <ChevronDown className="w-3 h-3" />}
                </Link>
                {item.children && openMenu === item.label && (
                  <div className="absolute top-full left-1/2 -translate-x-1/2 w-[520px] bg-card border border-border shadow-xl">
                    <div className="grid grid-cols-2 gap-x-6 gap-y-1 p-6">
                      {item.children.map((c) => (
                        <Link
                          key={c.label}
                          to={c.to as any}
                          params={c.slug ? ({ slug: c.slug } as any) : undefined}
                          search={(c.search ?? {}) as any}
                          className="group py-2 border-b border-border/40 last:border-0"
                        >
                          <div className="text-sm normal-case tracking-normal font-medium group-hover:text-bordeaux">{c.label}</div>
                          <div className="text-xs text-muted-foreground normal-case tracking-normal mt-0.5">{c.desc}</div>
                        </Link>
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
              <Link key={i.label} to={i.to} onClick={() => setMobile(false)} className="block px-6 py-3 border-b border-border text-sm uppercase tracking-widest">{i.label}</Link>
            ))}
            <div className="px-6 py-4 border-b border-border">
              <EventDateButton full className="text-sm" />
            </div>

          </div>
        )}

      </header>
    </>
  );
}

/** Header affordance that reflects the session: sign in, or an account menu. */
function AccountLink() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const signOut = async () => {
    setOpen(false);
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  if (!user) {
    return (
      <>
        <Link
          to="/auth"
          className={`hidden xl:flex items-center gap-1.5 hover:opacity-70 ${loading ? "opacity-60" : ""}`}
        >
          <User className="w-4 h-4" /> Sign in
        </Link>
        <Link to="/auth" className="xl:hidden hover:opacity-70" aria-label="Sign in">
          <User className="w-4 h-4" />
        </Link>
      </>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          className="flex items-center gap-2 hover:opacity-70"
          aria-label="Your account"
        >
          <span className="grid h-7 w-7 place-items-center rounded-full bg-blush/60 text-[10px] tracking-[0.06em] text-bordeaux">
            {initialsOf(user)}
          </span>
          <span className="hidden xl:inline text-[13px]">{displayName(user).split(" ")[0]}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-60 p-2">
        <p className="truncate px-3 pb-2 pt-1 text-[11px] text-muted-foreground">{user.email}</p>
        <MenuLink to="/account" icon={User} label="My account" onDone={() => setOpen(false)} />
        <MenuLink to="/order-status" icon={Package} label="Order status" onDone={() => setOpen(false)} />
        <MenuLink to="/favorites" icon={Heart} label="Favorites" onDone={() => setOpen(false)} />
        <MenuLink to="/collections/saved" icon={Palette} label="Collections" onDone={() => setOpen(false)} />
        <button
          onClick={signOut}
          className="mt-1 flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-[13px] hover:bg-blush/40"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign out
        </button>
      </PopoverContent>
    </Popover>
  );
}

function MenuLink({
  to,
  icon: Icon,
  label,
  onDone,
}: {
  to: string;
  icon: typeof User;
  label: string;
  onDone: () => void;
}) {
  return (
    <Link
      to={to as any}
      onClick={onDone}
      className="flex items-center gap-2 rounded-md px-3 py-2 text-[13px] hover:bg-blush/40"
    >
      <Icon className="h-3.5 w-3.5" /> {label}
    </Link>
  );
}
