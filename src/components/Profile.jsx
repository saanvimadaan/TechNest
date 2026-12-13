import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useWishlist } from '../context/WishlistContext';
import { clearSavedAddress, getOrderStatus, getSavedAddress, getUserOrders } from '../services/orders';
import { formatINR } from '../utils/format';

function OrderRow({ o }) {
  const st = getOrderStatus(o);
  const a = o.address || {};
  return (
    <details className="pf-order">
      <summary>
        <span className="pf-order-id">{o.orderId}</span>
        <span className="pf-order-date">{o.datePlaced}</span>
        <span className={`pf-pill pf-status-${st.step}`}>{st.label}</span>
        <span className="pf-order-total">₹{formatINR(o.total)}</span>
      </summary>
      <div className="pf-order-body">
        <div className="pf-track">{st.steps.map((label, i) => <div key={label} className={`pf-track-step${i < st.step ? ' done' : ''}`}><span />{label}</div>)}</div>
        {(o.items || []).map((it) => (
          <div className="pf-item" key={it.id}>
            <img src={it.photo} alt={it.name} />
            <div className="pf-item-info"><div>{it.name}</div><div className="pf-muted">Qty {Number(it.qty)} × ₹{formatINR(it.price)}</div></div>
            <div>₹{formatINR(it.price * it.qty)}</div>
          </div>
        ))}
        <div className="pf-sums">
          <div><span>Subtotal</span><span>₹{formatINR(o.subtotal)}</span></div>
          <div><span>Shipping</span><span>{o.shipping ? `₹${formatINR(o.shipping)}` : 'Free'}</span></div>
          {o.discount ? <div><span>Discount</span><span>−₹{formatINR(o.discount)}</span></div> : null}
          <div className="pf-sum-total"><span>Total</span><span>₹{formatINR(o.total)}</span></div>
        </div>
        <div className="pf-order-meta">
          <div><strong>Deliver to:</strong> {a.fullName}, {a.street}, {a.city} - {a.pin}</div>
          <div><strong>Payment:</strong> {o.payment?.method} · {o.payment?.status}</div>
          <div><strong>Estimated delivery:</strong> {o.estimatedDelivery}</div>
        </div>
        <Link className="btn btn-ghost pf-track-btn" to={`/contact?order=${encodeURIComponent(o.orderId)}`}>Track / get help with this order</Link>
      </div>
    </details>
  );
}

export default function Profile() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const { ids } = useWishlist();
  const { showToast } = useToast();
  const [addr, setAddr] = useState(() => getSavedAddress(user));
  const orders = getUserOrders(user);

  return (
    <div className="auth-card profile-card">
      <div className="pf-head">
        <div className="pf-avatar">{user.name?.charAt(0).toUpperCase() || 'U'}</div>
        <h2>{user.name}</h2>
        <span className="pf-email">{user.email}</span>
        <div><span className="pf-badge">MEMBER SINCE {(user.joinedAt || '').toUpperCase()}</span></div>
      </div>
      <div className="pf-stats">
        <Link to="/cart" className="pf-stat"><div className="pf-stat-num" style={{ color: 'var(--coral)' }}>{count}</div><div className="pf-stat-label">In Cart</div></Link>
        <Link to="/shop#wishlist" className="pf-stat"><div className="pf-stat-num" style={{ color: 'var(--cyan)' }}>{ids.length}</div><div className="pf-stat-label">Wishlist</div></Link>
        <a href="#orderHistory" className="pf-stat"><div className="pf-stat-num" style={{ color: 'var(--violet)' }} data-testid="order-count">{orders.length}</div><div className="pf-stat-label">Orders</div></a>
      </div>

      <h3 className="pf-section-title">Saved delivery address</h3>
      <div className="pf-box">
        {addr ? (
          <>
            <div className="pf-addr-top"><strong>{addr.fullName}</strong><span className="pf-pill">{(addr.type || 'Home').toUpperCase()}</span></div>
            <div>{addr.street}{addr.landmark ? `, ${addr.landmark}` : ''}</div>
            <div>{addr.city}, {addr.state} - {addr.pin}</div>
            <div className="pf-muted">Phone: +91 {addr.phone}</div>
            <button type="button" className="pf-link-btn" onClick={() => { clearSavedAddress(user); setAddr(null); showToast('Saved address removed'); }}>Remove saved address</button>
          </>
        ) : <p className="pf-empty">No saved address yet. Tick “Save this address” at checkout and it will appear here.</p>}
      </div>

      <h3 className="pf-section-title" id="orderHistory">Order history</h3>
      {orders.length
        ? orders.map((o) => <OrderRow key={o.orderId} o={o} />)
        : <div className="pf-box"><p className="pf-empty">You haven’t placed any orders yet. <Link to="/shop" style={{ color: 'var(--cyan)' }}>Start shopping →</Link></p></div>}

      <div className="pf-actions">
        <Link to="/shop" className="btn btn-primary">Browse Store</Link>
        <Link to="/contact" className="btn btn-ghost">Contact Support</Link>
        <button type="button" className="btn btn-ghost pf-signout" onClick={() => { logout(); showToast('Logged out successfully'); }}>Sign Out</button>
      </div>
    </div>
  );
}
