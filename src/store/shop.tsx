"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from "react";
import { MENU_BY_ID } from "@/data/menu";
import { optionsKey, unitPrice, type Options } from "@/lib/pricing";

export type CartLine = { key: string; itemId: string; options: Options; qty: number; unit: number };

type CartAction =
  | { type: "add"; itemId: string; options: Options; qty: number }
  | { type: "qty"; key: string; qty: number }
  | { type: "remove"; key: string }
  | { type: "clear" }
  | { type: "hydrate"; lines: CartLine[] };

function cartReducer(state: CartLine[], a: CartAction): CartLine[] {
  switch (a.type) {
    case "add": {
      const item = MENU_BY_ID[a.itemId];
      if (!item) return state;
      const key = optionsKey(a.itemId, a.options);
      const existing = state.find((l) => l.key === key);
      if (existing) return state.map((l) => (l.key === key ? { ...l, qty: Math.min(20, l.qty + a.qty) } : l));
      return [...state, { key, itemId: a.itemId, options: a.options, qty: a.qty, unit: unitPrice(item, a.options) }];
    }
    case "qty":
      return a.qty <= 0 ? state.filter((l) => l.key !== a.key) : state.map((l) => (l.key === a.key ? { ...l, qty: Math.min(20, a.qty) } : l));
    case "remove":
      return state.filter((l) => l.key !== a.key);
    case "clear":
      return [];
    case "hydrate":
      return a.lines.filter((l) => MENU_BY_ID[l.itemId]);
  }
}

type ShopState = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (itemId: string, options: Options, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  bagOpen: boolean;
  setBagOpen: (v: boolean) => void;
  customizing: string | null;
  openCustomizer: (itemId: string) => void;
  closeCustomizer: () => void;
  /** product shown in the hero; changing it moves the hero to that flavour */
  heroProductId: string | null;
  heroRequest: number;
  showInHero: (itemId: string) => void;
  setHeroProductId: (itemId: string) => void;
  toast: string | null;
  notify: (msg: string) => void;
};

const ShopContext = createContext<ShopState | null>(null);
const STORAGE_KEY = "sip-theory-bag-v1";

export function ShopProvider({ children }: { children: ReactNode }) {
  const [lines, dispatch] = useReducer(cartReducer, []);
  const [hydrated, setHydrated] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [customizing, setCustomizing] = useState<string | null>(null);
  const [heroProductId, setHeroProductId] = useState<string | null>(null);
  const [heroRequest, setHeroRequest] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) dispatch({ type: "hydrate", lines: JSON.parse(raw) });
    } catch {
      /* ignore broken storage */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* storage full or blocked */
    }
  }, [lines, hydrated]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(t);
  }, [toast]);

  const notify = useCallback((msg: string) => setToast(msg), []);
  const add = useCallback(
    (itemId: string, options: Options, qty = 1) => {
      dispatch({ type: "add", itemId, options, qty });
      const item = MENU_BY_ID[itemId];
      if (item) setToast(`${qty} × ${item.name} added to your bag`);
    },
    [],
  );
  const setQty = useCallback((key: string, qty: number) => dispatch({ type: "qty", key, qty }), []);
  const remove = useCallback((key: string) => dispatch({ type: "remove", key }), []);
  const clear = useCallback(() => dispatch({ type: "clear" }), []);
  const showInHero = useCallback((itemId: string) => {
    setHeroProductId(itemId);
    setHeroRequest((n) => n + 1);
  }, []);

  const value = useMemo<ShopState>(() => {
    const count = lines.reduce((n, l) => n + l.qty, 0);
    const subtotal = Math.round(lines.reduce((s, l) => s + l.unit * l.qty, 0) * 100) / 100;
    return {
      lines,
      count,
      subtotal,
      add,
      setQty,
      remove,
      clear,
      bagOpen,
      setBagOpen,
      customizing,
      openCustomizer: (id) => setCustomizing(id),
      closeCustomizer: () => setCustomizing(null),
      heroProductId,
      heroRequest,
      showInHero,
      setHeroProductId,
      toast,
      notify,
    };
  }, [lines, add, setQty, remove, clear, bagOpen, customizing, heroProductId, heroRequest, showInHero, toast, notify]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used inside ShopProvider");
  return ctx;
}
