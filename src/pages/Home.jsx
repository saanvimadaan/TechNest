import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Reveal from '../components/Reveal';
import ProductGrid from '../components/ProductGrid';
import HeroMarquee from '../components/HeroMarquee';
import DealCountdown from '../components/DealCountdown';
import NewsletterForm from '../components/NewsletterForm';
import { ErrorState, ProductSkeletons } from '../components/AsyncStates';
import { useProducts } from '../context/ProductsContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { CATEGORIES } from '../utils/format';

const CATEGORY_CARDS = [
  { key: 'phones', img: 'photo-1510717029971-27681a0e9da9', alt: 'Smartphones', icon: <><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" /></> },
  { key: 'computing', img: 'photo-1571855193796-c58af0844132', alt: 'Laptops and Computing', icon: <><rect x="3" y="4" width="18" height="12" rx="1.5" /><path d="M2 20h20" /></> },
  { key: 'audio', img: 'photo-1505740420928-5e560c06d30e', alt: 'Audio and Headphones', icon: <><path d="M4 14a8 8 0 0 1 16 0" /><rect x="2" y="14" width="6" height="7" rx="1.5" /><rect x="16" y="14" width="6" height="7" rx="1.5" /></> },
  { key: 'wearables', img: 'photo-1698729616358-4fadac492844', alt: 'Wearables and Smartwatches', icon: <><rect x="7" y="3" width="10" height="7" rx="1.5" /><path d="M9 15h6M9 19h6" /><circle cx="12" cy="16.5" r="4" /></> },
  { key: 'home', img: 'photo-1542483381-41a479b1fb88', alt: 'Smart Home Devices', icon: <><path d="M3 9l9-6 9 6-9 6-9-6Z" /><path d="M3 9v6l9 6 9-6V9" /></> },
  { key: 'gaming', img: 'photo-1675701299008-7958c985f955', alt: 'Gaming Consoles and Gear', icon: <><rect x="2" y="6" width="20" height="12" rx="2" /><path d="M6 10v4M10 10v4M14 10l4 4M18 10l-4 4" /></> },
];

const FEATURES = [
  ['Free, fast shipping', 'Every order over ₹4,999 ships free, with most gadgets landing on your doorstep in 2–4 days.', <path key="a" d="M2.5 3h2l2.7 12.4a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L21.5 8H6" />],
  ['2-year warranty', 'Every device we sell is covered, no questions asked, no fine print to dig through.', <path key="b" d="M12 2 4 5v6c0 5 3.5 8.5 8 11 4.5-2.5 8-6 8-11V5l-8-3Z" />],
  ['Secure checkout', 'Encrypted payments and buyer protection on every single order, every single time.', <g key="c"><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></g>],
  ['Real human support', 'A support team that picks up, seven days a week — no chatbot mazes, ever.', <path key="d" d="M12 22a10 10 0 1 0-10-10c0 2 .6 3.9 1.6 5.5L2 22l4.7-1.5A9.96 9.96 0 0 0 12 22Z" />],
];

const Check = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>;

export default function Home() {
  useDocumentTitle('');
  const { products, status, error, reload } = useProducts();
  const [filter, setFilter] = useState('all');

  // useMemo: don't re-filter the catalogue on unrelated re-renders.
  const visible = useMemo(() => (filter === 'all' ? products : products.filter((p) => p.cat === filter)), [products, filter]);

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <span className="eyebrow">SMART LIVING, WIRED IN</span>
            <h1>Your Home for <span className="grad">Smart Electronics</span></h1>
            <p>From everyday gadgets to serious upgrades — TechNest curates the tech that fits your life, backed by real warranties and a team that actually answers.</p>
            <div className="hero-ctas">
              <Link to="/#trending" className="btn btn-primary">
                Shop Trending
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </Link>
              <Link to="/#categories" className="btn btn-ghost">Browse Categories</Link>
            </div>
            <div className="trust-row">
              <div className="trust-item"><Check />Free shipping over ₹4,999</div>
              <div className="trust-item"><Check />2-year warranty</div>
              <div className="trust-item"><Check />30-day returns</div>
            </div>
          </div>
          <div className="hero-shot"><div className="hero-shot-glow" /></div>
        </div>
      </section>

      <HeroMarquee products={products} />

      <section className="section" id="categories">
        <div className="wrap">
          <Reveal className="section-head">
            <div><span className="eyebrow">BROWSE</span><h2>Shop by category</h2></div>
            <p>Six aisles, zero clutter — jump straight to what you&apos;re actually looking for.</p>
          </Reveal>
          <div className="cat-grid">
            {CATEGORY_CARDS.map((c) => (
              <Reveal as={Link} to={`/shop?cat=${c.key}`} className="cat-card" key={c.key}>
                <div className="photo"><img src={`https://images.unsplash.com/${c.img}?q=80&w=500&auto=format&fit=crop`} alt={c.alt} loading="lazy" /></div>
                <div className="cat-card-inner">
                  <div className="cat-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">{c.icon}</svg></div>
                  <span>{CATEGORIES.find((x) => x.key === c.key).label}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="trending">
        <div className="wrap">
          <Reveal className="section-head">
            <div><span className="eyebrow">RIGHT NOW</span><h2>Trending this week</h2></div>
            <Link to="/shop" className="section-link">View all products
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </Link>
          </Reveal>

          <div className="tabs" role="tablist" aria-label="Filter trending products">
            {[{ key: 'all', label: 'All' }, ...CATEGORIES].map((t) => (
              <button key={t.key} type="button" role="tab" aria-selected={filter === t.key} className={`tab${filter === t.key ? ' active' : ''}`} onClick={() => setFilter(t.key)}>
                {t.label}
              </button>
            ))}
          </div>

          {status === 'loading' && <ProductSkeletons count={8} />}
          {status === 'error' && <ErrorState title="Couldn't load products" message={error} onRetry={reload} />}
          {status === 'success' && <ProductGrid products={visible} />}
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <Reveal className="deal-banner">
          <div className="photo"><img src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1400&auto=format&fit=crop" alt="Headphones close up" loading="lazy" /></div>
          <div className="deal-left">
            <span className="eyebrow">DEAL OF THE WEEK</span>
            <h3>Nest Buds Pro — 30% off, this week only</h3>
            <p>Active noise cancelling earbuds with 36-hour case battery. Ends when the clock hits zero.</p>
          </div>
          <DealCountdown />
        </Reveal>
      </section>

      <section className="section" id="why">
        <div className="wrap">
          <Reveal className="section-head"><div><span className="eyebrow">WHY TECHNEST</span><h2>Built around the way you actually shop</h2></div></Reveal>
          <div className="feat-grid">
            {FEATURES.map(([title, text, icon]) => (
              <Reveal className="feat-card" key={title}>
                <div className="feat-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">{icon}</svg></div>
                <h4>{title}</h4>
                <p>{text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <NewsletterForm />
    </>
  );
}
