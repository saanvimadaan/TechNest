import { memo } from 'react';
import ProductCard from './ProductCard';
import useProductActions from '../hooks/useProductActions';
import { useWishlist } from '../context/WishlistContext';

/** Pure list renderer: takes already-filtered products, wires the shared stable handlers. */
function ProductGrid({ products, id }) {
  const { ids } = useWishlist();
  const { addToCart, toggleWish } = useProductActions();
  return (
    <div className="prod-grid" id={id}>
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} index={i} wished={ids.includes(p.id)} onToggleWish={toggleWish} onAdd={addToCart} />
      ))}
    </div>
  );
}

export default memo(ProductGrid);
