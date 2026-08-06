// Rental security deposit — single source of truth.
// Rentals are charged in full at checkout, plus a separate refundable damage
// deposit that is returned once the pieces come back in good condition.

export const DEPOSIT_RATE = 0.25;
export const DEPOSIT_RELEASE_DAYS = 5;
export const DEPOSIT_PERCENT_LABEL = `${Math.round(DEPOSIT_RATE * 100)}%`;

/** Refundable damage deposit for a rental subtotal, rounded to whole dollars. */
export function depositFor(rentalSubtotal: number): number {
  if (!rentalSubtotal || rentalSubtotal <= 0) return 0;
  return Math.round(rentalSubtotal * DEPOSIT_RATE);
}

export function formatMoney(n: number): string {
  return `$${n.toFixed(2)}`;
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
