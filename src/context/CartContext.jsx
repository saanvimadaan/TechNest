import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';
import { KEYS, readJSON, writeJSON } from '../services/storage';
import { useProducts } from './ProductsContext';

const CartContext = createContext(null);

/** Pure reducer — exported so it can be unit tested without React. */
export function cartReducer(state, action) {
  switch (action.type) {
    case 'add': {
      const qty = action.qty ?? 1;
      return state.some((l) => l.id === action.id)
        ? state.map((l) => (l.id === action.id ? { ...l, qty: l.qty + qty } : l))
        : [...state, { id: action.id, qty }];
    }
    case 'setQty':
      return action.qty <= 0
        ? state.filter((l) => l.id !== action.id)
        : state.map((l) => (l.id === action.id ? { ...l, qty: action.qty } : l));
    case 'remove':
      return state.filter((l) => l.id !== action.id);
    case 'clear':
      return [];
    case 'replace':
      return action.lines;
    default:
      return state;
  }
}

const load = () => {
  const saved = readJSON(KEYS.cart, []);
  return Array.isArray(saved) ? saved : [];
};

export function CartProvider({ children }) {
  const [lines, dispatch] = useReducer(cartReducer, undefined, load);

  useEffect(() => { writeJSON(KEYS.cart, lines); }, [lines]);
  useEffect(() => {
    const onStorage = (e) => { if (e.key === KEYS.cart) dispatch({ type: 'replace', lines: load() }); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const add = useCallback((id, qty = 1) => dispatch({ type: 'add', id, qty }), []);
  const setQty = useCallback((id, qty) => dispatch({ type: 'setQty', id, qty }), []);
  const remove = useCallback((id) => dispatch({ type: 'remove', id }), []);
  const clear = useCallback(() => dispatch({ type: 'clear' }), []);

  const count = useMemo(() => lines.reduce((s, l) => s + l.qty, 0), [lines]);
  const value = useMemo(() => ({ lines, count, add, setQty, remove, clear }), [lines, count, add, setQty, remove, clear]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}

/** Cart lines joined with product data + subtotal (memoised on lines & catalogue). */
export function useCartLines() {
  const { lines } = useCart();
  const { getById } = useProducts();
  return useMemo(() => {
    const joined = lines.map((l) => ({ ...l, product: getById(l.id) })).filter((l) => l.product);
    const subtotal = joined.reduce((s, l) => s + l.product.price * l.qty, 0);
    return { lines: joined, subtotal };
  }, [lines, getById]);
}
