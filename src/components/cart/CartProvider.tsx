"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { PRODUCTS } from "@/data/products";

export type CartLine = {
  productId: string;
  size: string;
  colour: string;
  quantity: number;
};

type CartApi = {
  items: CartLine[];
  add: (line: CartLine) => void;
  remove: (productId: string, size: string, colour: string) => void;
  setQuantity: (
    productId: string,
    size: string,
    colour: string,
    quantity: number,
  ) => void;
  clear: () => void;
  ready: boolean;
};

const CartContext = createContext<CartApi | null>(null);
const KEY = "evergreen-enquiry-cart-v1";
const CART_EVENT = "evergreen-cart-change";
const EMPTY_CART: CartLine[] = [];

let cachedRaw: string | null | undefined;
let cachedCart: CartLine[] = EMPTY_CART;

function validLines(value: unknown): CartLine[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((raw) => {
    if (!raw || typeof raw !== "object") return [];

    const item = raw as Record<string, unknown>;
    const product = PRODUCTS.find((entry) => entry.id === item.productId);

    if (
      !product ||
      typeof item.size !== "string" ||
      !product.sizes.includes(item.size) ||
      typeof item.colour !== "string" ||
      !product.colours.includes(item.colour) ||
      typeof item.quantity !== "number" ||
      !Number.isFinite(item.quantity)
    ) {
      return [];
    }

    return [
      {
        productId: product.id,
        size: item.size,
        colour: item.colour,
        quantity: Math.max(1, Math.min(50, Math.floor(item.quantity))),
      },
    ];
  });
}

function getCartSnapshot(): CartLine[] {
  if (typeof window === "undefined") return EMPTY_CART;

  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw === cachedRaw) return cachedCart;

    cachedRaw = raw;
    cachedCart = raw ? validLines(JSON.parse(raw)) : EMPTY_CART;

    return cachedCart;
  } catch {
    cachedRaw = null;
    cachedCart = EMPTY_CART;
    return cachedCart;
  }
}

function subscribeToCart(onChange: () => void) {
  if (typeof window === "undefined") return () => {};

  window.addEventListener("storage", onChange);
  window.addEventListener(CART_EVENT, onChange);

  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CART_EVENT, onChange);
  };
}

function persistCart(next: CartLine[]) {
  const raw = JSON.stringify(next);
  window.localStorage.setItem(KEY, raw);
  cachedRaw = raw;
  cachedCart = next;
  window.dispatchEvent(new Event(CART_EVENT));
}

function subscribeToReady() {
  return () => {};
}

function getClientReady() {
  return true;
}

function getServerReady() {
  return false;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(
    subscribeToCart,
    getCartSnapshot,
    () => EMPTY_CART,
  );
  const ready = useSyncExternalStore(
    subscribeToReady,
    getClientReady,
    getServerReady,
  );

  const add = useCallback((line: CartLine) => {
    const current = getCartSnapshot();
    const found = current.find(
      (item) =>
        item.productId === line.productId &&
        item.size === line.size &&
        item.colour === line.colour,
    );

    const next = found
      ? current.map((item) =>
          item === found
            ? {
                ...item,
                quantity: Math.min(50, item.quantity + line.quantity),
              }
            : item,
        )
      : [...current, { ...line, quantity: Math.max(1, Math.min(50, line.quantity)) }];

    persistCart(next);
  }, []);

  const remove = useCallback(
    (productId: string, size: string, colour: string) => {
      const next = getCartSnapshot().filter(
        (item) =>
          !(
            item.productId === productId &&
            item.size === size &&
            item.colour === colour
          ),
      );
      persistCart(next);
    },
    [],
  );

  const setQuantity = useCallback(
    (productId: string, size: string, colour: string, quantity: number) => {
      const next = getCartSnapshot().map((item) =>
        item.productId === productId &&
        item.size === size &&
        item.colour === colour
          ? {
              ...item,
              quantity: Math.max(1, Math.min(50, Math.floor(quantity) || 1)),
            }
          : item,
      );
      persistCart(next);
    },
    [],
  );

  const clear = useCallback(() => persistCart([]), []);

  const value = useMemo(
    () => ({ items, add, remove, setQuantity, clear, ready }),
    [items, add, remove, setQuantity, clear, ready],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used within CartProvider");
  return value;
}
