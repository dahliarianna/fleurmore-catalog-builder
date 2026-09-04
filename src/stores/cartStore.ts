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
import {
  captureMetaParams,
  metaPurchaseEventId,
  startNewPurchaseIntent,
} from "@/lib/meta-params";
import { EXTENDED_RENTAL_DAYS, extensionLine } from "@/lib/rental-terms";
import { reportShopifyAddToCart } from "@/lib/shopify-analytics";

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
  // Downpay selling plan attached silently so Shopify checkout applies the
  // deposit split. Never shown on the storefront; absent for gift bouquets.
  sellingPlanId?: string;
  // Lead-time type captured at add time, so checkout can re-validate the saved
  // event date against the strictest item in the cart (60d vs 14d floor).
  shipsInstantly?: boolean;
}

interface CartStore {
  items: CartItem[];
  cartId: string | null;
  checkoutUrl: string | null;
  extendedRental: boolean;
  extensionLineId: string | null;
  extensionQty: number;
  /** Which fixed-price extension variant the current line uses. */
  extensionVariantId: string | null;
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

/** Rental-only subtotal, used for the extended-rental fee. */
export function rentalSubtotalOf(items: CartItem[]): number {
  return items
    .filter((i) => i.mode === "rent")
    .reduce((sum, i) => sum + priceValue(i.price) * i.qty, 0);
}

/**
 * Mirror the add to Shopify's own analytics so Shopify Analytics/Live View sees
 * the activity, not just the final checkout. Silent and non-blocking.
 */
function reportAddToShopify(cartId: string | null, added: Array<Omit<CartItem, "lineId">>) {
  if (!cartId || !added.length) return;
  void reportShopifyAddToCart({
    cartId,
    products: added.map((i) => ({
      productGid: "",
      variantGid: i.variantId,
      name: i.name,
      brand: "Fleurmore",
      price: String(priceValue(i.price)),
      quantity: i.qty,
      variantName: i.mode === "rent" ? "Rental" : "Purchase",
    })),
    totalValue: added.reduce((sum, i) => sum + priceValue(i.price) * i.qty, 0),
  });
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

/** CartLineInput for create/add mutations, including any Downpay plan. */
function cartLineInput(item: CartItem) {
  return {
    quantity: item.qty,
    merchandiseId: item.variantId,
    attributes: lineAttributes(item),
    ...(item.sellingPlanId ? { sellingPlanId: item.sellingPlanId } : {}),
  };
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
      lines: [cartLineInput(item)],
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
    lines: [cartLineInput(item)],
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
  sellingPlanId?: string,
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
    // Passing the plan back keeps the Downpay split attached on quantity edits.
    lines: [{ id: lineId, quantity, ...(sellingPlanId ? { sellingPlanId } : {}) }],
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

/**
 * Cleanup for stacked $1.00 helper lines saved in Shopify by older carts:
 *  - the retired damage deposit (nothing adds it any more, so it is removed),
 *  - the old $1-per-dollar extended-rental line (now a fixed-price variant, so
 *    the stale line is removed and the toggle re-adds it as one clean line).
 * Matching on the live Shopify line (SKU / product handle) rather than a
 * remembered line id catches carts whose local state no longer has the id.
 */
const DEPOSIT_SKU = "FM-DEPOSIT-1";
const DEPOSIT_HANDLE = "refundable-damage-deposit";
const LEGACY_EXTENSION_SKU = "EXTENDED-RENTAL-5D";

const CART_LINES_QUERY = `
  query cartLines($id: ID!) {
    cart(id: $id) {
      id
      lines(first: 100) {
        edges {
          node {
            id
            merchandise { ... on ProductVariant { sku product { handle } } }
          }
        }
      }
    }
  }
`;

/** Cart ids already checked in this page session — keeps sync cheap. */
const depositCheckedCarts = new Set<string>();

async function purgeLegacyHelperLines(
  cartId: string,
  onExtensionRemoved: () => void,
) {
  if (typeof window === "undefined") return;
  if (depositCheckedCarts.has(cartId)) return;
  try {
    const data = await storefrontApiRequest<{
      data: {
        cart: {
          lines: {
            edges: Array<{
              node: { id: string; merchandise: { sku: string | null; product: { handle: string } } };
            }>;
          };
        } | null;
      };
    }>(CART_LINES_QUERY, { id: cartId });

    const edges = data?.data?.cart?.lines?.edges ?? [];
    const stale = edges.filter(
      (e) =>
        e.node.merchandise?.sku === DEPOSIT_SKU ||
        e.node.merchandise?.product?.handle === DEPOSIT_HANDLE ||
        e.node.merchandise?.sku === LEGACY_EXTENSION_SKU,
    );

    for (const edge of stale) {
      const removed = await removeLineFromShopifyCart(cartId, edge.node.id);
      if (removed.success && edge.node.merchandise?.sku === LEGACY_EXTENSION_SKU) {
        onExtensionRemoved();
      }
    }
    depositCheckedCarts.add(cartId);
  } catch {
    // Non-critical cleanup — never block the cart on it.
  }
}



export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      cartId: null,
      checkoutUrl: null,
      extendedRental: false,
      extensionLineId: null,
      extensionQty: 0,
      extensionVariantId: null,
      discountCode: null,
      isLoading: false,
      isSyncing: false,
      open: false,


      addItem: async (item) => {
        const { items, cartId, clearCart } = get();
        const existingItem = items.find(
          (i) => i.variantId === item.variantId,
        );
        // A brand-new cart is a new order: give it its own Meta event id so its
        // Purchase is never deduplicated against the previous order.
        if (!cartId) startNewPurchaseIntent();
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
              reportAddToShopify(result.cartId, [item]);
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
              existingItem.sellingPlanId,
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
              reportAddToShopify(cartId, [item]);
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
              reportAddToShopify(cartId, [item]);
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
            item.sellingPlanId,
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
          await get().syncExtensionLine();
        }
      },

      clearCart: () => {
        // The Meta purchase event id is deliberately NOT rotated here: the cart
        // is cleared right after checkout, and the Shopify webhook still has to
        // send its Purchase under the same event id for Meta to deduplicate.
        // Rotation happens when the next cart is created instead.
        set({

          items: [],
          cartId: null,
          checkoutUrl: null,
          extendedRental: false,
          extensionLineId: null,
          extensionQty: 0,
          discountCode: null,
        });
      },

      getCheckoutUrl: () => get().checkoutUrl,
      setOpen: (v) => set({ open: v }),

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
        const { cartId, items, extendedRental, extensionLineId, extensionQty, extensionVariantId } =
          get();
        if (!cartId) return;

        const wanted = extendedRental ? extensionLine(rentalSubtotalOf(items)) : null;
        const wantedVariant = wanted?.variantId ?? null;
        const wantedQty = wanted?.quantity ?? 0;
        // Already in the desired shape (same variant, same quantity, same presence).
        if (
          wantedQty === extensionQty &&
          wantedVariant === extensionVariantId &&
          (wantedQty === 0) === (extensionLineId === null)
        ) {
          return;
        }

        const clear = () =>
          set({ extensionLineId: null, extensionQty: 0, extensionVariantId: null });

        try {
          // Drop the existing line whenever it is no longer wanted, or when the
          // fee moved to a different fixed-price variant (a line's variant
          // cannot be swapped in place).
          if (extensionLineId && (!wanted || wantedVariant !== extensionVariantId)) {
            const result = await removeLineFromShopifyCart(cartId, extensionLineId);
            if (!result.success && !result.cartNotFound) return;
            clear();
          }

          if (!wanted) return;

          const lineId = get().extensionLineId;
          if (lineId) {
            // Same variant, quantity changed (only possible on the $1 fallback).
            const result = await updateShopifyCartLine(cartId, lineId, wantedQty);
            if (result.success) set({ extensionQty: wantedQty });
            else if (result.cartNotFound) clear();
            return;
          }

          const result = await addLineToShopifyCart(cartId, {
            lineId: null,
            variantId: wanted.variantId,
            productId: "extended-rental",
            slug: "extended-rental-5-days",
            name: `Extended Rental (${EXTENDED_RENTAL_DAYS} days)`,
            price: `$${wanted.amount}`,
            img: "",
            qty: wanted.quantity,
            mode: "rent",
            selectedOptions: [],
          });
          if (result.success && result.lineId) {
            set({
              extensionLineId: result.lineId,
              extensionQty: wanted.quantity,
              extensionVariantId: wanted.variantId,
            });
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
          await purgeLegacyHelperLines(get().cartId!, () =>
            set({ extensionLineId: null, extensionQty: 0, extensionVariantId: null }),
          );
          await get().syncExtensionLine();
        }
      },
    }),
    {
      name: "shopify-cart",
      // v2: carts saved before Downpay auto-attach have no selling plans and
      // would check out at full price, so they are reset once.
      version: 2,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        cartId: state.cartId,
        checkoutUrl: state.checkoutUrl,
        extendedRental: state.extendedRental,
        extensionLineId: state.extensionLineId,
        extensionQty: state.extensionQty,
        extensionVariantId: state.extensionVariantId,
        discountCode: state.discountCode,
      }),

    },
  ),
);

