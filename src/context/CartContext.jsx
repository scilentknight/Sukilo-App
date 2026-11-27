"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "afnobazar-cart";

function reducer(state, action) {
  switch (action.type) {
    case "LOAD":
      return action.items;
    case "ADD": {
      const found = state.find((i) => i.id === action.item.id);
      if (found) {
        return state.map((i) =>
          i.id === action.item.id
            ? { ...i, qty: i.qty + (action.item.qty || 1) }
            : i,
        );
      }
      return [...state, { ...action.item, qty: action.item.qty || 1 }];
    }
    case "SET_QTY":
      return state.map((i) =>
        i.id === action.id
          ? { ...i, qty: Math.max(1, Math.min(action.qty, i.stock ?? 99)) }
          : i,
      );
    case "REMOVE":
      return state.filter((i) => i.id !== action.id);
    case "CLEAR":
      return [];
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(reducer, []);
  const [ready, setReady] = useState(false);

  // Load saved cart once on the client
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (Array.isArray(saved)) dispatch({ type: "LOAD", items: saved });
    } catch {}
    setReady(true);
  }, []);

  // Save on every change (after the first load)
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {}
  }, [items, ready]);

  const value = useMemo(
    () => ({
      items,
      ready,
      count: items.reduce((n, i) => n + i.qty, 0),
      subtotal: items.reduce((sum, i) => sum + i.price * i.qty, 0),
      addItem: (item) => dispatch({ type: "ADD", item }),
      setQty: (id, qty) => dispatch({ type: "SET_QTY", id, qty }),
      removeItem: (id) => dispatch({ type: "REMOVE", id }),
      clear: () => dispatch({ type: "CLEAR" }),
    }),
    [items, ready],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
