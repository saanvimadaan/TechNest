import { memo } from 'react';
import { formatINR } from '../../utils/format';

const CartLine = memo(function CartLine({ line, onQty, onRemove }) {
  const { product: p, qty } = line;
  return (
    <div className="cart-line">
      <div className="photo"><img src={p.photo} alt={p.name} loading="lazy" /></div>
      <div>
        <div className="cart-line-name">{p.name}</div>
        <div className="cart-line-cat">{p.catLabel}</div>
        <div className="cart-line-price">₹{formatINR(p.price)} <span style={{ color: 'var(--text-faint)', fontWeight: 400 }}>× {qty} = ₹{formatINR(p.price * qty)}</span></div>
      </div>
      <div className="cart-line-qty">
        <div className="qty-control">
          <button type="button" aria-label={`Decrease quantity of ${p.name}`} onClick={() => onQty(p.id, qty - 1)}>−</button>
          <span className="qty-val">{qty}</span>
          <button type="button" aria-label={`Increase quantity of ${p.name}`} onClick={() => onQty(p.id, qty + 1)}>+</button>
        </div>
      </div>
      <button type="button" className="cart-line-remove" aria-label={`Remove ${p.name}`} onClick={() => onRemove(p)}>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 6" /></svg>
      </button>
    </div>
  );
});

export default function CartLines({ lines, onQty, onRemove }) {
  return <div className="cart-list">{lines.map((l) => <CartLine key={l.id} line={l} onQty={onQty} onRemove={onRemove} />)}</div>;
}
