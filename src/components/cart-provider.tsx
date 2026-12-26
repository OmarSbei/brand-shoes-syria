"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type CartItem = {
  key: string;
  productId: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  image: string;
  size: string;
  colorEn: string;
  colorAr: string;
  price: number;
  currency: string;
  quantity: number;
  stock: number;
};

export type NewCartItem = Omit<CartItem, "key" | "quantity"> & { quantity?: number };

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  currency: string;
  isOpen: boolean;
  mounted: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: NewCartItem) => void;
  removeItem: (key: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const CART_KEY = "bss_cart_v1";

export function cartKey(productId: string, size: string, colorEn: string) {
  return `${productId}|${size}|${colorEn}`;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const mountedRef = useRef(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(
            parsed
              .filter((i) => i && typeof i.productId === "string" && typeof i.price === "number")
              .map((i) => ({
                ...i,
                quantity: Math.max(1, Math.min(99, Number(i.quantity) || 1)),
              })),
          );
        }
      }
    } catch {}
    mountedRef.current = true;
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mountedRef.current) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {}
  }, [items]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback((item: NewCartItem) => {
    const key = cartKey(item.productId, item.size, item.colorEn);
    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        const max = Math.max(1, item.stock || existing.stock || 1);
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: Math.min(max, i.quantity + (item.quantity ?? 1)) } : i,
        );
      }
      const quantity = Math.max(1, item.quantity ?? 1);
      return [...prev, { ...item, key, quantity }];
    });
    setIsOpen(true);
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const updateQuantity = useCallback((key: string, quantity: number) => {
    setItems((prev) =>
      prev.map((i) => {
        if (i.key !== key) return i;
        const max = Math.max(1, i.stock || 1);
        return { ...i, quantity: Math.max(1, Math.min(max, quantity)) };
      }),
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    return {
      items,
      count,
      subtotal,
      currency: items[0]?.currency ?? "SYP",
      isOpen,
      mounted,
      openCart,
      closeCart,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
    };
  }, [items, isOpen, mounted, openCart, closeCart, addItem, removeItem, updateQuantity, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
