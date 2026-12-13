import { Link } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import { formatINR } from '../../utils/format';

export default function OrderConfirmation({ order }) {
  const { showToast } = useToast();
  const copy = async () => {
    try { await navigator.clipboard.writeText(order.orderId); showToast(`Order ID ${order.orderId} copied!`); }
    catch { showToast(`Order ID: ${order.orderId}`); }
  };
  const a = order.address;
  return (
    <div className="order-success-wrap">
      <div className="order-success-hero">
        <div className="order-check-icon"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg></div>
        <span className="eyebrow" style={{ color: 'var(--good)' }}>THANK YOU FOR YOUR PURCHASE</span>
        <h2 style={{ fontSize: 28, margin: '6px 0 10px' }}>Order Successfully Placed!</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 14, maxWidth: 560, margin: '0 auto' }}>We&apos;ve received your order and our logistics team is preparing it for rapid dispatch.</p>
        <div className="order-id-tag">
          <span>Order ID: <strong data-testid="order-id">{order.orderId}</strong></span>
          <button type="button" className="copy-id-btn" onClick={copy}>Copy</button>
        </div>
        <div className="order-timeline">
          <div className="ot-step done"><div className="ot-step-dot" /><div className="ot-step-title">Order Confirmed</div><div className="ot-step-sub">{order.datePlaced}</div></div>
          <div className="ot-step active"><div className="ot-step-dot" /><div className="ot-step-title">Processing</div><div className="ot-step-sub">Warehouse Bengaluru</div></div>
          <div className="ot-step"><div className="ot-step-dot" /><div className="ot-step-title">Shipped</div><div className="ot-step-sub">Bluedart Express</div></div>
          <div className="ot-step"><div className="ot-step-dot" /><div className="ot-step-title">Expected Delivery</div><div className="ot-step-sub">{order.estimatedDelivery}</div></div>
        </div>
      </div>

      <div className="order-details-grid">
        <div className="order-detail-card">
          <h4>Delivery Address</h4>
          <p><strong>{a.fullName}</strong> ({a.type.toUpperCase()})</p>
          <p>{a.street}{a.landmark ? `, ${a.landmark}` : ''}</p>
          <p>{a.city}, {a.state} - {a.pin}</p>
          <p style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, marginTop: 6, color: 'var(--text)' }}>Phone: +91 {a.phone}</p>
        </div>
        <div className="order-detail-card">
          <h4>Payment &amp; Invoice</h4>
          <p>Payment Mode: <strong>{order.payment.method}</strong></p>
          <p>Payment Status: <span style={{ color: order.payment.status.includes('Paid') ? 'var(--good)' : 'var(--coral)', fontWeight: 700 }}>{order.payment.status}</span></p>
          <p>Total: <strong style={{ fontFamily: "'IBM Plex Mono', monospace", color: 'var(--cyan)' }}>₹{formatINR(order.total)}</strong></p>
        </div>
      </div>

      <div className="order-items-card">
        <h4>Items in this order</h4>
        {order.items.map((it) => (
          <div className="order-item-row" key={it.id}>
            <div className="order-item-left">
              <img className="order-item-thumb" src={it.photo} alt={it.name} />
              <div><div className="order-item-name">{it.name}</div><div className="order-item-qty">Qty: {it.qty} × ₹{formatINR(it.price)}</div></div>
            </div>
            <div className="order-item-price">₹{formatINR(it.price * it.qty)}</div>
          </div>
        ))}
      </div>

      <div className="order-cta-row">
        <Link to={`/contact?order=${order.orderId}`} className="btn btn-primary">Track Order Status</Link>
        <button type="button" className="btn btn-ghost" onClick={() => window.print()}>Print Receipt / Invoice</button>
        <Link to="/shop" className="btn btn-ghost">Continue Shopping</Link>
      </div>
    </div>
  );
}
