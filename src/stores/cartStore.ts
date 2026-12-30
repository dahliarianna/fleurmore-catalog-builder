/**
 * Enquiry store — replaces the former Shopify cart store.
 *
 * The app no longer processes payments; visitors enquire via the contact
 * page. This stub keeps all existing imports compiling without changes to
 * every consumer.
 */

import { create } from "zustand";

export type PurchaseMode = "rent" | "buy";

export interface CartItem {
  lineId: string | null;
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  price: string;
  img: string;
  qty: number;
  mode: PurchaseMode;
  selectedOptions: Array<{ name: string; value: string }>;
}

interface CartStore {
  items: CartItem[];
  cartId: string | null;
  checkoutUrl: string | null;
  extendedRental: boolean;
  extensionLineId: string | null;
  extensionQty: number;
  isLoading: boolean;
  isSyncing: boolean;
  discountCode: string | null;
  open: boolean;
  addItem: (item: Omit<CartItem, "lineId">) => Promise<void>;
  addItems: (items: Array<Omit<CartItem, "lineId">>, discountCode?: string) => Promise<void>;
  applyDiscountCode: (code: string) => Promise<boolean>;
  updateQuantity: (variantId: string, quantity: number) => Promise<void>;
  removeItem: (variantId: string) => Promise<void>;
  clearCart: () => void;
  syncCart: () => Promise<void>;
  setExtendedRental: (v: boolean) => Promise<void>;
  syncExtensionLine: () => Promise<void>;
  getCheckoutUrl: () => string | null;
  setOpen: (v: boolean) => void;
}

export const itemKey = (slug: string, mode: PurchaseMode) => `${slug}:${mode}`;

export function rentalSubtotalOf(items: CartItem[]): number {
  return 0;
}

export const useCartStore = create<CartStore>()(() => ({
  items: [],
  cartId: null,
  checkoutUrl: null,
  extendedRental: false,
  extensionLineId: null,
  extensionQty: 0,
  isLoading: false,
  isSyncing: false,
  discountCode: null,
  open: false,
  addItem: async () => {},
  addItems: async () => {},
  applyDiscountCode: async () => false,
  updateQuantity: async () => {},
  removeItem: async () => {},
  clearCart: () => {},
  syncCart: async () => {},
  setExtendedRental: async () => {},
  syncExtensionLine: async () => {},
  getCheckoutUrl: () => null,
  setOpen: () => {},
}));
