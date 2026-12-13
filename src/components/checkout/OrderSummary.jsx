import { useState } from 'react';
import { formatINR } from '../../utils/format';

export default function OrderSummary({ title, totals, lines, showItems, primaryLabel, onPrimary, onBack, backLabel, busy, onApplyPromo, freeShipThreshold }) {
  const [code, setCode] = useState('');
  return (
    <aside className="cart-summary" aria-label="Order summary">
      <h3>{title}</h3>
      {showItems && (
        <div style={{ marginBottom: 14, paddingBottom: 12, borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: 11.5, fontFamily: "'IBM Plex Mono', monospace", textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 8 }}>
            Items in order ({lines.reduce((s, l) => s + l.qty, 0)})
          </div>
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 6 }}>
            {lines.map((l) => (
              <div key={l.id} style={{ position: 'relative', flexShrink: 0 }}>
                <img src={l.product.photo} alt={l.product.name} width="40" height="40" style={{ width: 40, height: 40, borderRadius: 8, objectFit: 'cover', border: '1px solid var(--border)' }} />
                <span style={{ position: 'absolute', top: -4, right: -4, background: 'var(--violet)', color: '#fff', fontSize: 9.5, fontWeight: 700, width: 16, height: 16, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{l.qty}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="summary-row"><span>Subtotal</span><span className="val">₹{formatINR(totals.subtotal)}</span></div>
      <div className="summary-row"><span>Shipping</span><span className="val">{totals.shipping === 0 ? 'Free' : `₹${formatINR(totals.shipping)}`}</span></div>
      {totals.discount > 0 && <div className="summary-row"><span>Promo discount</span><span className="val">−₹{formatINR(totals.discount)}</span></div>}
      <div className="summary-row total"><span>Total Payable</span><span className="val" data-testid="grand-total">₹{formatINR(totals.total)}</span></div>

      <form className="promo-row" onSubmit={(e) => { e.preventDefault(); onApplyPromo(code); }}>
        <input type="text" aria-label="Promo code" placeholder="Promo code (e.g. NEST10)" value={code} onChange={(e) => setCode(e.target.value)} />
        <button type="submit">Apply</button>
      </form>

      <button type="button" className="btn btn-primary" onClick={onPrimary} disabled={busy}>{primaryLabel}</button>
      {onBack && <button type="button" className="btn btn-ghost" style={{ width: '100%', marginTop: 8 }} onClick={onBack} disabled={busy}>{backLabel}</button>}
      <div className="cart-note">Free express shipping automatically applied over ₹{formatINR(freeShipThreshold)}</div>
      <div className="checkout-trust-badges">
        {['100% Genuine electronics with 2-Year warranty', 'Demo checkout — no real payments are taken', '30-Day hassle-free doorstep returns'].map((t) => (
          <div className="checkout-trust-item" key={t}><span>✓ {t}</span></div>
        ))}
      </div>
    </aside>
  );
}
