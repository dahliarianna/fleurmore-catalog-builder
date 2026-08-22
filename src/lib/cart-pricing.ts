export interface PricedCartLine {
  price: string;
  qty: number;
  sellingPlanId?: string;
  checkoutChargeAmount?: number;
}

function priceValue(price: string): number {
  const match = price.match(/\$(\d+(?:\.\d+)?)/);
  return match ? Number.parseFloat(match[1]) : 0;
}

function hasValidSplitPayment(line: PricedCartLine): boolean {
  return Boolean(
    line.sellingPlanId &&
      Number.isFinite(line.checkoutChargeAmount) &&
      (line.checkoutChargeAmount ?? 0) >= 0,
  );
}

export function cartLineFullTotal(line: PricedCartLine): number {
  return priceValue(line.price) * line.qty;
}

export function cartLineDueToday(line: PricedCartLine): number {
  return hasValidSplitPayment(line)
    ? (line.checkoutChargeAmount ?? 0) * line.qty
    : cartLineFullTotal(line);
}

export function cartLineRemainingBalance(line: PricedCartLine): number {
  if (!hasValidSplitPayment(line)) return 0;
  return Math.max(0, cartLineFullTotal(line) - cartLineDueToday(line));
}

export function cartHasSplitPayment(lines: PricedCartLine[]): boolean {
  return lines.some(hasValidSplitPayment);
}