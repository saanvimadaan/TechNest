import { memo } from 'react';
import { Link } from 'react-router-dom';
import { discountPercent, formatINR } from '../utils/format';

function MarqueeItem({ p }) {
  const pct = discountPercent(p.price, p.old);
  let delta;
  if (pct) delta = <span className="mm-delta down">−{pct}%</span>;
  else if (p.badge === 'New') delta = <span className="mm-delta new">NEW</span>;
  else delta = <span className="mm-delta flat">★ {p.rating}</span>;
  return (
    <Link className="hero-marquee-item" to={`/product/${p.id}`} tabIndex={-1}>
      <img src={p.photo} alt="" loading="lazy" />
      <div className="mm-info"><span className="mm-name">{p.name}</span><span className="mm-cat">{p.catLabel}</span></div>
      <span className="mm-price">₹{formatINR(p.price)}</span>
      {delta}
    </Link>
  );
}

function HeroMarquee({ products }) {
  if (!products.length) return null;
  return (
    <div className="hero-marquee" aria-label="Live product drops">
      <div className="hero-marquee-label"><span className="live-dot" />LIVE DROPS</div>
      <div className="hero-marquee-viewport">
        <div className="hero-marquee-track">
          {products.map((p) => <MarqueeItem key={p.id} p={p} />)}
          {/* Second copy makes the CSS loop seamless; hidden from assistive tech. */}
          <span style={{ display: 'contents' }} aria-hidden="true">
            {products.map((p) => <MarqueeItem key={`dup-${p.id}`} p={p} />)}
          </span>
        </div>
      </div>
    </div>
  );
}

export default memo(HeroMarquee);
