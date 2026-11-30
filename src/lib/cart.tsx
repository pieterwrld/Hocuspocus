"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { dealConfig, type Product } from "@/data/products";

export interface CartLine {
  id: number;
  slug: string;
  name: string;
  image: string;
  brand: string;
  size: string;
  price: number;
  regularPrice: number;
  quantity: number;
}

/** A product image mid-flight from a card to the cart icon. */
export interface FlyingItem {
  key: number;
  image: string;
  from: { x: number; y: number; width: number; height: number };
}

export interface DealState {
  /** Total number of garments in the basket. */
  units: number;
  /** How many of those are free under 4=3. */
  freeUnits: number;
  /** Units still needed before the next free one unlocks. */
  unitsToNextFree: number;
  /** 0–1 progress through the current block of four. */
  blockProgress: number;
  /** Value saved by the deal, in euros. */
  dealSavings: number;
}

interface CartContextValue {
  lines: CartLine[];
  count: number;
  subtotal: number;
  deal: DealState;
  total: number;
  savings: number;
  add: (product: Product, size: string, origin?: DOMRect | null) => void;
  remove: (id: number, size: string) => void;
  setQuantity: (id: number, size: string, quantity: number) => void;
  clear: () => void;
  flying: FlyingItem | null;
  clearFlying: () => void;
  cartIconRef: React.RefObject<HTMLElement | null>;
  /** Increments every time a free item is newly unlocked — drives the celebration. */
  celebration: number;
}

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "hoodfash-cart-v1";

const lineKey = (id: number, size: string) => `${id}__${size}`;

/**
 * 4=3 is applied per block of four, cheapest item free — so the discount is the
 * sum of the cheapest unit in each complete block, matching how the shop bills it.
 */
function computeDeal(lines: CartLine[]): DealState {
  const { buyQuantity, payQuantity } = dealConfig;
  const freePerBlock = buyQuantity - payQuantity;

  const unitPrices: number[] = [];
  for (const line of lines) {
    for (let i = 0; i < line.quantity; i++) unitPrices.push(line.price);
  }
  unitPrices.sort((a, b) => a - b);

  const units = unitPrices.length;
  const blocks = Math.floor(units / buyQuantity);
  const freeUnits = blocks * freePerBlock;
  const dealSavings = unitPrices
    .slice(0, freeUnits)
    .reduce((sum, price) => sum + price, 0);

  const intoBlock = units % buyQuantity;
  return {
    units,
    freeUnits,
    unitsToNextFree: units === 0 ? buyQuantity : buyQuantity - intoBlock,
    blockProgress: intoBlock / buyQuantity,
    dealSavings,
  };
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [flying, setFlying] = useState<FlyingItem | null>(null);
  const [celebration, setCelebration] = useState(0);
  const cartIconRef = useRef<HTMLElement | null>(null);
  const flyKey = useRef(0);
  const lastFreeUnits = useRef(0);
  const primed = useRef(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is browser-only, so the basket can only be restored after hydration
      if (raw) setLines(JSON.parse(raw) as CartLine[]);
    } catch {
      // A corrupt or blocked store just means an empty basket.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Private mode: the basket stays in memory for this session.
    }
  }, [lines, hydrated]);

  const deal = useMemo(() => computeDeal(lines), [lines]);

  useEffect(() => {
    if (!hydrated) return;
    // The first pass after hydration only records the restored basket — a
    // reload with four items already in it should not re-fire the celebration.
    if (primed.current && deal.freeUnits > lastFreeUnits.current) {
      setCelebration((c) => c + 1);
    }
    lastFreeUnits.current = deal.freeUnits;
    primed.current = true;
  }, [deal.freeUnits, hydrated]);

  const add = useCallback(
    (product: Product, size: string, origin?: DOMRect | null) => {
      const price = product.salePrice ?? product.regularPrice;
      setLines((current) => {
        const key = lineKey(product.id, size);
        const existing = current.find((l) => lineKey(l.id, l.size) === key);
        if (existing) {
          return current.map((l) =>
            lineKey(l.id, l.size) === key
              ? { ...l, quantity: l.quantity + 1 }
              : l
          );
        }
        return [
          ...current,
          {
            id: product.id,
            slug: product.slug,
            name: product.name,
            image: product.image,
            brand: product.brand,
            size,
            price,
            regularPrice: product.regularPrice,
            quantity: 1,
          },
        ];
      });

      if (origin) {
        flyKey.current += 1;
        setFlying({
          key: flyKey.current,
          image: product.image,
          from: {
            x: origin.left,
            y: origin.top,
            width: origin.width,
            height: origin.height,
          },
        });
      }
    },
    []
  );

  const remove = useCallback((id: number, size: string) => {
    setLines((current) =>
      current.filter((l) => lineKey(l.id, l.size) !== lineKey(id, size))
    );
  }, []);

  const setQuantity = useCallback((id: number, size: string, quantity: number) => {
    setLines((current) => {
      if (quantity <= 0) {
        return current.filter((l) => lineKey(l.id, l.size) !== lineKey(id, size));
      }
      return current.map((l) =>
        lineKey(l.id, l.size) === lineKey(id, size) ? { ...l, quantity } : l
      );
    });
  }, []);

  const clear = useCallback(() => setLines([]), []);
  const clearFlying = useCallback(() => setFlying(null), []);

  const subtotal = useMemo(
    () => lines.reduce((sum, l) => sum + l.price * l.quantity, 0),
    [lines]
  );

  const regularTotal = useMemo(
    () => lines.reduce((sum, l) => sum + l.regularPrice * l.quantity, 0),
    [lines]
  );

  const value: CartContextValue = {
    lines,
    count: deal.units,
    subtotal,
    deal,
    total: subtotal - deal.dealSavings,
    savings: regularTotal - subtotal + deal.dealSavings,
    add,
    remove,
    setQuantity,
    clear,
    flying,
    clearFlying,
    cartIconRef,
    celebration,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}

export const formatPrice = (value: number) =>
  new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
  }).format(value);
