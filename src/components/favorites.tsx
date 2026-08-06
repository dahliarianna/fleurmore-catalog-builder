import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type FavCtx = {
  favs: string[];
  isFav: (slug: string) => boolean;
  toggle: (slug: string) => void;
  count: number;
};

const Ctx = createContext<FavCtx | null>(null);
const KEY = "fleurmore-favs-v1";

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favs, setFavs] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setFavs(JSON.parse(raw));
    } catch {}
    setHydrated(true);

    // Keep favorites in sync when another tab changes them.
    const onStorage = (e: StorageEvent) => {
      if (e.key !== KEY) return;
      try {
        setFavs(e.newValue ? JSON.parse(e.newValue) : []);
      } catch {}
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (hydrated) {
      try { localStorage.setItem(KEY, JSON.stringify(favs)); } catch {}
    }
  }, [favs, hydrated]);

  const toggle = (slug: string) =>
    setFavs((prev) => prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]);

  return (
    <Ctx.Provider value={{ favs, isFav: (s) => favs.includes(s), toggle, count: favs.length }}>
      {children}
    </Ctx.Provider>
  );
}

export function useFavorites() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useFavorites must be used within FavoritesProvider");
  return c;
}
