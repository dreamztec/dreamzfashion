import { ORIGIN_ORDER_NAME } from "../lib/origin-collection";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { messageLineKey, type MessageSnapshot } from "../lib/meaning";
import { BOOT_PRICE_KOBO } from "../lib/display-prices";

export interface CartItem {
  id: string;
  productId: number;
  sku: string | null;
  slug: string;
  name: string;
  variantLabel: string | null;
  purchaseOption: "product_only" | "complete_package";
  customization: Record<string, string> | null;
  /** Saved custom design (DZD-…) — the server loads the exact spec. */
  designId?: string | null;
  /** True when the line awaits the house's quote (custom designs). */
  quoteRequired?: boolean;
  /** Optional Make It Meaningful selection — re-priced and re-validated server-side. */
  message?: MessageSnapshot | null;
  imageUrl: string | null;
  unitPrice: number; // kobo — display only; the server re-prices at checkout
  quantity: number;
  maxStock: number;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  open: () => void;
  close: () => void;
  add: (item: Omit<CartItem, "id">) => void;
  remove: (id: string) => void;
  setQuantity: (id: string, quantity: number) => void;
  clear: () => void;
  subtotal: () => number;
  count: () => number;
}

/**
 * Server rendering must never disagree with the client's first paint: cart
 * contents only exist in localStorage, so UI that reflects them (header badge,
 * WhatsApp float offset) reads through this gate and renders the empty state
 * until the persisted store has rehydrated.
 */
let cartHydrated = false;
export const useCartHydrated = create<{ hydrated: boolean }>(() => ({ hydrated: false }));

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
      add: (item) => {
        const customizationKey = item.customization
          ? JSON.stringify(item.customization)
          : "";
        // Different sizes, packages, designs, placements and inspiration
        // messages are always distinct lines — two personalisations of the
        // same base product never merge.
        const id = `${item.productId}::${item.variantLabel ?? ""}::${item.purchaseOption}::${item.designId ?? ""}::${customizationKey}::${messageLineKey(item.message)}`;
        const existing = get().items.find((i) => i.id === id);
        if (existing) {
          set({
            items: get().items.map((i) =>
              i.id === id
                ? { ...i, unitPrice: item.unitPrice, maxStock: item.maxStock, quantity: Math.min(i.quantity + item.quantity, item.maxStock) }
                : i,
            ),
          });
        } else {
          set({ items: [...get().items, { ...item, id }] });
        }
        set({ isOpen: true });
      },
      remove: (id) => set({ items: get().items.filter((i) => i.id !== id) }),
      setQuantity: (id, quantity) =>
        set({
          items: get()
            .items.map((i) =>
              i.id === id ? { ...i, quantity: Math.max(1, Math.min(quantity, i.maxStock)) } : i,
            )
            .filter((i) => i.quantity > 0),
        }),
      clear: () => set({ items: [] }),
      subtotal: () =>
        get().items.reduce(
          (sum, i) => sum + (i.unitPrice + (i.message?.chargeKobo ?? 0)) * i.quantity,
          0,
        ),
      count: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    {
      name: "dfk-cart",
      partialize: (state) => ({ items: state.items }),
    },
  ),
);

if (typeof window !== "undefined") {
  // With synchronous localStorage the rehydrate pass can finish before this
  // subscription is registered — check the flag first, then listen.
  const syncFlag = () => {
    // Only update the known legacy Boot prices, not historical orders or unrelated items.
    const items = useCart.getState().items;
    const updated = items.map((item) => {
      if (item.slug !== "boot-of-many-colours" || item.designId || item.quoteRequired) return item;
      if ([12000000, 16000000, 225000000, 229000000].includes(item.unitPrice)) {
        if (item.unitPrice === BOOT_PRICE_KOBO && item.name === ORIGIN_ORDER_NAME) return item;
        return { ...item, name: ORIGIN_ORDER_NAME, unitPrice: BOOT_PRICE_KOBO };
      }
      return item;
    });
    if (updated.some((item, i) => item !== items[i])) useCart.setState({ items: updated });
    cartHydrated = true;
    useCartHydrated.setState({ hydrated: true });
  };
  if (useCart.persist.hasHydrated()) syncFlag();
  else useCart.persist.onFinishHydration(syncFlag);
}

export function hasCartHydrated(): boolean {
  return cartHydrated || useCart.persist.hasHydrated();
}