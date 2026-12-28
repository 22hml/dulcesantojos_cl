"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import {
  getEbookCartLinePrice,
  publicEbookToCartItem,
  type EbookCart,
  type EbookCartItem,
} from "@/types/cart";
import { getDiscountedPrice, type Cart, type CartItem, type Product } from "@/types";
import type { PublicEbook } from "@/types/ebook";

type AddedModal = {
  product: Product;
  qty: number;
};

type CartContextValue = {
  cart: Cart;
  ebookCart: EbookCart;
  itemCount: number;
  subtotal: number;
  ebookSubtotal: number;
  hasPhysicalItems: boolean;
  hasEbookItems: boolean;
  digitalOnly: boolean;
  addItem: (product: Product, options?: { openDrawer?: boolean }) => void;
  addEbook: (ebook: PublicEbook, options?: { openDrawer?: boolean }) => void;
  removeItem: (productId: number) => void;
  removeEbook: (ebookId: number) => void;
  setQty: (productId: number, qty: number) => void;
  applyStockSnapshot: (
    products: Record<
      number,
      {
        stock: number;
        active?: boolean;
        price?: number;
        name?: string;
        discount_pct?: number | null;
      }
    >
  ) => void;
  clearCart: () => void;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addedModal: AddedModal | null;
  closeAddedModal: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart>({});
  const [ebookCart, setEbookCart] = useState<EbookCart>({});
  const [isOpen, setIsOpen] = useState(false);
  const [addedModal, setAddedModal] = useState<AddedModal | null>(null);

  const addItem = useCallback(
    (product: Product, options?: { openDrawer?: boolean }) => {
      setCart((prev) => {
        const nextQty = (prev[product.id]?.qty ?? 0) + 1;
        if (nextQty > product.stock) return prev;

        if (options?.openDrawer === true) {
          setAddedModal(null);
          setIsOpen(true);
        } else {
          setAddedModal({ product, qty: nextQty });
        }

        return {
          ...prev,
          [product.id]: { ...product, qty: nextQty },
        };
      });
    },
    []
  );

  const addEbook = useCallback(
    (ebook: PublicEbook, options?: { openDrawer?: boolean }) => {
      const item = publicEbookToCartItem(ebook);
      setEbookCart((prev) => {
        if (prev[ebook.id]) {
          if (options?.openDrawer) {
            setAddedModal(null);
            setIsOpen(true);
          }
          return prev;
        }

        if (options?.openDrawer === true) {
          setAddedModal(null);
          setIsOpen(true);
        }

        return { ...prev, [ebook.id]: item };
      });
    },
    []
  );

  const removeItem = useCallback((productId: number) => {
    setCart((prev) => {
      const next = { ...prev };
      delete next[productId];
      return next;
    });
  }, []);

  const removeEbook = useCallback((ebookId: number) => {
    setEbookCart((prev) => {
      const next = { ...prev };
      delete next[ebookId];
      return next;
    });
  }, []);

  const setQty = useCallback((productId: number, qty: number) => {
    setCart((prev) => {
      const item = prev[productId];
      if (!item) return prev;
      if (qty <= 0) {
        const next = { ...prev };
        delete next[productId];
        return next;
      }
      if (qty > item.stock) return prev;
      return { ...prev, [productId]: { ...item, qty } };
    });
  }, []);

  const applyStockSnapshot = useCallback(
    (
      products: Record<
        number,
        {
          stock: number;
          active?: boolean;
          price?: number;
          name?: string;
          discount_pct?: number | null;
        }
      >
    ) => {
      setCart((prev) => {
        const next = { ...prev };
        for (const [idStr, info] of Object.entries(products)) {
          const id = Number(idStr);
          const item = next[id];
          if (!item) continue;

          if (info.active === false || info.stock <= 0) {
            delete next[id];
            continue;
          }

          const stock = info.stock;
          const qty = Math.min(item.qty, stock);
          next[id] = {
            ...item,
            stock,
            qty,
            ...(typeof info.price === "number" ? { price: info.price } : {}),
            ...(info.name ? { name: info.name } : {}),
            ...("discount_pct" in info ? { discount_pct: info.discount_pct } : {}),
          };
        }
        return next;
      });
    },
    []
  );

  const clearCart = useCallback(() => {
    setCart({});
    setEbookCart({});
  }, []);
  const closeAddedModal = useCallback(() => setAddedModal(null), []);

  const productCount = useMemo(
    () => Object.values(cart).reduce((s, i) => s + i.qty, 0),
    [cart]
  );

  const ebookCount = useMemo(
    () => Object.keys(ebookCart).length,
    [ebookCart]
  );

  const itemCount = productCount + ebookCount;

  const subtotal = useMemo(
    () =>
      Object.values(cart).reduce(
        (s, i) => s + getDiscountedPrice(i) * i.qty,
        0
      ),
    [cart]
  );

  const ebookSubtotal = useMemo(
    () =>
      Object.values(ebookCart).reduce(
        (s, i: EbookCartItem) => s + getEbookCartLinePrice(i),
        0
      ),
    [ebookCart]
  );

  const hasPhysicalItems = productCount > 0;
  const hasEbookItems = ebookCount > 0;
  const digitalOnly = hasEbookItems && !hasPhysicalItems;

  const value = useMemo(
    () => ({
      cart,
      ebookCart,
      itemCount,
      subtotal,
      ebookSubtotal,
      hasPhysicalItems,
      hasEbookItems,
      digitalOnly,
      addItem,
      addEbook,
      removeItem,
      removeEbook,
      setQty,
      applyStockSnapshot,
      clearCart,
      isOpen,
      openCart: () => {
        setAddedModal(null);
        setIsOpen(true);
      },
      closeCart: () => setIsOpen(false),
      addedModal,
      closeAddedModal,
    }),
    [
      cart,
      ebookCart,
      itemCount,
      subtotal,
      ebookSubtotal,
      hasPhysicalItems,
      hasEbookItems,
      digitalOnly,
      addItem,
      addEbook,
      removeItem,
      removeEbook,
      setQty,
      applyStockSnapshot,
      clearCart,
      isOpen,
      addedModal,
      closeAddedModal,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de CartProvider");
  return ctx;
}