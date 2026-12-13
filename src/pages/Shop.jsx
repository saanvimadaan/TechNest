import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHero from '../components/PageHero';
import Reveal from '../components/Reveal';
import ProductGrid from '../components/ProductGrid';
import NewsletterForm from '../components/NewsletterForm';
import { EmptyState, ErrorState, ProductSkeletons } from '../components/AsyncStates';
import { useProducts } from '../context/ProductsContext';
import { useWishlist } from '../context/WishlistContext';
import useDebounce from '../hooks/useDebounce';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { CATEGORIES, CATEGORY_KEYS } from '../utils/format';

const SORTS = {
  popular: (a, b) => b.reviews - a.reviews,
  'price-low': (a, b) => a.price - b.price,
  'price-high': (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating,
};

/** Pure filter+sort — exported for unit tests. */
export function filterProducts(products, { cat = 'all', search = '', sort = 'popular' }) {
  const q = search.trim().toLowerCase();
  const list = products.filter(
    (p) =>
      (cat === 'all' || p.cat === cat) &&
      (!q || [p.name, p.catLabel, p.tagline, p.desc].some((f) => f && f.toLowerCase().includes(q))),
  );
  return [...list].sort(SORTS[sort] || SORTS.popular);
}

export default function Shop() {
  useDocumentTitle('Shop');
  const { products, status, error, reload } = useProducts();
  const { ids } = useWishlist();
  const [params, setParams] = useSearchParams();

  // The URL is the source of truth for category + sort + search → shareable, back-button friendly.
  const catParam = params.get('cat');
  const cat = CATEGORY_KEYS.includes(catParam) ? catParam : 'all';
  const sort = SORTS[params.get('sort')] ? params.get('sort') : 'popular';
  const urlSearch = params.get('search') || '';

  const [searchInput, setSearchInput] = useState(urlSearch);
  const debouncedSearch = useDebounce(searchInput, 250);
  const urlSearchRef = useRef(urlSearch);
  urlSearchRef.current = urlSearch;
  useEffect(() => { setSearchInput(urlSearch); }, [urlSearch]);

  const update = useCallback(
    (patch) => {
      setParams((prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(patch).forEach(([k, v]) => {
          if (!v || v === 'all' || (k === 'sort' && v === 'popular')) next.delete(k);
          else next.set(k, v);
        });
        return next;
      }, { replace: true });
    },
    [setParams],
  );

  // Push the debounced text into the URL — but only when the debounced value itself changed.
  // (`update` changes identity on every navigation, so depending on it alone would re-push a
  // stale value, e.g. right after "Clear filters".)
  const lastPushed = useRef(debouncedSearch);
  useEffect(() => {
    if (lastPushed.current === debouncedSearch) return;
    lastPushed.current = debouncedSearch;
    if (debouncedSearch.trim() !== urlSearchRef.current) update({ search: debouncedSearch.trim() });
  }, [debouncedSearch, update]);

  // An empty box means "no search" immediately — no need to wait for the debounce.
  const activeSearch = searchInput === '' ? '' : debouncedSearch;
  const results = useMemo(() => filterProducts(products, { cat, search: activeSearch, sort }), [products, cat, activeSearch, sort]);
  const wished = useMemo(() => ids.map((id) => products.find((p) => p.id === id)).filter(Boolean), [ids, products]);

  const clearFilters = () => { setSearchInput(''); setParams({}, { replace: true }); };

  return (
    <>
      <PageHero trail={[{ label: 'Home', to: '/' }, { label: 'Shop' }]} eyebrow="FULL CATALOG" title="Shop all electronics">
        <p>Every gadget we carry, in one place — filter by category, sort by what matters, or just search for what you already know you want.</p>
      </PageHero>

      <section className="section" style={{ paddingTop: 44 }}>
        <div className="wrap">
          <div className="filter-bar">
            <div className="filter-pills tabs" role="tablist" aria-label="Product categories">
              {[{ key: 'all', label: 'All' }, ...CATEGORIES].map((t) => (
                <button key={t.key} type="button" role="tab" aria-selected={cat === t.key} className={`tab${cat === t.key ? ' active' : ''}`} onClick={() => update({ cat: t.key })}>
                  {t.label}
                </button>
              ))}
            </div>
            <div className="filter-tools">
              <div className="select-box" style={{ minWidth: 190 }}>
                <input
                  type="search"
                  aria-label="Search the shop"
                  placeholder="Search the shop…"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  style={{ width: '100%', padding: '9px 14px', borderRadius: 999, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)' }}
                />
              </div>
              <span className="result-count" aria-live="polite">{status === 'success' ? `${results.length} product${results.length === 1 ? '' : 's'}` : ' '}</span>
              <div className="select-box">
                <select aria-label="Sort products" value={sort} onChange={(e) => update({ sort: e.target.value })}>
                  <option value="popular">Sort: Popularity</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
            </div>
          </div>

          {status === 'loading' && <ProductSkeletons count={12} />}
          {status === 'error' && <ErrorState title="Couldn't load the catalogue" message={error} onRetry={reload} />}
          {status === 'success' && (results.length
            ? <ProductGrid products={results} />
            : <EmptyState title="No products match that" message="Try a different category or clear your search." actionLabel="Clear filters" onAction={clearFilters} />)}
        </div>
      </section>

      <section className="section" id="wishlist" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Reveal className="section-head"><div><span className="eyebrow">SAVED FOR LATER</span><h2>Your wishlist</h2></div></Reveal>
          {wished.length
            ? <ProductGrid products={wished} />
            : <div className="empty-state"><h4>Nothing saved yet</h4><p>Tap the heart on any product to keep it here for later.</p></div>}
        </div>
      </section>

      <NewsletterForm />
    </>
  );
}
