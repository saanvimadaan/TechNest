import { memo, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatINR, stars } from '../utils/format';

/**
 * Performance: wrapped in React.memo. It only re-renders when `product`, `wished` or the
 * (stable, useCallback'd) handlers change — typing in a search box or a ticking timer elsewhere
 * on the page never re-renders the whole grid.
 */
function ProductCard({ product: p, wished, onToggleWish, onAdd, index = 0 }) {
  const [status, setStatus] = useState('idle'); // idle | adding | added

  useEffect(() => {
    if (status !== 'added') return undefined;
    const t = setTimeout(() => setStatus('idle'), 900);
    return () => clearTimeout(t);
  }, [status]);

  const handleAdd = async () => {
    setStatus('adding');
    try {
      await onAdd(p);
      setStatus('added');
    } catch {
      setStatus('idle');
    }
  };

  return (
    <article className="prod-card" style={{ animationDelay: `${Math.min(index, 11) * 40}ms` }}>
      <div className="prod-media photo">
        <Link to={`/product/${p.id}`} aria-label={`View ${p.name}`} style={{ position: 'absolute', inset: 0, zIndex: 2 }}>
          <img src={p.photo} alt={p.name} loading="lazy" decoding="async" />
        </Link>
        {p.badge && <span className={`badge ${p.badgeType === 'blue' ? 'blue' : ''}`}>{p.badge}</span>}
        <button
          type="button"
          className={`wish-btn${wished ? ' active' : ''}`}
          aria-label={wished ? `Remove ${p.name} from wishlist` : `Save ${p.name} to wishlist`}
          aria-pressed={wished}
          onClick={() => onToggleWish(p)}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 1 0-7.8 7.8l1 1L12 21l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8Z" />
          </svg>
        </button>
      </div>
      <div className="prod-info">
        <Link to={`/shop?cat=${p.cat}`} className="prod-cat">{p.catLabel}</Link>
        <Link to={`/product/${p.id}`}><h4 className="prod-name">{p.name}</h4></Link>
        <div className="prod-rating"><span className="stars" aria-hidden="true">{stars(p.rating)}</span> {p.rating} ({p.reviews})</div>
        <div className="prod-bottom">
          <div className="price-row">
            <span className="price">₹{formatINR(p.price)}</span>
            {p.old ? <span className="price-old">₹{formatINR(p.old)}</span> : null}
          </div>
          <button
            type="button"
            className="add-btn"
            disabled={status === 'adding'}
            aria-label={status === 'added' ? `${p.name} added to cart` : `Add ${p.name} to cart`}
            onClick={handleAdd}
          >
            {status === 'idle' ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
            ) : (
              <span style={{ fontSize: 10, fontWeight: 700, whiteSpace: 'nowrap' }}>{status === 'adding' ? 'Wait…' : 'Added!'}</span>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

export default memo(ProductCard);
