import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { CANCELLATION_POLICY, CANCELLATION_POLICY_FULL } from "@/lib/lead-time";

export function PolicyList({ className = "" }: { className?: string }) {
  return (
    <ul className={`space-y-2 text-[13px] leading-relaxed text-muted-foreground ${className}`}>
      {CANCELLATION_POLICY_FULL.map((clause) => (
        <li key={clause} className="flex gap-2.5">
          <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-bordeaux/60" />
          <span>{clause}</span>
        </li>
      ))}
    </ul>
  );
}

/** Short reassurance line with an expandable full policy. */
export function PolicyDisclosure({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`border-l-2 border-bordeaux/40 pl-3 ${className}`}>
      <p className="text-[12px] leading-relaxed text-muted-foreground">{CANCELLATION_POLICY}</p>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="mt-1.5 inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.16em] text-bordeaux hover:opacity-70 transition-opacity"
      >
        {open ? "Hide full policy" : "Read the full policy"}
        <ChevronDown className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="mt-3">
          <p className="text-[10px] tracking-[0.22em] uppercase text-muted-foreground">
            Changes &amp; cancellations
          </p>
          <PolicyList className="mt-2" />
        </div>
      )}
    </div>
  );
}
