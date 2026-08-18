import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Whole-dollar money formatter used across order summaries. */
export function formatMoney(n: number): string {
  return `$${n.toFixed(2)}`;
}
