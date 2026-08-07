import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";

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
  const userId = useRef<string | null>(null);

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

  // When signed in, merge what's on this device with the account and keep both in step.
  useEffect(() => {
    if (!hydrated) return;

    const merge = async (uid: string) => {
      const { data, error } = await supabase.from("saved_items").select("slug").eq("user_id", uid);
      if (error) return;
      const remote = (data ?? []).map((r) => r.slug);
      let local: string[] = [];
      try {
        local = JSON.parse(localStorage.getItem(KEY) || "[]");
      } catch {}
      const missing = local.filter((s) => !remote.includes(s));
      if (missing.length) {
        await supabase
          .from("saved_items")
          .upsert(missing.map((slug) => ({ user_id: uid, slug })), { onConflict: "user_id,slug" });
      }
      setFavs(Array.from(new Set([...remote, ...local])));
    };

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const uid = session?.user?.id ?? null;
      if (uid && uid !== userId.current) {
        userId.current = uid;
        void merge(uid);
      } else if (!uid) {
        userId.current = null;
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

  const toggle = (slug: string) => {
    const uid = userId.current;
    setFavs((prev) => {
      const on = prev.includes(slug);
      if (uid) {
        if (on) void supabase.from("saved_items").delete().eq("user_id", uid).eq("slug", slug);
        else
          void supabase
            .from("saved_items")
            .upsert({ user_id: uid, slug }, { onConflict: "user_id,slug" });
      }
      return on ? prev.filter((s) => s !== slug) : [...prev, slug];
    });
  };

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
