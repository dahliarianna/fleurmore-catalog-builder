// Rental terms — single source of truth for the checkout terms band and the
// optional extended-rental upgrade.

export const RENTAL_DAYS = 5;
export const EXTENSION_DAYS = 5;
export const EXTENDED_RENTAL_DAYS = RENTAL_DAYS + EXTENSION_DAYS; // 10
/** Fee for the extension, as a share of the rental subtotal. */
export const EXTENSION_RATE = 0.5;
export const EXTENSION_PERCENT_LABEL = `${Math.round(EXTENSION_RATE * 100)}%`;

/** Shopify "Extended Rental (+5 Days)" $1.00 variant — quantity = fee in dollars. */
export const EXTENSION_VARIANT_ID = "gid://shopify/ProductVariant/50068378648826";
export const EXTENSION_PRODUCT_HANDLE = "extended-rental-5-days";
export const EXTENSION_UNIT_PRICE = 1;

export const EXTENSION_LABEL = `Make my order a ${EXTENDED_RENTAL_DAYS} day extended rental`;
export const EXTENSION_SUMMARY_LABEL = `Extended rental (+${EXTENSION_DAYS} days)`;
export const EXTENSION_TOOLTIP =
  `Keep every rental piece for ${EXTENDED_RENTAL_DAYS} days instead of ${RENTAL_DAYS}. ` +
  `Your prepaid return label shifts ${EXTENSION_DAYS} days later, and the upgrade costs ` +
  `${EXTENSION_PERCENT_LABEL} of your rental subtotal.`;

/** Extended-rental fee for a rental subtotal, rounded to whole dollars. */
export function extendedRentalFee(rentalSubtotal: number): number {
  if (!rentalSubtotal || rentalSubtotal <= 0) return 0;
  return Math.round(rentalSubtotal * EXTENSION_RATE);
}

/** Quantity of the $1 extension variant that represents this fee. */
export function extensionLineQuantity(rentalSubtotal: number): number {
  return Math.max(0, Math.round(extendedRentalFee(rentalSubtotal) / EXTENSION_UNIT_PRICE));
}

export type TermsBlock = { title: string; body: string };

/** The three reassurance blocks shown at the top of checkout. */
export const RENTAL_TERMS: TermsBlock[] = [
  {
    title: "Rental Period",
    body: `All rental periods are for ${RENTAL_DAYS} days. For those who prefer a longer rental, we offer a ${EXTENDED_RENTAL_DAYS} day extended rental.`,
  },
  {
    title: "Order Arrival",
    body: "Shipments are scheduled to arrive 3 days before your event date. Orders are subject to ship 1-2 days prior to the estimated ship date.",
  },
  {
    title: "Order Edits",
    body: "Edits to an existing order can be made within your account up to 6 weeks prior to the event date or until your order ships.",
  },
];
