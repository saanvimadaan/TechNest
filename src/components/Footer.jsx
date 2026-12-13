import { Link } from 'react-router-dom';
import { LogoMark } from './Logo';
import { CATEGORIES } from '../utils/format';

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-brand">
            <Link to="/" className="logo"><LogoMark /><span className="logo-text">Tech<span>Nest</span></span></Link>
            <p>Your home for smart electronics — thoughtfully sourced gadgets, honest pricing, and support that sticks around after the sale.</p>
            <div className="social-row">
              <a href="https://x.com" aria-label="Twitter/X" target="_blank" rel="noreferrer"><svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M18.9 3H22l-7.6 8.7L23 21h-6.9l-5.4-6.6L4.5 21H1.3l8.1-9.3L1 3h7l4.9 6.1L18.9 3Z" /></svg></a>
              <a href="https://instagram.com" aria-label="Instagram" target="_blank" rel="noreferrer"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" /></svg></a>
              <a href="https://youtube.com" aria-label="YouTube" target="_blank" rel="noreferrer"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="5" width="20" height="14" rx="4" /><path d="M10 9l6 3-6 3V9Z" fill="currentColor" stroke="none" /></svg></a>
            </div>
          </div>
          <div className="foot-col">
            <h5>Shop</h5>
            <ul>{CATEGORIES.map((c) => <li key={c.key}><Link to={`/shop?cat=${c.key}`}>{c.label}</Link></li>)}</ul>
          </div>
          <div className="foot-col">
            <h5>Support</h5>
            <ul>
              <li><Link to="/contact">Track Order</Link></li>
              <li><Link to="/contact">Returns</Link></li>
              <li><Link to="/contact">Warranty</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>
          <div className="foot-col">
            <h5>Company</h5>
            <ul>
              <li><Link to="/about">About TechNest</Link></li>
              <li><Link to="/about#careers">Careers</Link></li>
              <li><Link to="/dashboard">Store insights</Link></li>
            </ul>
          </div>
        </div>
        <div className="foot-bottom">
          <span>© 2026 TechNest. All rights reserved.</span>
          <div><a href="#top">Privacy</a><a href="#top">Terms</a><a href="#top">Cookies</a></div>
        </div>
      </div>
    </footer>
  );
}
