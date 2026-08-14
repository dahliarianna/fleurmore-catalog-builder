import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { toast } from "sonner";
import {
  storefrontApiRequest,
  CART_CREATE_MUTATION,
  CART_LINES_ADD_MUTATION,
  CART_LINES_UPDATE_MUTATION,
  CART_LINES_REMOVE_MUTATION,
  CART_QUERY,
  CART_DISCOUNT_CODES_UPDATE_MUTATION,
} from "@/lib/shopify";
import { captureMetaParams, metaPurchaseEventId } from "@/lib/meta-params";
import { DEPOSIT_VARIANT_ID, depositLineQuantity } from "@/lib/deposit";
import {
  EXTENSION_VARIANT_ID,
  EXTENDED_RENTAL_DAYS,
  extensionLineQuantity,
} from "@/lib/rental-terms";

export type PurchaseMode = "rent" | "buy";

export interface CartItem {
  lineId: string | null; // Shopify cart line ID, null until synced
  variantId: string; // Shopify GraphQL variant ID
  productId: string;
  slug: string; // handle for routing
  name: string;
  price: string; // display price "$62"
  img: string; // image URL
  qty: number;
  mode: PurchaseMode;
  selectedOptions: Array<{ name: string; value: string }>;
}

interface CartStore {
  items: CartItem[];
  cartId: string | null;
  checkoutUrl: string | null;
  depositLineId: string | null;
  depositQty: number;
  extendedRental: boolean;
  extensionLineId: string | null;
  extensionQty: number;
  isLoading: boolean;
  isSyncing: boolean;
  addItem: (item: Omit<CartItem, "lineId">) => Promise<void>;
  addItems: (items: Array<Omit<CartItem, "lineId">>, discountCode?: string) => Promise<void>;
  applyDiscountCode: (code: string) => Promise<boolean>;
  discountCode: string | null;
  updateQuantity: (variantId: string, quantity: number) => Promise<void>;
  removeItem: (variantId: string) => Promise<void>;
  clearCart: () => void;
  syncCart: () => Promise<void>;
  syncDepositLine: () => Promise<void>;
  setExtendedRental: (v: boolean) => Promise<void>;
  syncExtensionLine: () => Promise<void>;
  getCheckoutUrl: () => string | null;
  open: boolean;
  setOpen: (v: boolean) => void;
}

export const itemKey = (slug: string, mode: PurchaseMode) => `${slug}:${mode}`;

/** Local copy of the display-price parser (shop-data imports this store). */
function priceValue(p: string): number {
  const m = p.match(/\$(\d+(?:\.\d+)?)/);
  return m ? parseFloat(m[1]) : 0;
}

/** Rental-only subtotal, which the damage deposit is calculated from. */
export function rentalSubtotalOf(items: CartItem[]): number {
  return items
    .filter((i) => i.mode === "rent")
    .reduce((sum, i) => sum + priceValue(i.price) * i.qty, 0);
}


/** Event date the shopper picked, so Shopify orders (and emails) carry it. */
function storedEventDate(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem("fleurmore-event-date");
  } catch {
    return null;
  }
}

/** Line attributes written onto every Shopify cart line. */
function lineAttributes(item: CartItem) {
  const eventDate = storedEventDate();
  const attrs = [{ key: "Purchase type", value: item.mode === "rent" ? "Rental" : "Purchase" }];
  if (eventDate) attrs.push({ key: "Event date", value: eventDate });
  return attrs;
}

/** Cart-level attributes (order note fields in Shopify). */
function cartAttributes() {
  const eventDate = storedEventDate();
  const attrs: Array<{ key: string; value: string }> = [];
  if (eventDate) attrs.push({ key: "Event date", value: eventDate });
  // Hidden attributes so the Shopify order webhook can send a high-quality,
  // deduplicated Purchase to Meta's Conversions API.
  const { fbp, fbc } = captureMetaParams();
  const purchaseId = metaPurchaseEventId();
  if (fbp) attrs.push({ key: "_fbp", value: fbp });
  if (fbc) attrs.push({ key: "_fbc", value: fbc });
  if (purchaseId) attrs.push({ key: "_meta_event_id", value: purchaseId });
  return attrs;
}

function formatCheckoutUrl(checkoutUrl: string): string {
  try {
    const url = new URL(checkoutUrl);
    url.searchParams.set("channel", "online_store");
    return url.toString();
  } catch {
    return checkoutUrl;
  }
}

function isCartNotFoundError(
  userErrors: Array<{ field: string[] | null; message: string }>,
): boolean {
  return userErrors.some(
    (e) =>
      e.message.toLowerCase().includes("cart not found") ||
      e.message.toLowerCase().includes("does not exist"),
  );
}

async function createShopifyCart(item: CartItem): Promise<{
  cartId: string;
  checkoutUrl: string;
  lineId: string;
} | null> {
  const data = await storefrontApiRequest<{
    data: {
      cartCreate: {
        cart: {
          id: string;
          checkoutUrl: string;
          lines: {
            edges: Array<{
              node: { id: string; merchandise: { id: string } };
            }>;
          };
        };
        userErrors: Array<{ field: string[] | null; message: string }>;
      };
    };
  }>(CART_CREATE_MUTATION, {
    input: {
      attributes: cartAttributes(),
      lines: [
        { quantity: item.qty, merchandiseId: item.variantId, attributes: lineAttributes(item) },
      ],

    },
  });

  if (data?.data?.cartCreate?.userErrors?.length > 0) {
    console.error("Cart creation failed:", data.data.cartCreate.userErrors);
    return null;
  }

  const cart = data?.data?.cartCreate?.cart;
  if (!cart?.checkoutUrl) return null;

  const lineId = cart.lines.edges[0]?.node?.id;
  if (!lineId) return null;

  return {
    cartId: cart.id,
    checkoutUrl: formatCheckoutUrl(cart.checkoutUrl),
    lineId,
  };
}

async function addLineToShopifyCart(
  cartId: string,
  item: CartItem,
): Promise<{ success: boolean; lineId?: string; cartNotFound?: boolean }> {
  const data = await storefrontApiRequest<{
    data: {
      cartLinesAdd: {
        cart: {
          id: string;
          lines: {
            edges: Array<{
              node: { id: string; merchandise: { id: string } };
            }>;
          };
        };
        userErrors: Array<{ field: string[] | null; message: string }>;
      };
    };
  }>(CART_LINES_ADD_MUTATION, {
    cartId,
    lines: [
      { quantity: item.qty, merchandiseId: item.variantId, attributes: lineAttributes(item) },
    ],

  });

  const userErrors = data?.data?.cartLinesAdd?.userErrors || [];
  if (isCartNotFoundError(userErrors)) return { success: false, cartNotFound: true };
  if (userErrors.length > 0) {
    console.error("Add line failed:", userErrors);
    return { success: false };
  }

  const lines = data?.data?.cartLinesAdd?.cart?.lines?.edges || [];
  const newLine = lines.find(
    (l: { node: { id: string; merchandise: { id: string } } }) =>
      l.node.merchandise.id === item.variantId,
  );
  return { success: true, lineId: newLine?.node?.id };
}

async function updateShopifyCartLine(
  cartId: string,
  lineId: string,
  quantity: number,
): Promise<{ success: boolean; cartNotFound?: boolean }> {
  const data = await storefrontApiRequest<{
    data: {
      cartLinesUpdate: {
        cart: { id: string };
        userErrors: Array<{ field: string[] | null; message: string }>;
      };
    };
  }>(CART_LINES_UPDATE_MUTATION, {
    cartId,
    lines: [{ id: lineId, quantity }],
  });

  const userErrors = data?.data?.cartLinesUpdate?.userErrors || [];
  if (isCartNotFoundError(userErrors)) return { success: false, cartNotFound: true };
  if (userErrors.length > 0) {
    console.error("Update line failed:", userErrors);
    return { success: false };
  }
  return { success: true };
}

async function removeLineFromShopifyCart(
  cartId: string,
  lineId: string,
): Promise<{ success: boolean; cartNotFound?: boolean }> {
  const data = await storefrontApiRequest<{
    data: {
      cartLinesRemove: {
        cart: { id: string };
        userErrors: Array<{ field: string[] | null; message: string }>;
      };
    };
  }>(CART_LINES_REMOVE_MUTATION, {
    cartId,
    lineIds: [lineId],
  });

  const userErrors = data?.data?.cartLinesRemove?.userErrors || [];
  if (isCartNotFoundError(userErrors)) return { success: false, cartNotFound: true };
  if (userErrors.length > 0) {
    console.error("Remove line failed:", userErrors);
    return { success: false };
  }
  return { success: true };
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      cartId: null,
      checkoutUrl: null,
      depositLineId: null,
      depositQty: 0,
      extendedRental: false,
      extensionLineId: null,
      extensionQty: 0,
      discountCode: null,
      isLoading: false,
      isSyncing: false,
      open: false,


      addItem: async (item) => {
        const { items, cartId, clearCart } = get();
        const existingItem = items.find(
          (i) => i.variantId === item.variantId,
        );

        set({ isLoading: true, open: true });
        try {
          if (!cartId) {
            const result = await createShopifyCart({ ...item, lineId: null });
            if (result) {
              set({
                cartId: result.cartId,
                checkoutUrl: result.checkoutUrl,
                items: [{ ...item, lineId: result.lineId }],
              });
            } else {
              // Shopify refused or silently dropped the line — never leave a
              // phantom item in the local cart.
              set({ open: false });
              toast.error("This piece is currently unavailable", {
                description: "Please email support@fleurmore.com and we'll help you reserve it.",
              });
            }
          } else if (existingItem) {
            const newQuantity = existingItem.qty + item.qty;
            if (!existingItem.lineId) {
              console.error(
                "Cannot update quantity for item without lineId:",
                existingItem,
              );
              return;
            }
            const result = await updateShopifyCartLine(
              cartId,
              existingItem.lineId,
              newQuantity,
            );
            if (result.success) {
              const currentItems = get().items;
              set({
                items: currentItems.map((i) =>
                  i.variantId === item.variantId
                    ? { ...i, qty: newQuantity }
                    : i,
                ),
              });
            } else if (result.cartNotFound) {
              clearCart();
              toast.error("Your cart expired", {
                description: "Please add the piece again.",
              });
            } else {
              toast.error("We couldn't update that quantity", {
                description: "Please try again in a moment.",
              });
            }
          } else {
            const result = await addLineToShopifyCart(cartId, {
              ...item,
              lineId: null,
            });
            if (result.success && result.lineId) {
              const currentItems = get().items;
              set({
                items: [
                  ...currentItems,
                  { ...item, lineId: result.lineId },
                ],
              });
            } else if (result.cartNotFound) {
              clearCart();
              toast.error("Your cart expired", {
                description: "Please add the piece again.",
              });
            } else {
              set({ open: false });
              toast.error("This piece is currently unavailable", {
                description: "Please email support@fleurmore.com and we'll help you reserve it.",
              });
            }
          }
        } catch (error) {
          console.error("Failed to add item:", error);
          set({ open: false });
          toast.error("Something went wrong adding that piece", {
            description: "Please try again in a moment.",
          });
        } finally {
          set({ isLoading: false });
          await get().syncDepositLine();
          await get().syncExtensionLine();
        }
      },


      /** Adds several pieces in one go (bundle offers), then applies a code. */
      addItems: async (newItems, discountCode) => {
        for (const item of newItems) {
          await get().addItem(item);
        }
        if (discountCode) await get().applyDiscountCode(discountCode);
      },

      /** Applies a Shopify discount code to the live cart. */
      applyDiscountCode: async (code) => {
        const { cartId } = get();
        if (!cartId) return false;
        try {
          const data = await storefrontApiRequest<{
            data: {
              cartDiscountCodesUpdate: {
                cart: { id: string; discountCodes: Array<{ code: string; applicable: boolean }> } | null;
                userErrors: Array<{ field: string[] | null; message: string }>;
              };
            };
          }>(CART_DISCOUNT_CODES_UPDATE_MUTATION, { cartId, discountCodes: [code] });

          const payload = data?.data?.cartDiscountCodesUpdate;
          if (payload?.userErrors?.length) {
            console.error("Discount code failed:", payload.userErrors);
            return false;
          }
          const applied = payload?.cart?.discountCodes?.find((d) => d.code === code);
          if (applied?.applicable) {
            set({ discountCode: code });
            return true;
          }
          return false;
        } catch (error) {
          console.error("Failed to apply discount code:", error);
          return false;
        }
      },

      updateQuantity: async (variantId, quantity) => {
        if (quantity <= 0) {
          await get().removeItem(variantId);
          return;
        }

        const { items, cartId, clearCart } = get();
        const item = items.find((i) => i.variantId === variantId);
        if (!item?.lineId || !cartId) return;

        set({ isLoading: true });
        try {
          const result = await updateShopifyCartLine(
            cartId,
            item.lineId,
            quantity,
          );
          if (result.success) {
            const currentItems = get().items;
            set({
              items: currentItems.map((i) =>
                i.variantId === variantId ? { ...i, qty: quantity } : i,
              ),
            });
          } else if (result.cartNotFound) {
            clearCart();
          }
        } catch (error) {
          console.error("Failed to update quantity:", error);
        } finally {
          set({ isLoading: false });
          await get().syncDepositLine();
          await get().syncExtensionLine();
        }
      },

      removeItem: async (variantId) => {
        const { items, cartId, clearCart } = get();
        const item = items.find((i) => i.variantId === variantId);
        if (!item?.lineId || !cartId) return;

        set({ isLoading: true });
        try {
          const result = await removeLineFromShopifyCart(cartId, item.lineId);
          if (result.success) {
            const currentItems = get().items;
            const newItems = currentItems.filter(
              (i) => i.variantId !== variantId,
            );
            if (newItems.length === 0) clearCart();
            else set({ items: newItems });
          } else if (result.cartNotFound) {
            clearCart();
          }
        } catch (error) {
          console.error("Failed to remove item:", error);
        } finally {
          set({ isLoading: false });
          await get().syncDepositLine();
          await get().syncExtensionLine();
        }
      },

      clearCart: () =>
        set({
          items: [],
          cartId: null,
          checkoutUrl: null,
          depositLineId: null,
          depositQty: 0,
          extendedRental: false,
          extensionLineId: null,
          extensionQty: 0,
          discountCode: null,
        }),
      getCheckoutUrl: () => get().checkoutUrl,
      setOpen: (v) => set({ open: v }),

      /**
       * Keeps the refundable damage deposit line in the Shopify cart in step
       * with the rental subtotal: quantity = deposit in whole dollars.
       */
      syncDepositLine: async () => {
        const { cartId, items, depositLineId, depositQty } = get();
        if (!cartId) return;

        const wanted = depositLineQuantity(rentalSubtotalOf(items));
        if (wanted === depositQty && (wanted === 0) === (depositLineId === null)) return;

        try {
          if (wanted === 0) {
            if (!depositLineId) return;
            const result = await removeLineFromShopifyCart(cartId, depositLineId);
            if (result.success || result.cartNotFound) {
              set({ depositLineId: null, depositQty: 0 });
            }
            return;
          }

          if (depositLineId) {
            const result = await updateShopifyCartLine(cartId, depositLineId, wanted);
            if (result.success) set({ depositQty: wanted });
            else if (result.cartNotFound) set({ depositLineId: null, depositQty: 0 });
            return;
          }

          const result = await addLineToShopifyCart(cartId, {
            lineId: null,
            variantId: DEPOSIT_VARIANT_ID,
            productId: "deposit",
            slug: "refundable-damage-deposit",
            name: "Refundable Damage Deposit",
            price: "$1",
            img: "",
            qty: wanted,
            mode: "rent",
            selectedOptions: [],
          });
          if (result.success && result.lineId) {
            set({ depositLineId: result.lineId, depositQty: wanted });
          }
        } catch (error) {
          console.error("Failed to sync damage deposit line:", error);
        }
      },

      /** Toggles the +5 day extended rental and bills it on the Shopify cart. */
      setExtendedRental: async (v) => {
        set({ extendedRental: v });
        await get().syncExtensionLine();
      },

      /**
       * Keeps the extended-rental line in the Shopify cart in step with the
       * toggle and the rental subtotal: quantity = fee in whole dollars.
       */
      syncExtensionLine: async () => {
        const { cartId, items, extendedRental, extensionLineId, extensionQty } = get();
        if (!cartId) return;

        const wanted = extendedRental ? extensionLineQuantity(rentalSubtotalOf(items)) : 0;
        if (wanted === extensionQty && (wanted === 0) === (extensionLineId === null)) return;

        try {
          if (wanted === 0) {
            if (!extensionLineId) return;
            const result = await removeLineFromShopifyCart(cartId, extensionLineId);
            if (result.success || result.cartNotFound) {
              set({ extensionLineId: null, extensionQty: 0 });
            }
            return;
          }

          if (extensionLineId) {
            const result = await updateShopifyCartLine(cartId, extensionLineId, wanted);
            if (result.success) set({ extensionQty: wanted });
            else if (result.cartNotFound) set({ extensionLineId: null, extensionQty: 0 });
            return;
          }

          const result = await addLineToShopifyCart(cartId, {
            lineId: null,
            variantId: EXTENSION_VARIANT_ID,
            productId: "extended-rental",
            slug: "extended-rental-5-days",
            name: `Extended Rental (${EXTENDED_RENTAL_DAYS} days)`,
            price: "$1",
            img: "",
            qty: wanted,
            mode: "rent",
            selectedOptions: [],
          });
          if (result.success && result.lineId) {
            set({ extensionLineId: result.lineId, extensionQty: wanted });
          }
        } catch (error) {
          console.error("Failed to sync extended rental line:", error);
        }
      },

      syncCart: async () => {
        const { cartId, isSyncing, clearCart } = get();
        if (!cartId || isSyncing) return;

        set({ isSyncing: true });
        try {
          const data = await storefrontApiRequest<{
            data: { cart: { id: string; totalQuantity: number } | null };
          }>(CART_QUERY, { id: cartId });
          const cart = data?.data?.cart;
          if (!cart || cart.totalQuantity === 0) clearCart();
        } catch (error) {
          console.error("Failed to sync cart with Shopify:", error);
        } finally {
          set({ isSyncing: false });
        }
        if (get().cartId) {
          await get().syncDepositLine();
          await get().syncExtensionLine();
        }
      },
    }),
    {
      name: "shopify-cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        cartId: state.cartId,
        checkoutUrl: state.checkoutUrl,
        depositLineId: state.depositLineId,
        depositQty: state.depositQty,
        extendedRental: state.extendedRental,
        extensionLineId: state.extensionLineId,
        extensionQty: state.extensionQty,
        discountCode: state.discountCode,
      }),

    },
  ),
);

