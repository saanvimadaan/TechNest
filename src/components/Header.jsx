import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Logo from './Logo';
import HeaderSearch from './HeaderSearch';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import { useWishlist } from '../context/WishlistContext';
import { env } from '../config/env';

export default function Header() {
  const { count } = useCart();
  const { ids } = useWishlist();
  const { user } = useAuth();
  const { toggleTheme } = useTheme();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [bump, setBump] = useState(false);

  // Close the mobile menu on navigation / Escape / resize to desktop.
  useEffect(() => { setMenuOpen(false); }, [pathname]);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    const onResize = () => { if (window.innerWidth > 860) setMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => { document.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); };
  }, []);

  // Little cart "bump" animation whenever the count increases.
  useEffect(() => {
    if (!count) return undefined;
    setBump(true);
    const t = setTimeout(() => setBump(false), 500);
    return () => clearTimeout(t);
  }, [count]);

  return (
    <header>
      <div className="wrap">
        <nav aria-label="Main">
          <Logo />
          <ul className={`nav-links${menuOpen ? ' open' : ''}`} id="navLinks">
            <li className="mobile-search"><HeaderSearch id="mobileSearch" /></li>
            <li><NavLink to="/shop">Shop</NavLink></li>
            <li><Link to="/#trending">Deals</Link></li>
            <li><Link to="/#categories">Categories</Link></li>
            <li><NavLink to="/contact">Support</NavLink></li>
            <li><NavLink to="/about">About</NavLink></li>
            {env.enableDashboard && <li><NavLink to="/dashboard">Insights</NavLink></li>}
          </ul>

          <div className="nav-right">
            <HeaderSearch id="desktopSearch" />
            <Link to="/shop#wishlist" className="icon-btn" aria-label="Wishlist">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 1 0-7.8 7.8l1 1L12 21l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8Z" /></svg>
              <span className="cart-count" data-testid="wish-count">{ids.length}</span>
            </Link>
            <Link to="/cart" className={`icon-btn${bump ? ' bump' : ''}`} aria-label="Cart">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="9" cy="21" r="1.4" /><circle cx="19" cy="21" r="1.4" /><path d="M2.5 3h2l2.7 12.4a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L21.5 8H6" /></svg>
              <span className="cart-count" data-testid="cart-count">{count}</span>
            </Link>
            <Link to="/login" className={`icon-btn${user ? ' logged-in' : ''}`} aria-label={user ? `Account: ${user.name}` : 'Account'} title={user ? `Logged in as ${user.name}` : 'Account'}>
              {user ? (
                <span className="user-avatar-badge">{user.name?.charAt(0).toUpperCase() || 'U'}</span>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 20c0-4.4 3.6-7 8-7s8 2.6 8 7" /></svg>
              )}
            </Link>
            <button type="button" className="icon-btn theme-toggle" aria-label="Toggle light mode" onClick={toggleTheme}>
              <svg className="icon-moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" /></svg>
              <svg className="icon-sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" /></svg>
            </button>
            <button
              type="button"
              className={`burger icon-btn${menuOpen ? ' active' : ''}`}
              aria-label="Menu"
              aria-expanded={menuOpen}
              aria-controls="navLinks"
              onClick={(e) => { e.stopPropagation(); setMenuOpen((o) => !o); }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" /></svg>
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}
