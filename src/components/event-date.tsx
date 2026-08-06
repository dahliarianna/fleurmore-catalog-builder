import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { eventDateWindow, validateEventDate, PREORDER_WINDOW } from "@/lib/lead-time";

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


const DOW = ["S", "M", "T", "W", "T", "F", "S"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

const iso = (y: number, m: number, d: number) =>
  `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

/** Reusable month grid used by the date dialog and the add-to-cart flow. */
export function EventCalendar({ value, onChange }: { value: string; onChange: (d: string) => void }) {
  const today = new Date();
  const { min, max } = eventDateWindow();
  const minIso = iso(min.getFullYear(), min.getMonth(), min.getDate());
  const maxIso = iso(max.getFullYear(), max.getMonth(), max.getDate());
  const todayIso = iso(today.getFullYear(), today.getMonth(), today.getDate());
  const base = value ? new Date(value + "T00:00:00") : min;
  const [view, setView] = useState({ y: base.getFullYear(), m: base.getMonth() });

  const firstDow = new Date(view.y, view.m, 1).getDay();
  const daysInMonth = new Date(view.y, view.m + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: firstDow }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const monthKey = (y: number, m: number) => y * 12 + m;
  const canPrev = monthKey(view.y, view.m) > monthKey(min.getFullYear(), min.getMonth());
  const canNext = monthKey(view.y, view.m) < monthKey(max.getFullYear(), max.getMonth());
  const shift = (delta: number) => {
    if (delta < 0 ? !canPrev : !canNext) return;
    const d = new Date(view.y, view.m + delta, 1);
    setView({ y: d.getFullYear(), m: d.getMonth() });
  };

  return (
    <>
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => shift(-1)} disabled={!canPrev} className="w-9 h-9 grid place-items-center rounded-full border border-border hover:border-bordeaux hover:text-bordeaux disabled:opacity-30 disabled:hover:border-border disabled:hover:text-foreground transition-colors" aria-label="Previous month">
          <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
        </button>
        <span className="serif text-lg">{MONTHS[view.m]} {view.y}</span>
        <button type="button" onClick={() => shift(1)} disabled={!canNext} className="w-9 h-9 grid place-items-center rounded-full border border-border hover:border-bordeaux hover:text-bordeaux disabled:opacity-30 disabled:hover:border-border disabled:hover:text-foreground transition-colors" aria-label="Next month">
          <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>

      <div className="mt-5 grid grid-cols-7 gap-1 text-center">
        {DOW.map((d, i) => (
          <span key={i} className="text-[10px] tracking-[0.14em] uppercase text-muted-foreground pb-2">{d}</span>
        ))}
        {cells.map((d, i) => {
          if (d === null) return <span key={`e${i}`} />;
          const val = iso(view.y, view.m, d);
          const past = val < minIso || val > maxIso;
          const selected = val === value;
          const isToday = val === todayIso;
          return (
            <button
              key={val}
              type="button"
              disabled={past}
              onClick={() => onChange(val)}
              aria-label={val}
              aria-pressed={selected}
              className={`relative aspect-square grid place-items-center rounded-full text-[13px] tabular-nums transition-all duration-200
                ${past ? "text-muted-foreground/35 cursor-not-allowed" : "hover:bg-blush/50"}
                ${selected ? "bg-bordeaux text-primary-foreground shadow-md scale-[1.04] hover:bg-bordeaux" : ""}`}
            >
              {d}
              {isToday && !selected && <span className="absolute bottom-1.5 w-1 h-1 rounded-full bg-bordeaux" />}
            </button>
          );
        })}
      </div>
    </>
  );
}

function EventDateDialog() {
  const ctx = useContext(EventDateContext)!;
  const { open, setOpen, date, setDate } = ctx;
  const [draft, setDraft] = useState(date ?? "");

  useEffect(() => {
    if (open) setDraft(date ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, date]);

  const draftCheck = validateEventDate(draft || null);

  if (!open) return null;


  return (
    <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center sm:p-4">
      <div className="absolute inset-0 bg-foreground/50 backdrop-blur-md" onClick={() => setOpen(false)} />
      <div className="relative w-full sm:max-w-[26rem] max-h-[92vh] overflow-y-auto bg-card border border-border rounded-t-3xl sm:rounded-2xl shadow-2xl">
        <div className="relative px-6 pt-7 pb-6 sm:px-8 bg-gradient-to-b from-ivory to-card border-b border-border">
          <button onClick={() => setOpen(false)} className="absolute top-5 right-5 w-8 h-8 grid place-items-center rounded-full hover:bg-muted transition-colors" aria-label="Close">
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
          <span className="text-[10px] tracking-[0.28em] uppercase text-bordeaux">Your wedding</span>
          <h2 className="serif text-3xl mt-2 leading-tight">Choose your date</h2>
          <p className="text-[13px] text-muted-foreground mt-2 leading-relaxed pr-6">
            Rentals arrive two days early and return the week after. Buying? We ship well ahead of the day.
          </p>
        </div>

        <div className="px-5 pt-5 sm:px-8">
          <div className="flex items-center justify-between">
            <button onClick={() => shift(-1)} disabled={!canPrev} className="w-9 h-9 grid place-items-center rounded-full border border-border hover:border-bordeaux hover:text-bordeaux disabled:opacity-30 disabled:hover:border-border disabled:hover:text-foreground transition-colors" aria-label="Previous month">
              <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <span className="serif text-lg">{MONTHS[view.m]} {view.y}</span>
            <button onClick={() => shift(1)} disabled={!canNext} className="w-9 h-9 grid place-items-center rounded-full border border-border hover:border-bordeaux hover:text-bordeaux disabled:opacity-30 disabled:hover:border-border disabled:hover:text-foreground transition-colors" aria-label="Next month">
              <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          <div className="mt-5 grid grid-cols-7 gap-1 text-center">
            {DOW.map((d, i) => (
              <span key={i} className="text-[10px] tracking-[0.14em] uppercase text-muted-foreground pb-2">{d}</span>
            ))}
            {cells.map((d, i) => {
              if (d === null) return <span key={`e${i}`} />;
              const val = iso(view.y, view.m, d);
              const past = val < minIso || val > maxIso;
              const selected = val === draft;
              const isToday = val === todayIso;
              return (
                <button
                  key={val}
                  disabled={past}
                  onClick={() => setDraft(val)}
                  aria-label={val}
                  aria-pressed={selected}
                  className={`relative aspect-square grid place-items-center rounded-full text-[13px] tabular-nums transition-all duration-200
                    ${past ? "text-muted-foreground/35 cursor-not-allowed" : "hover:bg-blush/50"}
                    ${selected ? "bg-bordeaux text-primary-foreground shadow-md scale-[1.04] hover:bg-bordeaux" : ""}`}
                >
                  {d}
                  {isToday && !selected && <span className="absolute bottom-1.5 w-1 h-1 rounded-full bg-bordeaux" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="sticky bottom-0 mt-6 px-5 sm:px-8 pb-6 pt-4 bg-card border-t border-border">
          <p className="text-center text-[11px] tracking-[0.16em] uppercase text-muted-foreground min-h-[1rem]">
            {draft ? formatEventDate(draft) : "No date selected"}
          </p>
          {draftCheck.note && (
            <p className={`mt-2 text-center text-[12px] leading-relaxed ${draftCheck.instantOnly ? "text-bordeaux" : "text-muted-foreground"}`}>
              {draftCheck.note}
            </p>
          )}
          {!draft && (
            <p className="mt-2 text-center text-[12px] text-muted-foreground">
              Made-to-order pieces need {PREORDER_WINDOW} in the studio.
            </p>
          )}
          <div className="mt-3 flex gap-3">
            <button
              disabled={!draft || !draftCheck.ok}
              onClick={() => { setDate(draft); setOpen(false); }}
              className="flex-1 rounded-full bg-gradient-to-r from-bordeaux to-primary text-primary-foreground px-6 py-3.5 text-xs uppercase tracking-widest shadow-sm hover:shadow-lg hover:brightness-110 active:scale-[0.98] disabled:opacity-40 disabled:shadow-none transition-all duration-300"
            >
              Save date
            </button>
            {date && (
              <button
                onClick={() => { setDate(null); setOpen(false); }}
                className="rounded-full px-6 py-3.5 text-xs uppercase tracking-widest border border-border hover:border-bordeaux hover:text-bordeaux transition-colors"
              >
                Clear
              </button>
            )}
          </div>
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
