import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Check, ShoppingBag, Trash2, X } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PageHeader, ProductCard, priceLow } from "@/components/shop-data";
import { useFavorites } from "@/components/favorites";
import { AddToCollectionMenu } from "@/components/collections-store";
import { useCartStore } from "@/stores/cartStore";
import { getAllProducts } from "@/lib/products.functions";
import { defaultSellingPlanId } from "@/lib/shopify";
import { toast } from "sonner";

export const Route = createFileRoute("/favorites")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["shopify-products"],
      queryFn: () => getAllProducts(),
    });
  },
  head: () => ({
    meta: [
      { title: "Your Favorites | Fleurmore" },
      { name: "description", content: "The Fleurmore pieces you've saved for your wedding day." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: FavoritesPage,
});

type Sort = "recent" | "price-asc" | "price-desc" | "name";

const SORTS: { id: Sort; label: string }[] = [
  { id: "recent", label: "Recently saved" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "name", label: "Name A–Z" },
];

function FavoritesPage() {
  const { favs, toggle } = useFavorites();
  const addItem = useCartStore((s) => s.addItem);
  const setCartOpen = useCartStore((s) => s.setOpen);
  const [sort, setSort] = useState<Sort>("recent");
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [confirmClear, setConfirmClear] = useState(false);

  const { data: products } = useSuspenseQuery({
    queryKey: ["shopify-products"],
    queryFn: () => getAllProducts(),
  });

  const items = useMemo(() => {
    const list = products.filter((p) => favs.includes(p.slug));
    switch (sort) {
      case "price-asc":
        return [...list].sort((a, b) => priceLow(a.price) - priceLow(b.price));
      case "price-desc":
        return [...list].sort((a, b) => priceLow(b.price) - priceLow(a.price));
      case "name":
        return [...list].sort((a, b) => a.name.localeCompare(b.name));
      default:
        return [...list].sort((a, b) => favs.indexOf(b.slug) - favs.indexOf(a.slug));
    }
  }, [products, favs, sort]);

  const activeSlugs = selecting && selected.length ? selected : items.map((p) => p.slug);

  const toggleSelected = (slug: string) =>
    setSelected((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));

  const addAllToCart = async () => {
    const chosen = items.filter((p) => activeSlugs.includes(p.slug));
    for (const p of chosen) {
      await addItem({
        variantId: p.rentVariantId,
        productId: p.rentVariantId,
        slug: p.slug,
        name: p.name,
        price: p.price,
        img: p.img,
        qty: 1,
        mode: "rent",
        selectedOptions: [],
        sellingPlanId: defaultSellingPlanId(p, "rent"),
        shipsInstantly: p.shipsInstantly,
      });
    }
    toast.success(`${chosen.length} ${chosen.length === 1 ? "piece" : "pieces"} added to cart`);
    setCartOpen(true);
  };

  const removeSelection = () => {
    const n = activeSlugs.length;
    activeSlugs.forEach((s) => toggle(s));
    setSelected([]);
    setSelecting(false);
    toast.success(`${n} ${n === 1 ? "piece" : "pieces"} removed`);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <PageHeader
          eyebrow="Your Favorites"
          title="A little love list."
          sub="Every piece you've saved lives here — group them into collections, then reserve when you're ready."
        />
        <section className="max-w-[1440px] mx-auto px-6 py-16">
          {items.length === 0 ? (
            <div className="text-center py-20">
              <p className="serif text-3xl mb-4">No favorites yet.</p>
              <p className="text-muted-foreground mb-8">Tap the heart on any piece to save it here.</p>
              <Link
                to="/flowers"
                className="inline-block border border-primary px-8 py-3 text-sm uppercase tracking-widest hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                Browse the shop
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-8 flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-ivory/50 p-4">
                <p className="text-[12px] text-muted-foreground">
                  {items.length} saved
                  {selecting && selected.length > 0 && ` · ${selected.length} selected`}
                </p>
                <div className="ml-auto flex flex-wrap items-center gap-2">
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value as Sort)}
                    aria-label="Sort favorites"
                    className="rounded-full border border-border bg-background px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] outline-none focus:border-bordeaux"
                  >
                    {SORTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => {
                      setSelecting((v) => !v);
                      setSelected([]);
                    }}
                    className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-[11px] uppercase tracking-[0.14em] transition-colors ${
                      selecting
                        ? "border-bordeaux text-bordeaux"
                        : "border-border hover:border-bordeaux hover:text-bordeaux"
                    }`}
                  >
                    {selecting ? <X className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
                    {selecting ? "Done" : "Select"}
                  </button>
                  <AddToCollectionMenu
                    slugs={activeSlugs}
                    label={
                      selecting && selected.length
                        ? `Add ${selected.length} to collection`
                        : "Add all to collection"
                    }
                  />
                  <button
                    onClick={addAllToCart}
                    className="inline-flex items-center gap-2 rounded-full border border-primary/60 px-5 py-2.5 text-[11px] uppercase tracking-[0.14em] hover:bg-primary hover:text-primary-foreground transition-colors"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    {selecting && selected.length ? "Add selected to cart" : "Add all to cart"}
                  </button>
                  {selecting && selected.length > 0 ? (
                    <button
                      onClick={removeSelection}
                      className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-[11px] uppercase tracking-[0.14em] hover:border-bordeaux hover:text-bordeaux transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove selected
                    </button>
                  ) : confirmClear ? (
                    <span className="inline-flex items-center gap-2">
                      <button
                        onClick={removeSelection}
                        className="rounded-full bg-gradient-to-r from-bordeaux to-primary px-5 py-2.5 text-[11px] uppercase tracking-[0.14em] text-primary-foreground"
                      >
                        Yes, clear all
                      </button>
                      <button
                        onClick={() => setConfirmClear(false)}
                        className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground"
                      >
                        Cancel
                      </button>
                    </span>
                  ) : (
                    <button
                      onClick={() => setConfirmClear(true)}
                      className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-[11px] uppercase tracking-[0.14em] hover:border-bordeaux hover:text-bordeaux transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Clear all
                    </button>
                  )}
                  <Link
                    to="/collections/saved"
                    className="text-[11px] uppercase tracking-[0.14em] text-bordeaux hover:opacity-70"
                  >
                    Saved collections
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
                {items.map((p) => (
                  <div key={p.slug} className="relative">
                    {selecting && (
                      <button
                        onClick={() => toggleSelected(p.slug)}
                        aria-label={selected.includes(p.slug) ? `Deselect ${p.name}` : `Select ${p.name}`}
                        className={`absolute left-3 top-3 z-20 grid h-9 w-9 place-items-center rounded-full backdrop-blur transition-colors ${
                          selected.includes(p.slug)
                            ? "bg-bordeaux text-primary-foreground"
                            : "bg-background/90 hover:bg-background"
                        }`}
                      >
                        <Check className="h-4 w-4" />
                      </button>
                    )}
                    <ProductCard p={p} />
                    <div className="mt-3">
                      <AddToCollectionMenu slugs={[p.slug]} label="Add to collection" className="w-full" />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
