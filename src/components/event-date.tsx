import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { CalendarDays, X } from "lucide-react";

const KEY = "fleurmore-event-date";

type Ctx = {
  date: string | null;
  setDate: (d: string | null) => void;
  open: boolean;
  setOpen: (o: boolean) => void;
  label: string;
};

const EventDateContext = createContext<Ctx | null>(null);

export function formatEventDate(d: string | null): string {
  if (!d) return "";
  const [y, m, day] = d.split("-").map(Number);
  if (!y || !m || !day) return "";
  return new Date(y, m - 1, day).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

export function EventDateProvider({ children }: { children: ReactNode }) {
  const [date, setDateState] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const v = localStorage.getItem(KEY);
      if (v) setDateState(v);
    } catch {
      /* ignore */
    }
  }, []);

  const setDate = useCallback((d: string | null) => {
    setDateState(d);
    try {
      if (d) localStorage.setItem(KEY, d);
      else localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  }, []);

  return (
    <EventDateContext.Provider value={{ date, setDate, open, setOpen, label: formatEventDate(date) }}>
      {children}
      <EventDateDialog />
    </EventDateContext.Provider>
  );
}

export function useEventDate() {
  const ctx = useContext(EventDateContext);
  if (!ctx) throw new Error("useEventDate must be used inside EventDateProvider");
  return ctx;
}

/** Header / inline trigger — mirrors the "Add Event Date" affordance. */
export function EventDateButton({ className = "", full = false }: { className?: string; full?: boolean }) {
  const { label, date, setOpen } = useEventDate();
  const short = date
    ? new Date(date + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })
    : "";
  return (
    <button
      onClick={() => setOpen(true)}
      aria-label={label ? `Event date ${label}` : "Add event date"}
      className={`inline-flex items-center justify-center gap-2 rounded-full border border-border px-3 py-1.5 text-[11px] tracking-[0.12em] uppercase whitespace-nowrap transition-colors hover:border-bordeaux hover:text-bordeaux ${
        full ? "w-full px-4 py-2.5 text-xs" : ""
      } ${className}`}
    >
      <CalendarDays className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
      {full ? (
        <span>{label || "Add event date"}</span>
      ) : (
        <>
          <span className="hidden md:inline">{label || "Add event date"}</span>
          <span className="md:hidden">{short || "Date"}</span>
        </>
      )}
    </button>
  );
}


function EventDateDialog() {
  const ctx = useContext(EventDateContext)!;
  const { open, setOpen, date, setDate } = ctx;
  const [draft, setDraft] = useState(date ?? "");

  useEffect(() => {
    if (open) setDraft(date ?? "");
  }, [open, date]);

  if (!open) return null;
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-foreground/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
      <div className="relative w-full max-w-md bg-card border border-border p-8 shadow-2xl">
        <button onClick={() => setOpen(false)} className="absolute top-4 right-4" aria-label="Close">
          <X className="w-4 h-4" />
        </button>
        <span className="text-[11px] tracking-[0.24em] uppercase text-bordeaux">Your wedding</span>
        <h2 className="serif text-3xl mt-3">Add your event date</h2>
        <p className="text-sm text-muted-foreground mt-3">
          We use your date to reserve rentals, schedule delivery two days before, and confirm return timing. Buying instead?
          We'll still ship to arrive ahead of the day.
        </p>
        <label className="block mt-6 text-[11px] tracking-[0.24em] uppercase text-muted-foreground">Event date</label>
        <input
          type="date"
          min={today}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className="mt-2 w-full border border-border bg-transparent px-4 py-3 text-sm focus:border-bordeaux outline-none"
        />
        <div className="mt-6 flex gap-3">
          <button
            disabled={!draft}
            onClick={() => { setDate(draft); setOpen(false); }}
            className="flex-1 bg-bordeaux text-primary-foreground px-6 py-3 text-xs uppercase tracking-widest disabled:opacity-40 hover:opacity-90 transition-opacity"
          >
            Save date
          </button>
          {date && (
            <button
              onClick={() => { setDate(null); setOpen(false); }}
              className="px-6 py-3 text-xs uppercase tracking-widest border border-border hover:bg-muted transition-colors"
            >
              Clear
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/** Product-page block: shows the chosen date or prompts for one before rent/buy. */
export function EventDatePicker() {
  const { label, setOpen } = useEventDate();
  return (
    <button
      onClick={() => setOpen(true)}
      className="w-full rounded-lg border border-border bg-ivory/60 px-4 py-3 flex items-center justify-between gap-3 text-left hover:border-bordeaux transition-colors"
    >
      <span className="flex items-center gap-3 min-w-0">
        <CalendarDays className="w-4 h-4 text-bordeaux shrink-0" strokeWidth={1.5} />
        <span className="min-w-0">
          <span className="block text-[10px] tracking-[0.18em] uppercase text-muted-foreground">Event date</span>
          <span className="block text-sm truncate">{label || "Add your event date"}</span>
        </span>
      </span>
      <span className="shrink-0 text-[10px] uppercase tracking-[0.18em] text-bordeaux">{label ? "Change" : "Add"}</span>
    </button>
  );
}
