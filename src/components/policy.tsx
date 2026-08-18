import { CANCELLATION_POLICY_FULL } from "@/lib/lead-time";
export const DAMAGE_POLICY: string[] = [
  "We understand that events happen — minor wear is expected and covered under normal use.",
  "Items returned with significant damage (bent stems, crushed structures, broken vessels, heavy staining, or missing components) will incur a damage fee of 50% of the rental price for the affected piece.",
  "Damage fees are assessed when the crate is inspected upon return to our studio. You will be notified within 48 hours if a fee applies.",
  "Lost or unreturned items are charged at 100% of the retail replacement value.",
  "We recommend storing your florals in a cool, dry place away from direct sunlight while in your care.",
];

export const LATE_RETURN_POLICY: string[] = [
  "Rentals must be shipped back within 3 days of your event date using the prepaid return label included with your order.",
  "Late returns that are not shipped within 5 days of the event date may incur an extended rental fee of up to 25% of the original rental price.",
  "If you need more time, you can purchase a rental extension at checkout before your order ships.",
];

export function PolicyList({ className = "" }: { className?: string }) {
  return (
    <ul className={`space-y-2 text-[13px] leading-relaxed text-muted-foreground ${className}`}>
      {CANCELLATION_POLICY_FULL.map((clause) => (
        <li key={clause} className="flex gap-2.5">
          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-bordeaux/60" />
          <span>{clause}</span>
        </li>
      ))}
    </ul>
  );
}

export function DamagePolicyList({ className = "" }: { className?: string }) {
  return (
    <div className={`space-y-5 text-[13px] leading-relaxed text-muted-foreground ${className}`}>
      <div>
        <p className="text-[10px] tracking-[0.22em] uppercase text-foreground mb-2">Damaged rentals</p>
        <ul className="space-y-2">
          {DAMAGE_POLICY.map((clause) => (
            <li key={clause} className="flex gap-2.5">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-bordeaux/60" />
              <span>{clause}</span>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="text-[10px] tracking-[0.22em] uppercase text-foreground mb-2">Returns &amp; late returns</p>
        <ul className="space-y-2">
          {LATE_RETURN_POLICY.map((clause) => (
            <li key={clause} className="flex gap-2.5">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-bordeaux/60" />
              <span>{clause}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** @deprecated — use the product page accordion tabs instead */
export function PolicyDisclosure({ className = "" }: { className?: string }) {
  return null;
}
