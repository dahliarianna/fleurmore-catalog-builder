import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Trash2, Pencil, Plus, ShoppingBag, X } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PageHeader } from "@/components/shop-data";
import { useCollections, type SavedCollection } from "@/components/collections-store";
import { useCartStore } from "@/stores/cartStore";
import { getAllProducts } from "@/lib/products.functions";
import { priceLow } from "@/components/shop-data";
import { defaultSellingPlanId, type MappedProduct } from "@/lib/shopify";
import { toast } from "sonner";

export const Route = createFileRoute("/collections_/saved")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData({
      queryKey: ["shopify-products"],
      queryFn: () => getAllProducts(),
    });
  },
  head: () => ({
    meta: [
      { title: "Your Saved Collections | Fleurmore" },
      {
        name: "description",
        content:
          "Group your saved Fleurmore florals into collections for the ceremony, the wedding party and the reception — then reserve the whole set at once.",
      },
      { property: "og:title", content: "Your Saved Collections | Fleurmore" },
      {
        property: "og:description",
        content: "Build named sets of wedding florals and reserve them together.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SavedCollectionsPage,
});

function SavedCollectionsPage() {
  const { collections, create } = useCollections();
  const [newName, setNewName] = useState("");
  const { data: products } = useSuspenseQuery({
    queryKey: ["shopify-products"],
    queryFn: () => getAllProducts(),
  });
  const bySlug = new Map(products.map((p) => [p.slug, p]));

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <PageHeader
          eyebrow="Saved Collections"
          title="Your sets, side by side."
          sub="Group the pieces you've saved — ceremony, wedding party, reception — see what each set costs to rent or keep, then reserve it in one go."
        />

        <section className="max-w-[1100px] mx-auto px-6 pt-10">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const c = create(newName);
              if (c) {
                setNewName("");
                toast.success(`"${c.name}" created`);
              }
            }}
            className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-ivory/60 p-5"
          >
            <div className="min-w-0 flex-1">
              <label className="text-[10px] tracking-[0.22em] uppercase text-muted-foreground">
                New collection
              </label>
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ceremony florals"
                className="mt-1.5 w-full rounded-full border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-bordeaux"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-bordeaux to-primary px-6 py-3 text-[11px] uppercase tracking-[0.18em] text-primary-foreground shadow-sm hover:shadow-lg hover:brightness-110 transition-all"
            >
              <Plus className="h-3.5 w-3.5" /> Create
            </button>
          </form>
        </section>

        <section className="max-w-[1100px] mx-auto px-6 py-12 space-y-5">
          {collections.length === 0 ? (
            <div className="py-16 text-center">
              <p className="serif text-3xl">No collections yet.</p>
              <p className="mt-3 text-muted-foreground">
                Save a few favorites, then group them into a set.
              </p>
              <Link
                to="/favorites"
                className="mt-7 inline-block rounded-full border border-border px-7 py-3 text-[11px] uppercase tracking-[0.18em] hover:border-bordeaux hover:text-bordeaux transition-colors"
              >
                Open favorites
              </Link>
            </div>
          ) : (
            collections.map((c) => <CollectionRow key={c.id} c={c} bySlug={bySlug} />)
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

function CollectionRow({
  c,
  bySlug,
}: {
  c: SavedCollection;
  bySlug: Map<string, MappedProduct>;
}) {
  const { rename, remove, removeSlug } = useCollections();
  const addItem = useCartStore((s) => s.addItem);
  const setCartOpen = useCartStore((s) => s.setOpen);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(c.name);

  const items = c.slugs.map((s) => bySlug.get(s)).filter(Boolean) as MappedProduct[];
  const rentTotal = items.reduce((s, p) => s + priceLow(p.price), 0);
  const buyTotal = items.reduce((s, p) => s + priceLow(p.buyPrice), 0);
  // A whole-set action only works when every piece supports that ownership mode.
  const canBuyAll = items.length > 0 && items.every((p) => p.canBuy);
  const canRentAll = items.length > 0 && items.every((p) => p.canRent);


  const addAll = async (mode: "rent" | "buy") => {
    for (const p of items) {
      await addItem({
        variantId: mode === "rent" ? p.rentVariantId : p.buyVariantId,
        productId: mode === "rent" ? p.rentVariantId : p.buyVariantId,
        slug: p.slug,
        name: p.name,
        price: mode === "rent" ? p.price : p.buyPrice,
        img: p.img,
        qty: 1,
        mode,
        selectedOptions: [],
        sellingPlanId: defaultSellingPlanId(p, mode),
        shipsInstantly: p.shipsInstantly,
      });
    }
    toast.success(`${items.length} ${items.length === 1 ? "piece" : "pieces"} added to cart`);
    setCartOpen(true);
  };

  return (
    <div className="rounded-2xl border border-border p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          {editing ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                rename(c.id, draft);
                setEditing(false);
              }}
              className="flex items-center gap-2"
            >
              <input
                autoFocus
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                className="rounded-full border border-border bg-background px-4 py-2 text-sm outline-none focus:border-bordeaux"
              />
              <button type="submit" className="text-[11px] uppercase tracking-[0.16em] text-bordeaux">
                Save
              </button>
            </form>
          ) : (
            <h2 className="serif text-2xl">{c.name}</h2>
          )}
          <p className="mt-1 text-[12px] text-muted-foreground">
            {items.length} {items.length === 1 ? "piece" : "pieces"}
            {items.length > 0 &&
              `${canRentAll ? ` · $${rentTotal} to rent` : ""}${canBuyAll ? ` · $${buyTotal} to keep` : ""}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setDraft(c.name);
              setEditing((v) => !v);
            }}
            aria-label="Rename collection"
            className="grid h-9 w-9 place-items-center rounded-full border border-border hover:border-bordeaux hover:text-bordeaux transition-colors"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => {
              remove(c.id);
              toast.success(`"${c.name}" deleted`);
            }}
            aria-label="Delete collection"
            className="grid h-9 w-9 place-items-center rounded-full border border-border hover:border-bordeaux hover:text-bordeaux transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {items.length > 0 && (
        <>
          <div className="mt-5 flex flex-wrap gap-3">
            {items.map((p) => (
              <div key={p.slug} className="relative w-[104px]">
                <Link to="/flowers/$slug" params={{ slug: p.slug }} className="block">
                  <img
                    src={p.img}
                    alt={p.name}
                    loading="lazy"
                    className="aspect-[4/5] w-full rounded-lg object-cover ring-1 ring-border"
                  />
                  <p className="mt-1.5 line-clamp-2 text-[11px] leading-snug text-muted-foreground">
                    {p.name}
                  </p>
                </Link>
                <button
                  onClick={() => removeSlug(c.id, p.slug)}
                  aria-label={`Remove ${p.name} from ${c.name}`}
                  className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-background/90 backdrop-blur hover:bg-background"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            {canRentAll && (
              <button
                onClick={() => addAll("rent")}
                className="inline-flex items-center gap-2 rounded-full border border-primary/60 px-6 py-2.5 text-[11px] uppercase tracking-[0.16em] hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                <ShoppingBag className="h-3.5 w-3.5" /> Rent this set · ${rentTotal}
              </button>
            )}
            {canBuyAll && (
              <button
                onClick={() => addAll("buy")}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-bordeaux to-primary px-6 py-2.5 text-[11px] uppercase tracking-[0.16em] text-primary-foreground shadow-sm hover:shadow-lg hover:brightness-110 transition-all"
              >
                Buy this set · ${buyTotal}
              </button>
            )}

          </div>
        </>
      )}
    </div>
  );
}
