import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useProducts } from '../context/ProductsContext';
import useDebounce from '../hooks/useDebounce';
import { formatINR } from '../utils/format';

export default function HeaderSearch({ id }) {
  const { products } = useProducts();
  const navigate = useNavigate();
  const [value, setValue] = useState('');
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);
  const q = useDebounce(value.trim().toLowerCase(), 150);

  const matches = useMemo(
    () =>
      q
        ? products
            .filter((p) => p.name.toLowerCase().includes(q) || p.catLabel.toLowerCase().includes(q) || p.tagline?.toLowerCase().includes(q))
            .slice(0, 5)
        : [],
    [products, q],
  );

  useEffect(() => {
    const onDoc = (e) => { if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('click', onDoc);
    return () => document.removeEventListener('click', onDoc);
  }, []);

  const goToShop = () => {
    const term = value.trim();
    setOpen(false);
    navigate(term ? `/shop?search=${encodeURIComponent(term)}` : '/shop');
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter') { e.preventDefault(); goToShop(); }
    else if (e.key === 'Escape') setOpen(false);
  };

  return (
    <div className="search-box" ref={boxRef}>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
      <input
        id={id}
        type="search"
        role="searchbox"
        aria-label="Search electronics"
        placeholder="Search electronics..."
        value={value}
        autoComplete="off"
        onChange={(e) => { setValue(e.target.value); setOpen(true); }}
        onFocus={() => value && setOpen(true)}
        onKeyDown={onKeyDown}
      />
      <div className={`search-dropdown${open && q ? ' open' : ''}`} data-testid="search-dropdown">
        {open && q && (matches.length ? (
          <>
            <div className="search-drop-header">Found {matches.length} match{matches.length === 1 ? '' : 'es'}</div>
            {matches.map((p) => (
              <Link key={p.id} to={`/product/${p.id}`} className="search-drop-item" onClick={() => setOpen(false)}>
                <div className="search-drop-thumb"><img src={p.photo} alt="" loading="lazy" /></div>
                <div className="search-drop-info">
                  <span className="search-drop-name">{p.name}</span>
                  <span className="search-drop-cat">{p.catLabel}</span>
                </div>
                <span className="search-drop-price">₹{formatINR(p.price)}</span>
              </Link>
            ))}
            <Link to={`/shop?search=${encodeURIComponent(value.trim())}`} className="search-drop-all" onClick={() => setOpen(false)}>
              View all results for &quot;{value.trim()}&quot; →
            </Link>
          </>
        ) : (
          <div className="search-drop-empty">
            <span>No results for &quot;{value.trim()}&quot;</span>
            <Link to={`/shop?search=${encodeURIComponent(value.trim())}`} className="search-drop-link" onClick={() => setOpen(false)}>Browse full shop →</Link>
          </div>
        ))}
      </div>
    </div>
  );
}
