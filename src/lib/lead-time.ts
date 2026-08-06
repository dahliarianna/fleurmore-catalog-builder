// Lead-time + reserve messaging helpers.
// Pre-order production window is 8-10 weeks; we plan against the 10-week edge
// plus a 3-day shipping buffer so the "order by" date is always safe.

export const PREORDER_WEEKS_MAX = 10;
export const PREORDER_LEAD_DAYS = PREORDER_WEEKS_MAX * 7 + 3; // 73

const DAY = 86400000;

/** Parse an ISO "YYYY-MM-DD" string into a local Date at midnight. */
export function parseEventDate(d: string | null | undefined): Date | null {
  if (!d) return null;
  const [y, m, day] = d.split("-").map(Number);
  if (!y || !m || !day) return null;
  return new Date(y, m - 1, day);
}

function startOfToday(): Date {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate());
}

/** Latest date an order can be placed and still arrive before the event. */
export function orderByDate(eventDate: string | null | undefined): Date | null {
  const ev = parseEventDate(eventDate);
  if (!ev) return null;
  return new Date(ev.getTime() - PREORDER_LEAD_DAYS * DAY);
}

/** Whole days from today until the given date (negative if in the past). */
export function daysUntil(d: Date | null): number | null {
  if (!d) return null;
  return Math.round((d.getTime() - startOfToday().getTime()) / DAY);
}

export function formatShort(d: Date): string {
  return d.toLocaleDateString("en-US", { month: "long", day: "numeric" });
}

export function formatMonth(d: Date): string {
  return d.toLocaleDateString("en-US", { month: "long" });
}

export type CtaCopy = {
  rentLabel: string;
  buyLabel: string;
  /** Short label used in tight spaces such as the mobile sticky bar. */
  rentShort: string;
  buyShort: string;
  /** Supporting line rendered under the buttons. */
  line: string;
  /** Optional gentle urgency note. */
  urgency: string | null;
  /** True when the saved event date falls inside the production window. */
  tooSoon: boolean;
};

export function ctaCopy({
  shipsInstantly,
  eventDate,
}: {
  shipsInstantly: boolean;
  eventDate: string | null | undefined;
}): CtaCopy {
  if (shipsInstantly) {
    return {
      rentLabel: "Rent Now",
      buyLabel: "Buy Now",
      rentShort: "Rent",
      buyShort: "Buy",
      line: eventDate
        ? "In stock — arrives 2-5 days before your event date."
        : "In stock and ready to ship — arrives 2-5 days before your event date.",
      urgency: null,
      tooSoon: false,
    };
  }

  const base = {
    rentLabel: "Reserve to Rent",
    buyLabel: "Reserve to Buy",
    rentShort: "Reserve Rent",
    buyShort: "Reserve Buy",
  };

  const by = orderByDate(eventDate);
  if (!by) {
    return {
      ...base,
      line: "Made to order — 8-10 weeks in the studio. Add your event date to see your order-by deadline.",
      urgency: null,
      tooSoon: false,
    };
  }

  const ev = parseEventDate(eventDate)!;
  const left = daysUntil(by) ?? 0;

  if (left < 0) {
    return {
      ...base,
      line: `Your ${formatShort(ev)} date falls inside our 8-10 week production window.`,
      urgency: null,
      tooSoon: true,
    };
  }

  return {
    ...base,
    line: `Order by ${formatShort(by)} to guarantee arrival before your ${formatShort(ev)} event.`,
    urgency:
      left <= 21
        ? `Only ${left} ${left === 1 ? "day" : "days"} left to reserve for a ${formatMonth(ev)} date.`
        : null,
    tooSoon: false,
  };
}

export const CANCELLATION_POLICY =
  "Free date changes up to 14 days before shipping. Cancel anytime before that for a full refund.";
