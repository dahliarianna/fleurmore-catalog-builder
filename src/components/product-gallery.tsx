import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { ZoomImage } from "@/components/zoom-image";

const VIEW_LABELS = ["Full view", "Close detail", "Top view", "Alt angle", "In hand", "Palette"];

/** Tabbed product gallery: labeled view tabs + thumbnail rail, arrows and keyboard nav. */
export function ProductGallery({
  gallery,
  name,
  tag,
  fav,
  onToggleFav,
}: {
  gallery: string[];
  name: string;
  tag: string;
  fav: boolean;
  onToggleFav: () => void;
}) {
  const [active, setActive] = useState(0);

  useEffect(() => setActive(0), [name]);

  const count = gallery.length;
  const go = (i: number) => setActive(((i % count) + count) % count);
  const labelFor = (i: number) => VIEW_LABELS[i] ?? `View ${i + 1}`;

  return (
    <div className="flex gap-4">
      {/* desktop thumbnail rail */}
      <div className="hidden md:flex flex-col gap-3 w-20 shrink-0">
        {gallery.map((src, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            aria-label={labelFor(i)}
            aria-current={i === active}
            className={`relative aspect-square bg-muted overflow-hidden rounded-sm border-2 transition-all duration-300 ${
              i === active
                ? "border-bordeaux shadow-[0_8px_20px_-14px_color-mix(in_oklab,var(--bordeaux)_60%,transparent)]"
                : "border-transparent opacity-70 hover:opacity-100 hover:border-border"
            }`}
          >
            <img src={src} alt="" className="w-full h-full object-cover" />
          </button>
        ))}
      </div>

      <div className="flex-1 min-w-0">
        {/* tab strip */}
        {count > 1 && (
          <div
            role="tablist"
            aria-label={`${name} images`}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") { e.preventDefault(); go(active + 1); }
              if (e.key === "ArrowLeft") { e.preventDefault(); go(active - 1); }
            }}
            className="mb-3 flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {gallery.map((_, i) => (
              <button
                key={i}
                role="tab"
                aria-selected={i === active}
                tabIndex={i === active ? 0 : -1}
                onClick={() => setActive(i)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-[10px] uppercase tracking-widest transition-all duration-300 ${
                  i === active
                    ? "bg-bordeaux text-primary-foreground shadow-sm"
                    : "bg-ivory/70 text-muted-foreground hover:text-foreground"
                }`}
              >
                {labelFor(i)}
              </button>
            ))}
          </div>
        )}

        <div className="relative aspect-[4/5] bg-ivory overflow-hidden p-2 ring-1 ring-border">
          <div className="relative w-full h-full overflow-hidden bg-muted">
            <ZoomImage
              src={gallery[active]}
              alt={`${name} — ${labelFor(active).toLowerCase()}`}
              gallery={gallery}
              index={active}
              onIndexChange={setActive}
            />
          </div>
          <span className="pointer-events-none absolute top-0 left-0 w-6 h-6 border-t border-l border-bordeaux/50" />
          <span className="pointer-events-none absolute top-0 right-0 w-6 h-6 border-t border-r border-bordeaux/50" />
          <span className="pointer-events-none absolute bottom-0 left-0 w-6 h-6 border-b border-l border-bordeaux/50" />
          <span className="pointer-events-none absolute bottom-0 right-0 w-6 h-6 border-b border-r border-bordeaux/50" />
          {/* <span className="absolute top-5 left-5 bg-background/90 backdrop-blur px-3 py-1.5 text-[10px] tracking-widest uppercase pointer-events-none">{tag}</span> */}
          <button
            onClick={onToggleFav}
            className="absolute top-5 right-5 w-10 h-10 grid place-items-center bg-background/90 backdrop-blur rounded-full hover:bg-background"
            aria-label={fav ? "Remove favorite" : "Add favorite"}
          >
            <Heart className={`w-4 h-4 ${fav ? "fill-bordeaux text-bordeaux" : ""}`} />
          </button>

          {count > 1 && (
            <>
              <button
                onClick={() => go(active - 1)}
                aria-label="Previous image"
                className="absolute left-4 top-1/2 -translate-y-1/2 w-9 h-9 grid place-items-center rounded-full bg-background/85 backdrop-blur shadow-sm hover:bg-background transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => go(active + 1)}
                aria-label="Next image"
                className="absolute right-4 top-1/2 -translate-y-1/2 w-9 h-9 grid place-items-center rounded-full bg-background/85 backdrop-blur shadow-sm hover:bg-background transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <span className="absolute bottom-5 left-5 rounded-full bg-background/85 backdrop-blur px-2.5 py-1 text-[10px] tabular-nums tracking-widest">
                {active + 1}/{count}
              </span>
            </>
          )}
        </div>

        {/* mobile thumbnail rail */}
        {count > 1 && (
          <div className="md:hidden mt-3 flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {gallery.map((src, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                aria-label={labelFor(i)}
                className={`w-16 h-16 shrink-0 bg-muted overflow-hidden rounded-sm border-2 transition-all ${
                  i === active ? "border-bordeaux" : "border-transparent opacity-70"
                }`}
              >
                <img src={src} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
