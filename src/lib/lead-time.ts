// Lead-time + reserve messaging helpers.
// Made-to-order production window is ~6 weeks; the order deadline is 2 calendar
// months before the event so there is always a safe buffer for production + shipping.

export const PREORDER_WEEKS_MIN = 4;
export const PREORDER_WEEKS_MAX = 6;
export const PREORDER_WINDOW = `${PREORDER_WEEKS_MIN}-${PREORDER_WEEKS_MAX} weeks`;
/** Made-to-order: must order at least 2 months (60 days) before the event. */
export const PREORDER_LEAD_DAYS = 60;
/** Available-now items: must order at least 2 weeks (14 days) before the event. */
export const INSTANT_LEAD_DAYS = 14;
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

/** Latest date an available-now order can be placed (2 weeks before event). */
export function instantOrderByDate(eventDate: string | null | undefined): Date | null {
  const ev = parseEventDate(eventDate);
  if (!ev) return null;
  return new Date(ev.getTime() - INSTANT_LEAD_DAYS * DAY);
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
  /** Optional extra supporting line, used for bouquet rush-contact prompts. */
  secondaryLine: string | null;
  /** Optional gentle urgency note. */
  urgency: string | null;
  /** True when the saved event date falls inside the production window. */
  tooSoon: boolean;
};

export function ctaCopy({
  shipsInstantly,
  eventDate,
  giftBouquet = false,
}: {
  shipsInstantly: boolean;
  eventDate: string | null | undefined;
  /** Stocked gift bouquets buy straight through — no event date involved. */
  giftBouquet?: boolean;
}): CtaCopy {
  if (giftBouquet) {
    return {
      rentLabel: "Rent Now",
      buyLabel: "Buy Now",
      rentShort: "Rent",
      buyShort: "Buy",
      line: "Ships within 12-15 business days.",
      secondaryLine: "Need it sooner?",
      urgency: null,
      tooSoon: false,
    };
  }

  if (shipsInstantly) {
    const instantBy = instantOrderByDate(eventDate);
    const instantEv = parseEventDate(eventDate);
    return {
      rentLabel: "Rent Now",
      buyLabel: "Buy Now",
      rentShort: "Rent",
      buyShort: "Buy",
      line:
        instantBy && instantEv
          ? `Order by ${formatShort(instantBy)} to arrive in time for your ${formatShort(instantEv)} event.`
          : "In stock — arrives 2-5 days before your event date.",
      secondaryLine: null,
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
      line: "Made to order — select your event date to see your order deadline.",
      secondaryLine: null,
      urgency: null,
      tooSoon: false,
    };
  }

  const ev = parseEventDate(eventDate)!;
  const left = daysUntil(by) ?? 0;

  if (left < 0) {
    return {
      ...base,
      line: `This item needs 2 months to prepare — your ${formatShort(ev)} date is too soon for made-to-order. Contact us to check availability.`,
      secondaryLine: null,
      urgency: null,
      tooSoon: true,
    };
  }

  return {
    ...base,
    line: `Order by ${formatShort(by)} to arrive in time for your ${formatShort(ev)} event.`,
    secondaryLine: null,
    urgency:
      left <= 21
        ? `Only ${left} ${left === 1 ? "day" : "days"} left to reserve for a ${formatMonth(ev)} date.`
        : null,
    tooSoon: false,
  };
}

/** Tooltip copy for the rent / buy CTAs — keeps lead time off the imagery. */
export function ctaTooltip(
  shipsInstantly: boolean,
  kind: "rent" | "buy",
  giftBouquet = false,
): string {
  const verb = kind === "rent" ? "rental" : "purchase";
  if (giftBouquet) return `In stock — your ${verb} ships within 12-15 business days.`;
  return shipsInstantly
    ? `In stock — your ${verb} ships within 1-2 business days.`
    : `Made to order — ${PREORDER_WINDOW} lead time before your ${verb} ships.`;
}

/**
 * Availability label shown on cards, badges and sheets. It must always agree
 * with the shipping copy from ctaCopy(): stocked gift bouquets are in stock but
 * ship in 12-15 business days, so they never claim "Available now".
 */
export function stockLabel({
  shipsInstantly,
  giftBouquet = false,
}: {
  shipsInstantly: boolean;
  giftBouquet?: boolean;
}): string {
  if (giftBouquet) return "In stock, ships in 12-15 days";
  return shipsInstantly ? "Available now" : "Made to order";
}


export type DateWindow = { min: Date; max: Date };

/** Lead-time floor by product type: 60 days made-to-order, 14 days available-now. */
export function leadDaysFor(shipsInstantly: boolean): number {
  return shipsInstantly ? INSTANT_LEAD_DAYS : PREORDER_LEAD_DAYS;
}

/** Selectable event-date window. Pass minDays to tighten the floor per product type. */
export function eventDateWindow(minDays: number = INSTANT_LEAD_DAYS): DateWindow {
  const t = startOfToday();
  const min = new Date(t.getTime() + minDays * DAY);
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

export function validateEventDate(
  d: string | null | undefined,
  opts?: { shipsInstantly?: boolean },
): DateValidation {
  const ev = parseEventDate(d);
  if (!ev) return { ok: false, error: null, instantOnly: false, orderBy: null, note: null };
  // A product context tightens the floor: made-to-order pieces need 60 days,
  // available-now pieces keep the 2-week minimum. No context = 2-week floor.
  const contextual = opts?.shipsInstantly !== undefined;
  const madeToOrder = contextual && !opts!.shipsInstantly;
  const { min, max } = eventDateWindow(
    contextual ? leadDaysFor(opts!.shipsInstantly!) : INSTANT_LEAD_DAYS,
  );
  if (ev < min) {
    return {
      ok: false,
      error: madeToOrder
        ? `This piece is made to order — choose ${formatShort(min)} or later so it arrives in time.`
        : `We need at least 2 weeks to get flowers to you — choose ${formatShort(min)} or later.`,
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
  const instantBy = instantOrderByDate(d)!;
  if ((daysUntil(by) ?? 0) < 0) {
    return {
      ok: true,
      error: null,
      instantOnly: true,
      orderBy: instantBy,
      note: `Order by ${formatShort(instantBy)} to arrive in time for your event.`,
    };
  }
  return {
    ok: true,
    error: null,
    instantOnly: false,
    orderBy: by,
    note: `Order by ${formatShort(by)} to arrive in time for your event.`,
  };
}

export const CANCELLATION_POLICY =
  "Rental orders canceled more than 100 days before the event date receive a full refund; orders canceled within 100 days forfeit any amount paid toward the order. Purchase orders ship within 12–15 business days and cannot be canceled once shipped.";

/** Full Changes & Cancellations policy — single source of truth. */
export const CANCELLATION_POLICY_FULL: string[] = [
  "Rental orders canceled more than 100 days before the event date will receive a full refund of monies paid.",
  "Rental orders canceled within 100 days of the event date will forfeit any amount paid toward the order. To cancel within this window, contact us by phone or email.",
  "Purchase orders ship within 12–15 business days and cannot be canceled once shipped.",
  "Once an order has shipped, it cannot be canceled or refunded, but rental returns follow the standard return process outlined at checkout.",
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
