import Field from './Field';

const BANKS = ['HDFC', 'ICICI', 'SBI', 'Axis', 'Kotak', 'Airtel'];
const OTHER_BANKS = ['Bank of Baroda', 'Canara Bank', 'Punjab National Bank', 'Union Bank of India', 'IndusInd Bank', 'Federal Bank', 'IDFC FIRST Bank', 'Yes Bank'];
export const UPI_APPS = { gpay: ['⚡ GPay', 'user@okaxis'], phonepe: ['🟣 PhonePe', 'user@ybl'], paytm: ['🔵 Paytm', '9876543210@paytm'], qr: ['📷 Scan QR', ''] };

const formatCard = (v) => (v.replace(/\D/g, '').slice(0, 16).match(/.{1,4}/g) || []).join(' ');
const formatExpiry = (v) => { const d = v.replace(/\D/g, '').slice(0, 4); return d.length >= 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; };

function Option({ id, active, onSelect, title, sub, badge, right, children }) {
  return (
    <div className={`payment-option${active ? ' active' : ''}`} data-method={id}>
      <div className="payment-header" role="radio" aria-checked={active} tabIndex={0} onClick={() => onSelect(id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(id); } }}>
        <div className="payment-header-left">
          <div className="payment-radio" />
          <div>
            <div className="payment-title">{title}{badge}</div>
            <div className="payment-sub">{sub}</div>
          </div>
        </div>
        {right && <div className="payment-icon-group">{right}</div>}
      </div>
      {active && <div className="payment-subpanel">{children}</div>}
    </div>
  );
}

export default function PaymentSection({ pay, errors, onChange, onVerifyUpi, onRefreshCaptcha, addressSummary, onChangeAddress }) {
  const set = (name) => (e) => onChange(name, e.target.value);
  const badge = (text, color, bg) => <span className="checkout-badge" style={{ background: bg, color, marginLeft: 8 }}>{text}</span>;

  return (
    <div className="checkout-box">
      <div className="checkout-box-header">
        <div>
          <div className="checkout-box-title">Payment Mode</div>
          <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>Select your preferred payment method</div>
        </div>
        <span className="checkout-badge">100% SECURE</span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-alt)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 16px', marginBottom: 18, fontSize: 13 }}>
        <div>
          <span style={{ color: 'var(--text-faint)', fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: "'IBM Plex Mono', monospace" }}>DELIVERING TO:</span>
          <div style={{ fontWeight: 700, color: 'var(--text)', marginTop: 2 }}>{addressSummary}</div>
        </div>
        <button type="button" className="btn btn-ghost" style={{ padding: '4px 10px', fontSize: 11.5 }} onClick={onChangeAddress}>Change</button>
      </div>

      <div className="payment-methods-list" role="radiogroup" aria-label="Payment method">
        <Option id="upi" active={pay.method === 'upi'} onSelect={(m) => onChange('method', m)} title="UPI / QR Code" badge={badge('FASTEST', 'var(--cyan)', 'var(--cyan-soft)')} sub="Google Pay, PhonePe, Paytm, BHIM, Cred" right={<span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, fontWeight: 700, color: 'var(--cyan)' }}>0% FEE</span>}>
          <div className="upi-quick-apps">
            {Object.entries(UPI_APPS).map(([key, [label]]) => (
              <button type="button" key={key} className={`upi-app-btn${pay.upiApp === key ? ' active' : ''}`} onClick={() => onChange('upiApp', key)}><span>{label}</span></button>
            ))}
          </div>
          {pay.upiApp === 'qr' ? (
            <div className="qr-container">
              <p style={{ fontSize: 12.5, color: 'var(--text)', marginTop: 8, fontWeight: 600 }}>Scan with any UPI app to pay</p>
              <span style={{ fontSize: 11, color: 'var(--text-faint)', fontFamily: "'IBM Plex Mono', monospace" }}>QR code active for 10:00</span>
            </div>
          ) : (
            <>
              <Field label="Enter UPI ID / VPA" error={errors.upiId}>
                {(p) => (
                  <div className="upi-inline-form">
                    <input type="text" placeholder="name@okhdfcbank" {...p} value={pay.upiId} onChange={set('upiId')} />
                    <button type="button" className="btn btn-ghost" style={{ padding: '0 16px', fontSize: 12 }} onClick={onVerifyUpi} disabled={pay.upiVerifying}>
                      {pay.upiVerifying ? 'Verifying...' : pay.upiVerified ? 'Verified ✓' : 'Verify'}
                    </button>
                  </div>
                )}
              </Field>
              {pay.upiVerified && <div className="upi-verify-badge" style={{ display: 'flex' }}><span>Verified Account (TechNest Secure Pay)</span></div>}
            </>
          )}
        </Option>

        <Option id="card" active={pay.method === 'card'} onSelect={(m) => onChange('method', m)} title="Credit or Debit Card" sub="Visa, Mastercard, RuPay, Maestro, Diners" right={<><span className="card-brand-tag">VISA</span><span className="card-brand-tag">MC</span><span className="card-brand-tag">RuPay</span></>}>
          <div className="addr-grid">
            <Field label="Card Number" full error={errors.number}>{(p) => <input type="text" inputMode="numeric" placeholder="4111 1111 1111 1111" maxLength={19} autoComplete="cc-number" {...p} value={pay.number} onChange={(e) => onChange('number', formatCard(e.target.value))} />}</Field>
            <Field label="Name on Card" full error={errors.holder}>{(p) => <input type="text" placeholder="Name as printed on card" autoComplete="cc-name" {...p} value={pay.holder} onChange={set('holder')} />}</Field>
            <Field label="Valid Thru (MM/YY)" error={errors.expiry}>{(p) => <input type="text" inputMode="numeric" placeholder="08/29" maxLength={5} autoComplete="cc-exp" {...p} value={pay.expiry} onChange={(e) => onChange('expiry', formatExpiry(e.target.value))} />}</Field>
            <Field label="CVV (3 Digits)" error={errors.cvv}>{(p) => <input type="password" inputMode="numeric" placeholder="•••" maxLength={4} autoComplete="cc-csc" {...p} value={pay.cvv} onChange={(e) => onChange('cvv', e.target.value.replace(/\D/g, ''))} />}</Field>
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-faint)', marginTop: 4 }}>🔒 Demo checkout — no real payment is processed and card details are never stored.</div>
        </Option>

        <Option id="netbanking" active={pay.method === 'netbanking'} onSelect={(m) => onChange('method', m)} title="Net Banking" sub="All major Indian banks supported">
          <div className="bank-grid">
            {BANKS.map((b) => <button type="button" key={b} className={`bank-btn${pay.bank === b && !pay.otherBank ? ' active' : ''}`} onClick={() => { onChange('bank', b); onChange('otherBank', ''); }}>{b === 'SBI' ? 'SBI' : `${b} Bank`}</button>)}
          </div>
          <Field label="Or select from other banks">
            {(p) => (
              <select {...p} value={pay.otherBank} onChange={set('otherBank')}>
                <option value="">Select a bank…</option>
                {OTHER_BANKS.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            )}
          </Field>
        </Option>

        <Option id="cod" active={pay.method === 'cod'} onSelect={(m) => onChange('method', m)} title="Cash on Delivery (COD)" badge={badge('NO ADVANCE PAYMENT', 'var(--good)', 'rgba(74,222,128,0.15)')} sub="Pay in cash or UPI to delivery executive at your doorstep">
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 10 }}>Please keep exact cash or pay via UPI QR code directly to the courier executive upon delivery.</p>
          <div className="cod-captcha-wrap">
            <div className="cod-captcha-code" aria-label="Verification code">{pay.captcha}</div>
            <Field label="Enter code to confirm COD" error={errors.captchaInput}>
              {(p) => <input type="text" inputMode="numeric" placeholder="Enter code" maxLength={4} style={{ width: 130, fontFamily: "'IBM Plex Mono', monospace", fontSize: 15, fontWeight: 700, textAlign: 'center' }} {...p} value={pay.captchaInput} onChange={(e) => onChange('captchaInput', e.target.value.replace(/\D/g, ''))} />}
            </Field>
            <button type="button" className="btn btn-ghost" title="Refresh code" style={{ padding: '8px 12px', fontSize: 12 }} onClick={onRefreshCaptcha}>↻ New</button>
          </div>
        </Option>

        <Option id="emi" active={pay.method === 'emi'} onSelect={(m) => onChange('method', m)} title="EMI / Pay Later" badge={badge('NO COST EMI', 'var(--coral)', 'var(--coral-soft)')} sub="Easy monthly installments on credit/debit cards">
          <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6 }}>
            Enjoy 3 to 12 months No Cost EMI across all major banks. Available for orders above ₹3,000.
            <div style={{ marginTop: 8, padding: 10, background: 'var(--bg-alt)', borderRadius: 8, border: '1px solid var(--border)' }}>✨ Selected Plan: <strong>3 Months @ 0% Interest</strong> (No processing fee)</div>
          </div>
        </Option>
      </div>
    </div>
  );
}
