// Rental terms — single source of truth for the checkout terms band and the
// optional extended-rental upgrade.

export const RENTAL_DAYS = 5;
export const EXTENSION_DAYS = 5;
export const EXTENDED_RENTAL_DAYS = RENTAL_DAYS + EXTENSION_DAYS; // 10
/** Fee for the extension, as a share of the rental subtotal. */
export const EXTENSION_RATE = 0.5;
export const EXTENSION_PERCENT_LABEL = `${Math.round(EXTENSION_RATE * 100)}%`;

export const EXTENSION_PRODUCT_HANDLE = "extended-rental-5-days";

/**
 * Fixed-price "Extended Rental (+5 Days)" variants in Shopify, so the upgrade
 * always checks out as ONE line item at quantity 1 instead of stacking N x $1.
 * $5 steps up to $200, then $10 steps to $400. The fee is rounded UP to the
 * next available tier, which is also the amount the storefront displays.
 */
export const EXTENSION_TIERS: Array<[number, string]> = [
  [5, "gid://shopify/ProductVariant/50224491954426"],
  [10, "gid://shopify/ProductVariant/50224491987194"],
  [15, "gid://shopify/ProductVariant/50224492019962"],
  [20, "gid://shopify/ProductVariant/50224492085498"],
  [25, "gid://shopify/ProductVariant/50224492118266"],
  [30, "gid://shopify/ProductVariant/50224492151034"],
  [35, "gid://shopify/ProductVariant/50224492216570"],
  [40, "gid://shopify/ProductVariant/50224492249338"],
  [45, "gid://shopify/ProductVariant/50224492282106"],
  [50, "gid://shopify/ProductVariant/50224492314874"],
  [55, "gid://shopify/ProductVariant/50224492380410"],
  [60, "gid://shopify/ProductVariant/50224492413178"],
  [65, "gid://shopify/ProductVariant/50224492445946"],
  [70, "gid://shopify/ProductVariant/50224492478714"],
  [75, "gid://shopify/ProductVariant/50224492544250"],
  [80, "gid://shopify/ProductVariant/50224492577018"],
  [85, "gid://shopify/ProductVariant/50224492609786"],
  [90, "gid://shopify/ProductVariant/50224492642554"],
  [95, "gid://shopify/ProductVariant/50224492708090"],
  [100, "gid://shopify/ProductVariant/50224492740858"],
  [105, "gid://shopify/ProductVariant/50224493920506"],
  [110, "gid://shopify/ProductVariant/50224493986042"],
  [115, "gid://shopify/ProductVariant/50224494018810"],
  [120, "gid://shopify/ProductVariant/50224494051578"],
  [125, "gid://shopify/ProductVariant/50224494084346"],
  [130, "gid://shopify/ProductVariant/50224494149882"],
  [135, "gid://shopify/ProductVariant/50224494182650"],
  [140, "gid://shopify/ProductVariant/50224494215418"],
  [145, "gid://shopify/ProductVariant/50224494248186"],
  [150, "gid://shopify/ProductVariant/50224494313722"],
  [155, "gid://shopify/ProductVariant/50224494346490"],
  [160, "gid://shopify/ProductVariant/50224494379258"],
  [165, "gid://shopify/ProductVariant/50224494412026"],
  [170, "gid://shopify/ProductVariant/50224494477562"],
  [175, "gid://shopify/ProductVariant/50224494510330"],
  [180, "gid://shopify/ProductVariant/50224494575866"],
  [185, "gid://shopify/ProductVariant/50224494608634"],
  [190, "gid://shopify/ProductVariant/50224494641402"],
  [195, "gid://shopify/ProductVariant/50224494674170"],
  [200, "gid://shopify/ProductVariant/50224494739706"],
  [210, "gid://shopify/ProductVariant/50224497524986"],
  [220, "gid://shopify/ProductVariant/50224497557754"],
  [230, "gid://shopify/ProductVariant/50224497623290"],
  [240, "gid://shopify/ProductVariant/50224497656058"],
  [250, "gid://shopify/ProductVariant/50224497688826"],
  [260, "gid://shopify/ProductVariant/50224497721594"],
  [270, "gid://shopify/ProductVariant/50224497787130"],
  [280, "gid://shopify/ProductVariant/50224497819898"],
  [290, "gid://shopify/ProductVariant/50224497852666"],
  [300, "gid://shopify/ProductVariant/50224497918202"],
  [310, "gid://shopify/ProductVariant/50224497950970"],
  [320, "gid://shopify/ProductVariant/50224497983738"],
  [330, "gid://shopify/ProductVariant/50224498049274"],
  [340, "gid://shopify/ProductVariant/50224498082042"],
  [350, "gid://shopify/ProductVariant/50224498114810"],
  [360, "gid://shopify/ProductVariant/50224498180346"],
  [370, "gid://shopify/ProductVariant/50224498213114"],
  [380, "gid://shopify/ProductVariant/50224498245882"],
  [390, "gid://shopify/ProductVariant/50224498311418"],
  [400, "gid://shopify/ProductVariant/50224498344186"],
];

/** Legacy $1.00 variant, kept only as a fallback above the highest tier. */
export const EXTENSION_UNIT_VARIANT_ID = "gid://shopify/ProductVariant/50068378648826";
export const EXTENSION_UNIT_PRICE = 1;

/** Fee rounding granularity — must match the tier table above. */
const EXTENSION_STEP = 5;

export const EXTENSION_LABEL = `Make my order a ${EXTENDED_RENTAL_DAYS} day extended rental`;
export const EXTENSION_SUMMARY_LABEL = `Extended rental (+${EXTENSION_DAYS} days)`;
export const EXTENSION_TOOLTIP =
  `Keep every rental piece for ${EXTENDED_RENTAL_DAYS} days instead of ${RENTAL_DAYS}. ` +
  `Your prepaid return label shifts ${EXTENSION_DAYS} days later, and the upgrade costs ` +
  `${EXTENSION_PERCENT_LABEL} of your rental subtotal.`;

/**
 * Extended-rental fee for a rental subtotal: 50% of it, rounded up to the next
 * $5 so it lands exactly on a fixed-price Shopify variant. This is both the
 * amount shown on the storefront and the amount charged at checkout.
 */
export function extendedRentalFee(rentalSubtotal: number): number {
  if (!rentalSubtotal || rentalSubtotal <= 0) return 0;
  const raw = rentalSubtotal * EXTENSION_RATE;
  return Math.ceil(raw / EXTENSION_STEP) * EXTENSION_STEP;
}

/**
 * The single Shopify cart line that represents the fee. Normally one fixed-price
 * variant at quantity 1; only fees above the highest tier fall back to the
 * legacy $1 variant.
 */
export function extensionLine(
  rentalSubtotal: number,
): { variantId: string; quantity: number; amount: number } | null {
  const fee = extendedRentalFee(rentalSubtotal);
  if (fee <= 0) return null;
  const tier = EXTENSION_TIERS.find(([amount]) => amount >= fee);
  if (tier) return { variantId: tier[1], quantity: 1, amount: tier[0] };
  return { variantId: EXTENSION_UNIT_VARIANT_ID, quantity: fee, amount: fee };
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
