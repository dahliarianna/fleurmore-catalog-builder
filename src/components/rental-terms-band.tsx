import { CalendarDays, Clock, Truck, Pencil } from "lucide-react";
import { RENTAL_TERMS } from "@/lib/rental-terms";

const ICONS = [Clock, Truck, Pencil];

/** Compact horizontal rental terms reassurance band for checkout. */
export function RentalTermsBand({ className = "" }: { className?: string }) {
  return (
    <section
      aria-label="Rental terms"
      className={`rounded-2xl border border-border bg-ivory/70 px-4 py-4 sm:px-6 sm:py-5 ${className}`}
    >
      <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
        {RENTAL_TERMS.map((block, index) => {
          const Icon = ICONS[index] ?? Clock;
          return (
            <div key={block.title} className="flex items-start gap-3 text-left">
              <div className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-blush/60 text-bordeaux">
                <Icon className="w-3.5 h-3.5" strokeWidth={1.8} />
              </div>
              <div className="min-w-0">
                <h2 className="serif text-sm text-bordeaux">{block.title}</h2>
                <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">
                  {block.body}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
