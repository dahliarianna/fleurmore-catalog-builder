import { colorFamilies } from "@/lib/colors";

export function ColorFilter({
  selected,
  onToggle,
  counts,
}: {
  selected: string[];
  onToggle: (key: string) => void;
  counts?: Record<string, number>;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground mr-1">Color</span>
      {colorFamilies.map((f) => {
        const on = selected.includes(f.key);
        const n = counts?.[f.key];
        if (counts && n === 0) return null;
        return (
          <button
            key={f.key}
            type="button"
            onClick={() => onToggle(f.key)}
            aria-pressed={on}
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] uppercase tracking-widest transition-colors ${
              on ? "border-bordeaux text-bordeaux bg-bordeaux/5" : "border-border text-muted-foreground hover:border-primary hover:text-foreground"
            }`}
          >
            <span className="flex -space-x-1">
              {f.swatches.slice(0, 3).map((s) => (
                <span key={s} className="w-3 h-3 rounded-full ring-1 ring-border" style={{ backgroundColor: s }} />
              ))}
            </span>
            {f.label}
            {typeof n === "number" && <span className="opacity-60">{n}</span>}
          </button>
        );
      })}
      {selected.length > 0 && (
        <button
          type="button"
          onClick={() => selected.forEach(onToggle)}
          className="text-[11px] uppercase tracking-widest underline underline-offset-4 text-muted-foreground hover:text-foreground"
        >
          Clear
        </button>
      )}
    </div>
  );
}
