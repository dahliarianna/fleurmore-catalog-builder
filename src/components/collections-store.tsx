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
