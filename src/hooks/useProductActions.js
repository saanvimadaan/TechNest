import { useCallback, useRef } from 'react';
import { env } from '../config/env';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useWishlist } from '../context/WishlistContext';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Stable (useCallback) handlers shared by every product grid. Because their identity never
 * changes, React.memo on <ProductCard> can skip re-rendering cards when unrelated state changes.
 */
export default function useProductActions() {
  const { add } = useCart();
  const { ids, toggle } = useWishlist();
  const { showToast } = useToast();
  const idsRef = useRef(ids);
  idsRef.current = ids;

  // Async on purpose: the button shows pending → success (Promise-based UX from the course).
  const addToCart = useCallback(
    async (product, qty = 1) => {
      await delay(env.addToCartDelayMs);
      add(product.id, qty);
      showToast(qty > 1 ? `${qty} × ${product.name} added to cart` : `${product.name} added to cart`);
    },
    [add, showToast],
  );

  const toggleWish = useCallback(
    (product) => {
      const wasWished = idsRef.current.includes(product.id);
      toggle(product.id);
      showToast(wasWished ? `${product.name} removed from wishlist` : `${product.name} saved to wishlist`);
    },
    [toggle, showToast],
  );

  return { addToCart, toggleWish };
}
