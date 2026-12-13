import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { KEYS, readJSON, writeJSON } from '../services/storage';

const WishlistContext = createContext(null);
const load = () => {
  const saved = readJSON(KEYS.wishlist, []);
  return Array.isArray(saved) ? saved : [];
};

export function WishlistProvider({ children }) {
  const [ids, setIds] = useState(load);

  useEffect(() => { writeJSON(KEYS.wishlist, ids); }, [ids]);
  useEffect(() => {
    const onStorage = (e) => { if (e.key === KEYS.wishlist) setIds(load()); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  /** Functional update keeps this callback identity stable forever (good for React.memo children). */
  const toggle = useCallback((id) => {
    setIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);
  const value = useMemo(() => ({ ids, toggle, has: (id) => ids.includes(id) }), [ids, toggle]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used inside <WishlistProvider>');
  return ctx;
}
