import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Breadcrumb } from '../components/PageHero';
import Reveal from '../components/Reveal';
import ProductGrid from '../components/ProductGrid';
import { EmptyState, ErrorState, PageLoader } from '../components/AsyncStates';
import { useCart } from '../context/CartContext';
import { useProducts } from '../context/ProductsContext';
import { useToast } from '../context/ToastContext';
import { useWishlist } from '../context/WishlistContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { discountPercent, formatINR, stars } from '../utils/format';

const TABS = [['desc', 'Description'], ['specs', 'Specifications'], ['reviews', 'Reviews']];

function ProductView({ product, related }) {
  const { add } = useCart();
  const { ids, toggle } = useWishlist();
  const { showToast } = useToast();
  const [qty, setQty] = useState(1);
  const [activePhoto, setActivePhoto] = useState(0);
  const [tab, setTab] = useState('desc');
  const photos = product.photos?.length ? product.photos : [product.photo];
  const wished = ids.includes(product.id);
  const pct = discountPercent(product.price, product.old);

  return (
    <>
      <section className="section" style={{ paddingBottom: 0 }}>
        <div className="wrap">
          <Breadcrumb trail={[{ label: 'Home', to: '/' }, { label: 'Shop', to: '/shop' }, { label: product.catLabel, to: `/shop?cat=${product.cat}` }, { label: product.name }]} />
          <div className="pd-grid">
            <div className="pd-media">
              <div className="photo main-photo-frame"><img src={photos[activePhoto]} alt={product.name} /></div>
              <div className="pd-thumbs">
                {photos.map((src, i) => (
                  <button key={src} type="button" className={`pd-thumb${i === activePhoto ? ' active' : ''}`} aria-label={`View picture ${i + 1}`} aria-pressed={i === activePhoto} onClick={() => setActivePhoto(i)}>
                    <div className="photo"><img src={src} alt={`${product.name} view ${i + 1}`} loading="lazy" /></div>
                  </button>
                ))}
              </div>
            </div>

            <div className="pd-info">
              <Link to={`/shop?cat=${product.cat}`} className="pd-cat">{product.catLabel}</Link>
              <h1>{product.name}</h1>
              <div className="pd-rating"><span className="stars" aria-hidden="true">{stars(product.rating)}</span> {product.rating} · {product.reviews} reviews</div>
              <p className="pd-tagline">{product.tagline}</p>
              <div className="pd-price-row">
                <span className="pd-price">₹{formatINR(product.price)}</span>
                {product.old ? <span className="pd-price-old">₹{formatINR(product.old)}</span> : null}
              </div>
              {pct > 0 ? <div className="pd-save">You save ₹{formatINR(product.old - product.price)} ({pct}%)</div> : <div style={{ marginBottom: 24 }} />}
              <div className="pd-stock">{product.stock ? 'In stock, ships in 2–4 days' : 'Out of stock'}</div>

              <div className="pd-actions">
                <div className="qty-control">
                  <button type="button" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                  <span className="qty-val" aria-live="polite" data-testid="qty-value">{qty}</span>
                  <button type="button" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(10, q + 1))}>+</button>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!product.stock}
                  onClick={() => { add(product.id, qty); showToast(`${qty} × ${product.name} added to cart`); }}
                >
                  Add to cart
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                </button>
                <button
                  type="button"
                  className={`icon-btn wish-btn${wished ? ' active' : ''}`}
                  style={{ position: 'static' }}
                  aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
                  aria-pressed={wished}
                  onClick={() => { toggle(product.id); showToast(wished ? `${product.name} removed from wishlist` : `${product.name} saved to wishlist`); }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 1 0-7.8 7.8l1 1L12 21l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8Z" /></svg>
                </button>
              </div>

              <div className="pd-trust">
                {['Free shipping over ₹4,999', '2-year warranty', '30-day returns'].map((t) => (
                  <div className="trust-item" key={t}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>{t}</div>
                ))}
              </div>
            </div>
          </div>

          <div className="pd-tabs">
            <div className="pd-tab-nav" role="tablist">
              {TABS.map(([key, label]) => (
                <button key={key} type="button" role="tab" aria-selected={tab === key} className={`pd-tab-btn${tab === key ? ' active' : ''}`} onClick={() => setTab(key)}>{label}</button>
              ))}
            </div>
            <div className={`pd-tab-panel${tab === 'desc' ? ' active' : ''}`} role="tabpanel"><p>{product.desc}</p></div>
            <div className={`pd-tab-panel${tab === 'specs' ? ' active' : ''}`} role="tabpanel">
              <table className="spec-table"><tbody>{product.specs.map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}</tbody></table>
            </div>
            <div className={`pd-tab-panel${tab === 'reviews' ? ' active' : ''}`} role="tabpanel">
              <p>{product.reviews} customers have rated this {product.rating} out of 5 stars on average. 100% verified customer ratings.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="related">
        <div className="wrap">
          <Reveal className="section-head"><div><span className="eyebrow">YOU MIGHT ALSO LIKE</span><h2>More from this category</h2></div></Reveal>
          <ProductGrid products={related} />
        </div>
      </section>
    </>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const { products, status, error, reload, getById } = useProducts();
  const product = getById(id);
  useDocumentTitle(product?.name);

  if (status === 'loading') return <PageLoader label="Loading product…" />;
  if (status === 'error') return <div className="wrap" style={{ padding: '80px 0' }}><ErrorState title="Couldn't load this product" message={error} onRetry={reload} /></div>;
  if (!product) {
    return <div className="wrap" style={{ padding: '80px 0' }}><EmptyState title="Product not found" message="That product doesn't exist or was removed." actionLabel="Back to the shop" actionTo="/shop" /></div>;
  }
  const same = products.filter((p) => p.cat === product.cat && p.id !== product.id);
  const related = (same.length ? same : products.filter((p) => p.id !== product.id)).slice(0, 4);
  // key={id}: switching products remounts the view so qty/tab/photo state resets cleanly.
  return <ProductView key={product.id} product={product} related={related} />;
}
