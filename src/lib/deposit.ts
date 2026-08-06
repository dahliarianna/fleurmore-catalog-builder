// Rental security deposit — single source of truth.
// Rentals are charged in full at checkout, plus a separate refundable damage
// deposit that is returned once the pieces come back in good condition.

export const DEPOSIT_RATE = 0.25;
export const DEPOSIT_RELEASE_DAYS = 5;
export const DEPOSIT_PERCENT_LABEL = `${Math.round(DEPOSIT_RATE * 100)}%`;

/**
 * Shopify "Refundable Damage Deposit" product — a $1.00 variant added to the
 * cart with quantity equal to the deposit in whole dollars.
 */
export const DEPOSIT_VARIANT_ID = "gid://shopify/ProductVariant/49992304656634";
export const DEPOSIT_PRODUCT_HANDLE = "refundable-damage-deposit";
export const DEPOSIT_UNIT_PRICE = 1;

/** Order tags that drive the deposit lifecycle in Shopify. */
export const DEPOSIT_TAGS = {
  held: "deposit-held",
  returned: "returned",
  released: "deposit-released",
  deducted: "deposit-deducted",
} as const;

/** Refundable damage deposit for a rental subtotal, rounded to whole dollars. */
export function depositFor(rentalSubtotal: number): number {
  if (!rentalSubtotal || rentalSubtotal <= 0) return 0;
  return Math.round(rentalSubtotal * DEPOSIT_RATE);
}

/** Quantity of the $1 deposit variant that represents this rental subtotal. */
export function depositLineQuantity(rentalSubtotal: number): number {
  return Math.max(0, Math.round(depositFor(rentalSubtotal) / DEPOSIT_UNIT_PRICE));
}

export function formatMoney(n: number): string {
  return `$${n.toFixed(2)}`;
}

/** Add N business days (Mon-Fri) to a date. */
export function addBusinessDays(from: Date, days: number): Date {
  const d = new Date(from.getTime());
  let added = 0;
  while (added < days) {
    d.setDate(d.getDate() + 1);
    const day = d.getDay();
    if (day !== 0 && day !== 6) added += 1;
  }
  return d;
}

/** Expected deposit release date, given the day the crate comes back. */
export function depositReleaseDate(returnedOn: Date | null | undefined): Date | null {
  if (!returnedOn) return null;
  return addBusinessDays(returnedOn, DEPOSIT_RELEASE_DAYS);
}

/** Canonical one-liner shown beside the rent CTA and in the cart. */
export function depositLine(rentalSubtotal?: number): string {
  const amount =
    rentalSubtotal && rentalSubtotal > 0 ? ` ($${depositFor(rentalSubtotal)})` : "";
  return `Full rental fee at checkout + ${DEPOSIT_PERCENT_LABEL} refundable damage deposit${amount}, released within ${DEPOSIT_RELEASE_DAYS} business days of return.`;
}

export const DEPOSIT_POLICY: string[] = [
  `Rentals are charged in full at checkout, plus a separate ${DEPOSIT_PERCENT_LABEL} refundable damage deposit.`,
  `The deposit is refunded in full within ${DEPOSIT_RELEASE_DAYS} business days of your crate scanning back into the studio in good condition.`,
  "Normal wedding wear is expected and never deducted; only missing pieces or damage beyond repair are charged against the deposit.",
  "Purchases carry no deposit — the full price is charged once and the piece is yours.",
];

export const DEPOSIT_EXPLAINER =
  `Your rental fee is charged in full today. The ${DEPOSIT_PERCENT_LABEL} damage deposit is held against the rental only — it is refunded within ${DEPOSIT_RELEASE_DAYS} business days of the crate scanning back into the studio. Normal wedding wear is expected and never charged.`;

export type DepositStateKey =
  | "none"
  | "held"
  | "awaiting-return"
  | "releasing"
  | "released"
  | "deducted";

export type DepositState = {
  key: DepositStateKey;
  label: string;
  detail: string;
  /** Index of the active step in the four-step deposit track. */
  step: number;
  releaseDate: Date | null;
};

export const DEPOSIT_STEPS = ["Held", "Awaiting return", "Releasing", "Released"] as const;

/**
 * Resolve the deposit state from the customer's return-by date plus any
 * Shopify order tags the studio has applied. Tags always win over dates.
 */
export function depositState(input: {
  amount: number;
  returnBy?: Date | null;
  tags?: readonly string[];
  now?: Date;
}): DepositState {
  const { amount, returnBy = null, tags = [], now = new Date() } = input;
  const tagSet = new Set(tags.map((t) => t.toLowerCase().trim()));

  if (amount <= 0) {
    return {
      key: "none",
      label: "No deposit",
      detail: "This order has no rental pieces, so no damage deposit was collected.",
      step: -1,
      releaseDate: null,
    };
  }

  if (tagSet.has(DEPOSIT_TAGS.deducted)) {
    return {
      key: "deducted",
      label: "Deposit adjusted",
      detail:
        "Part of your deposit was applied to a missing or damaged piece. The studio emailed you an itemised note, and any remaining balance was refunded.",
      step: 3,
      releaseDate: null,
    };
  }

  if (tagSet.has(DEPOSIT_TAGS.released)) {
    return {
      key: "released",
      label: "Deposit released",
      detail: `Your full ${formatMoney(amount)} deposit has been refunded to your original payment method. Banks post it within 1-3 business days.`,
      step: 3,
      releaseDate: null,
    };
  }

  if (tagSet.has(DEPOSIT_TAGS.returned)) {
    const release = depositReleaseDate(now);
    return {
      key: "releasing",
      label: "Releasing",
      detail: `Your crate is back and checked in. The ${formatMoney(amount)} deposit refunds within ${DEPOSIT_RELEASE_DAYS} business days.`,
      step: 2,
      releaseDate: release,
    };
  }

  if (!returnBy) {
    return {
      key: "held",
      label: "Held",
      detail: `${formatMoney(amount)} is held as a refundable damage deposit. Add your event date to see when it is scheduled to release.`,
      step: 0,
      releaseDate: null,
    };
  }

  const release = depositReleaseDate(returnBy);
  if (now < returnBy) {
    return {
      key: "awaiting-return",
      label: "Awaiting return",
      detail: `${formatMoney(amount)} stays on hold until your crate is scanned back in. Drop it with the prepaid label by your return date.`,
      step: 1,
      releaseDate: release,
    };
  }

  if (release && now < release) {
    return {
      key: "releasing",
      label: "Releasing",
      detail: `Your return window has closed. The ${formatMoney(amount)} deposit refunds within ${DEPOSIT_RELEASE_DAYS} business days of check-in.`,
      step: 2,
      releaseDate: release,
    };
  }

  return {
    key: "released",
    label: "Deposit released",
    detail: `Your ${formatMoney(amount)} deposit has been refunded to your original payment method. Banks post it within 1-3 business days.`,
    step: 3,
    releaseDate: release,
  };
}
