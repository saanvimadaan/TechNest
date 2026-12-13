import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchProducts } from '../services/api';

const ProductsContext = createContext(null);

/**
 * Loads the catalogue from the REST API once and shares it app-wide.
 * status: 'loading' | 'success' | 'error' — consumers render skeleton / data / error+retry.
 */
export function ProductsProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', products: [], error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, status: 'loading', error: null }));
    fetchProducts({ signal: controller.signal })
      .then((products) => setState({ status: 'success', products, error: null }))
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setState({ status: 'error', products: [], error: err.message || 'Something went wrong.' });
      });
    return () => controller.abort();
  }, [attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  const byId = useMemo(() => new Map(state.products.map((p) => [p.id, p])), [state.products]);
  const getById = useCallback((id) => byId.get(id), [byId]);

  const value = useMemo(() => ({ ...state, reload, getById }), [state, reload, getById]);
  return <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>;
}

export function useProducts() {
  const ctx = useContext(ProductsContext);
  if (!ctx) throw new Error('useProducts must be used inside <ProductsProvider>');
  return ctx;
}
