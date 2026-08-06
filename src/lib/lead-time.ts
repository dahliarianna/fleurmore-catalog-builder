// Lead-time + reserve messaging helpers.
// Pre-order production window is 4-6 weeks; we plan against the 6-week edge
// plus a 3-day shipping buffer so the "order by" date is always safe.

export const PREORDER_WEEKS_MIN = 4;
export const PREORDER_WEEKS_MAX = 6;
export const PREORDER_WINDOW = `${PREORDER_WEEKS_MIN}-${PREORDER_WEEKS_MAX} weeks`;
export const PREORDER_LEAD_DAYS = PREORDER_WEEKS_MAX * 7 + 3; // 45
/** In-stock items still need a few days in transit. */
export const INSTANT_LEAD_DAYS = 5;
/** How far ahead an event date may be booked. */
export const MAX_MONTHS_AHEAD = 18;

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
      line: "Made to order — 4-6 weeks in the studio. Add your event date to see your order-by deadline.",
      urgency: null,
      tooSoon: false,
    };
  }

  const ev = parseEventDate(eventDate)!;
  const left = daysUntil(by) ?? 0;

  if (left < 0) {
    return {
      ...base,
      line: `Your ${formatShort(ev)} date falls inside our 4-6 week production window.`,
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

/** Tooltip copy for the rent / buy CTAs — keeps lead time off the imagery. */
export function ctaTooltip(shipsInstantly: boolean, kind: "rent" | "buy"): string {
  const verb = kind === "rent" ? "rental" : "purchase";
  return shipsInstantly
    ? `In stock — your ${verb} ships within 1-2 business days.`
    : `Made to order — ${PREORDER_WINDOW} in the studio before your ${verb} ships.`;
}

export type DateWindow = { min: Date; max: Date };

/** Selectable event-date window: earliest realistic ship-and-arrive date onward. */
export function eventDateWindow(): DateWindow {
  const t = startOfToday();
  const min = new Date(t.getTime() + INSTANT_LEAD_DAYS * DAY);
  const max = new Date(t.getFullYear(), t.getMonth() + MAX_MONTHS_AHEAD, t.getDate());
  return { min, max };
}

export type DateValidation = {
  ok: boolean;
  /** Reason the date is unusable, when ok is false. */
  error: string | null;
  /** True when the date works for in-stock items but not made-to-order. */
  instantOnly: boolean;
  orderBy: Date | null;
  note: string | null;
};

export function validateEventDate(d: string | null | undefined): DateValidation {
  const ev = parseEventDate(d);
  if (!ev) return { ok: false, error: null, instantOnly: false, orderBy: null, note: null };
  const { min, max } = eventDateWindow();
  if (ev < min) {
    return {
      ok: false,
      error: `We need at least ${INSTANT_LEAD_DAYS} days to get flowers to you — choose ${formatShort(min)} or later.`,
      instantOnly: false,
      orderBy: null,
      note: null,
    };
  }
  if (ev > max) {
    return {
      ok: false,
      error: `We book up to ${MAX_MONTHS_AHEAD} months ahead — choose ${formatShort(max)} or earlier.`,
      instantOnly: false,
      orderBy: null,
      note: null,
    };
  }
  const by = orderByDate(d)!;
  if ((daysUntil(by) ?? 0) < 0) {
    return {
      ok: true,
      error: null,
      instantOnly: true,
      orderBy: null,
      note: `Inside our ${PREORDER_WINDOW} studio window — shop "Ships instantly" pieces for this date.`,
    };
  }
  return {
    ok: true,
    error: null,
    instantOnly: false,
    orderBy: by,
    note: `Order by ${formatShort(by)} to guarantee arrival before your event.`,
  };
}

export const CANCELLATION_POLICY =
  "Free date changes up to 14 days before shipping. Cancel anytime before that for a full refund.";

/** Full Changes & Cancellations policy — single source of truth. */
export const CANCELLATION_POLICY_FULL: string[] = [
  "Event dates can be changed at no charge up to 14 days before your scheduled ship date.",
  "Orders may be canceled for a full refund up to 14 days before shipping.",
  "Cancellations within 14 days of shipping are eligible for store credit only, since production and preparation are already underway.",
  "Once an order has shipped, it cannot be canceled or refunded, but rental returns follow the standard return process outlined at checkout.",
  "Rentals are charged in full at checkout plus a separate 25% refundable damage deposit, refunded within 5 business days of the crate scanning back into the studio in good condition.",

];

export type TimelineDates = {
  orderBy: Date | null;
  productionStart: Date | null;
  productionEnd: Date | null;
  shipEarliest: Date | null;
  shipLatest: Date | null;
  returnBy: Date | null;
};

/** Estimated per-stage dates derived from a saved event date. */
export function orderTimeline(eventDate: string | null | undefined): TimelineDates {
  const ev = parseEventDate(eventDate);
  if (!ev) {
    return {
      orderBy: null,
      productionStart: null,
      productionEnd: null,
      shipEarliest: null,
      shipLatest: null,
      returnBy: null,
    };
  }
  const t = ev.getTime();
  const by = new Date(t - PREORDER_LEAD_DAYS * DAY);
  const today = startOfToday();
  return {
    orderBy: by,
    productionStart: new Date(Math.max(by.getTime(), today.getTime())),
    productionEnd: new Date(t - 6 * DAY),
    shipEarliest: new Date(t - 5 * DAY),
    shipLatest: new Date(t - 2 * DAY),
    returnBy: new Date(t + 3 * DAY),
  };
}
