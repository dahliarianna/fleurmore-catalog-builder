import { RENTAL_TERMS } from "@/lib/rental-terms";

/** Three-column rental terms reassurance band. */
export function RentalTermsBand({ className = "" }: { className?: string }) {
  return (
    <section
      aria-label="Rental terms"
      className={`rounded-2xl border border-border bg-ivory/70 px-6 py-8 ${className}`}
    >
      <div className="grid gap-8 sm:grid-cols-3 sm:gap-6">
        {RENTAL_TERMS.map((block) => (
          <div key={block.title} className="text-center">
            <h2 className="serif text-xl text-bordeaux">{block.title}</h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
              {block.body}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
