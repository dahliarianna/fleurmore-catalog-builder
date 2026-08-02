import { useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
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
  const [open, setOpen] = useState(false);
  const active = selected.length;
  const label = active === 0
    ? "Color"
    : active === 1
      ? colorFamilies.find((f) => f.key === selected[0])?.label ?? "Color"
      : `${active} colors`;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-2 border border-border bg-transparent px-4 py-2.5 text-xs uppercase tracking-widest hover:border-bordeaux transition-colors"
        >
          <span className={active ? "text-bordeaux" : "text-muted-foreground"}>{label}</span>
          {active > 0 && (
            <span className="flex -space-x-1">
              {selected.slice(0, 4).map((k) => {
                const fam = colorFamilies.find((f) => f.key === k);
                if (!fam) return null;
                return (
                  <span key={k} className="w-3 h-3 rounded-full ring-1 ring-border" style={{ backgroundColor: fam.swatches[1] ?? fam.swatches[0] }} />
                );
              })}
            </span>
          )}
          <ChevronDown className={`w-3.5 h-3.5 ${active ? "text-bordeaux" : "text-muted-foreground"} transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72 p-3">
        <div className="flex items-center justify-between px-1 pb-2 mb-1 border-b border-border">
          <span className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Filter by color</span>
          {active > 0 && (
            <button
              type="button"
              onClick={() => selected.forEach(onToggle)}
              className="text-[11px] uppercase tracking-widest underline underline-offset-4 text-muted-foreground hover:text-foreground"
            >
              Clear
            </button>
          )}
        </div>
        <div className="max-h-72 overflow-y-auto py-1">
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
                className="w-full flex items-center gap-3 rounded-sm px-2 py-2 text-sm hover:bg-muted/50 transition-colors text-left"
              >
                <span className={`flex h-4 w-4 items-center justify-center rounded-full border ${on ? "border-bordeaux bg-bordeaux" : "border-border"}`}>
                  {on && <Check className="w-2.5 h-2.5 text-primary-foreground" />}
                </span>
                <span className="flex -space-x-1">
                  {f.swatches.slice(0, 3).map((s) => (
                    <span key={s} className="w-3 h-3 rounded-full ring-1 ring-border" style={{ backgroundColor: s }} />
                  ))}
                </span>
                <span className={on ? "text-foreground font-medium" : "text-foreground"}>{f.label}</span>
                {typeof n === "number" && <span className="ml-auto text-xs text-muted-foreground">{n}</span>}
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
