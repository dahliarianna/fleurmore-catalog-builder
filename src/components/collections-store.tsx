import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { FolderPlus, Check, Plus } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";


export type SavedCollection = {
  id: string;
  name: string;
  slugs: string[];
  createdAt: number;
};

type Ctx = {
  collections: SavedCollection[];
  create: (name: string, slugs?: string[]) => SavedCollection | null;
  rename: (id: string, name: string) => void;
  remove: (id: string) => void;
  addSlugs: (id: string, slugs: string[]) => void;
  removeSlug: (id: string, slug: string) => void;
  has: (id: string, slug: string) => boolean;
};

const KEY = "fleurmore-collections-v1";
const CollectionsContext = createContext<Ctx | null>(null);

const newId = () => `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export function CollectionsProvider({ children }: { children: ReactNode }) {
  const [collections, setCollections] = useState<SavedCollection[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const userId = useRef<string | null>(null);


  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setCollections(parsed);
      }
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(collections));
    } catch {
      /* ignore */
    }
  }, [collections, hydrated]);

  // Signed in: merge the device's collections with the account, then mirror every change.
  useEffect(() => {
    if (!hydrated) return;

    const merge = async (uid: string) => {
      const [{ data: remote }, { data: remoteItems }] = await Promise.all([
        supabase.from("saved_collections").select("id, name, local_id, created_at").eq("user_id", uid),
        supabase.from("saved_collection_items").select("collection_id, slug").eq("user_id", uid),
      ]);
      const fromAccount: SavedCollection[] = (remote ?? []).map((r) => ({
        id: r.local_id ?? r.id,
        name: r.name,
        createdAt: new Date(r.created_at).getTime(),
        slugs: (remoteItems ?? []).filter((i) => i.collection_id === r.id).map((i) => i.slug),
      }));
      setCollections((local) => {
        const merged = [...fromAccount];
        for (const c of local) {
          const match = merged.find((m) => m.id === c.id || m.name === c.name);
          if (match) match.slugs = Array.from(new Set([...match.slugs, ...c.slugs]));
          else merged.push(c);
        }
        return merged;
      });
      setSyncing(true);
    };

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const uid = session?.user?.id ?? null;
      if (uid && uid !== userId.current) {
        userId.current = uid;
        void merge(uid);
      } else if (!uid) {
        userId.current = null;
        setSyncing(false);
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      const uid = data.session?.user?.id ?? null;
      if (uid && uid !== userId.current) {
        userId.current = uid;
        void merge(uid);
      }
    });

    return () => sub.subscription.unsubscribe();
  }, [hydrated]);

  // Mirror the current set of collections to the account.
  useEffect(() => {
    const uid = userId.current;
    if (!syncing || !uid) return;
    let cancelled = false;

    const mirror = async () => {
      const { data: rows, error } = await supabase
        .from("saved_collections")
        .upsert(
          collections.map((c) => ({ user_id: uid, local_id: c.id, name: c.name })),
          { onConflict: "user_id,local_id" },
        )
        .select("id, local_id");
      if (error || cancelled) return;

      const keep = new Set(collections.map((c) => c.id));
      const stale = (rows ?? []).filter((r) => r.local_id && !keep.has(r.local_id));
      // Rows for collections the shopper deleted on this device.
      const { data: all } = await supabase
        .from("saved_collections")
        .select("id, local_id")
        .eq("user_id", uid);
      const toDelete = (all ?? [])
        .filter((r) => !r.local_id || !keep.has(r.local_id))
        .map((r) => r.id)
        .concat(stale.map((r) => r.id));
      if (toDelete.length) {
        await supabase.from("saved_collections").delete().in("id", Array.from(new Set(toDelete)));
      }

      for (const c of collections) {
        const row = (rows ?? []).find((r) => r.local_id === c.id);
        if (!row) continue;
        if (c.slugs.length) {
          await supabase.from("saved_collection_items").upsert(
            c.slugs.map((slug) => ({ collection_id: row.id, user_id: uid, slug })),
            { onConflict: "collection_id,slug" },
          );
          await supabase
            .from("saved_collection_items")
            .delete()
            .eq("collection_id", row.id)
            .not("slug", "in", `(${c.slugs.map((s) => `"${s}"`).join(",")})`);
        } else {
          await supabase.from("saved_collection_items").delete().eq("collection_id", row.id);
        }
      }
    };

    const t = setTimeout(() => void mirror(), 400);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [collections, syncing]);


  const value = useMemo<Ctx>(
    () => ({
      collections,
      create: (name, slugs = []) => {
        const clean = name.trim();
        if (!clean) return null;
        const c: SavedCollection = { id: newId(), name: clean, slugs, createdAt: Date.now() };
        setCollections((prev) => [...prev, c]);
        return c;
      },
      rename: (id, name) => {
        const clean = name.trim();
        if (!clean) return;
        setCollections((prev) => prev.map((c) => (c.id === id ? { ...c, name: clean } : c)));
      },
      remove: (id) => setCollections((prev) => prev.filter((c) => c.id !== id)),
      addSlugs: (id, slugs) =>
        setCollections((prev) =>
          prev.map((c) =>
            c.id === id
              ? { ...c, slugs: Array.from(new Set([...c.slugs, ...slugs])) }
              : c,
          ),
        ),
      removeSlug: (id, slug) =>
        setCollections((prev) =>
          prev.map((c) => (c.id === id ? { ...c, slugs: c.slugs.filter((s) => s !== slug) } : c)),
        ),
      has: (id, slug) => !!collections.find((c) => c.id === id)?.slugs.includes(slug),
    }),
    [collections],
  );

  return <CollectionsContext.Provider value={value}>{children}</CollectionsContext.Provider>;
}

export function useCollections() {
  const c = useContext(CollectionsContext);
  if (!c) throw new Error("useCollections must be used inside CollectionsProvider");
  return c;
}

/** Popover that drops one or more pieces into a saved collection. */
export function AddToCollectionMenu({
  slugs,
  label = "Add to collection",
  className = "",
}: {
  slugs: string[];
  label?: string;
  className?: string;
}) {
  const { collections, create, addSlugs } = useCollections();
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");

  const done = (collectionName: string) => {
    toast.success(
      `${slugs.length === 1 ? "Piece" : `${slugs.length} pieces`} added to ${collectionName}`,
    );
    setOpen(false);
    setCreating(false);
    setName("");
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          disabled={slugs.length === 0}
          className={`inline-flex items-center justify-center gap-2 rounded-full border border-border px-5 py-2.5 text-[11px] uppercase tracking-[0.16em] hover:border-bordeaux hover:text-bordeaux disabled:opacity-40 transition-colors ${className}`}
        >
          <FolderPlus className="h-3.5 w-3.5" /> {label}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-64 p-2">
        <p className="px-2 pb-2 pt-1 text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
          Save into
        </p>
        <div className="max-h-52 space-y-0.5 overflow-y-auto">
          {collections.length === 0 && (
            <p className="px-2 pb-2 text-[12px] text-muted-foreground">
              No collections yet — create your first below.
            </p>
          )}
          {collections.map((c) => {
            const allIn = slugs.every((s) => c.slugs.includes(s));
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  addSlugs(c.id, slugs);
                  done(c.name);
                }}
                className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-2 text-left text-[13px] hover:bg-muted transition-colors"
              >
                <span className="truncate">{c.name}</span>
                {allIn ? (
                  <Check className="h-3.5 w-3.5 shrink-0 text-bordeaux" />
                ) : (
                  <span className="shrink-0 text-[11px] text-muted-foreground">{c.slugs.length}</span>
                )}
              </button>
            );
          })}
        </div>
        {creating ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const c = create(name, slugs);
              if (c) done(c.name);
            }}
            className="mt-2 border-t border-border pt-2"
          >
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ceremony florals"
              className="w-full rounded-md border border-border bg-background px-2.5 py-2 text-[13px] outline-none focus:border-bordeaux"
            />
            <button
              type="submit"
              className="mt-2 w-full rounded-full bg-gradient-to-r from-bordeaux to-primary px-4 py-2 text-[11px] uppercase tracking-[0.16em] text-primary-foreground"
            >
              Create &amp; save
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="mt-2 flex w-full items-center gap-2 border-t border-border px-2 pt-2.5 pb-1 text-[12px] text-bordeaux hover:opacity-70"
          >
            <Plus className="h-3.5 w-3.5" /> New collection
          </button>
        )}
      </PopoverContent>
    </Popover>
  );
}
