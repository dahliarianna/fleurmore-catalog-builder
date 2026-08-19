import { CANCELLATION_POLICY_FULL } from "@/lib/lead-time";

export const DAMAGE_POLICY: string[] = [
  "Every rental includes built-in coverage for ordinary wear and tear — things like a broken flower, damaged petals, minor stains, or other natural signs of use.",
  "You are accountable for damage that exceeds normal wear and tear. This includes disassembling arrangements, burns, excessive staining, water damage, fire damage, or other preventable harm.",
  "If a piece is returned with damage beyond ordinary wear and tear, you will be charged 50% of the rental price for that specific item.",
];

export const LATE_RETURN_POLICY: string[] = [
  "All rentals are for five days, beginning three days before your event date and ending the next business day after your event.",
  "Return your order to any FedEx location on the next business day after your event to avoid late fees.",
  "A $25 per day late fee applies to orders not initiated on the return date.",
  "Any item not returned within your order will be charged at 150% of its retail value as an unreturned-item fee.",
];

export const PURCHASE_RETURN_POLICY: string[] = [
  "Purchased goods may be returned within 7 days of delivery for a refund.",
  "Email support@fleurmore.com to start a return or exchange within 7 days of delivery.",
  "Items must be returned in their original packaging, in new, unused condition.",
  "Refunds are issued to the original payment method, less the original shipping cost.",
  "A return label is provided; you are responsible for the return shipping cost ($15).",
  "Eligible purchase goods include bridal bouquet purchases, loose stems, and cake clusters. Toss bouquets are not eligible for return.",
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

export function PurchaseReturnPolicyList({ className = "" }: { className?: string }) {
  return (
    <ul className={`space-y-2 text-[13px] leading-relaxed text-muted-foreground ${className}`}>
      {PURCHASE_RETURN_POLICY.map((clause) => (
        <li key={clause} className="flex gap-2.5">
          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-bordeaux/60" />
          <span>{clause}</span>
        </li>
      ))}
    </ul>
  );
}

/** @deprecated — use the product page accordion tabs instead */
export function PolicyDisclosure({ className = "" }: { className?: string }) {
  return null;
}
