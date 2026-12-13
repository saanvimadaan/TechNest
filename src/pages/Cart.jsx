import { useCallback, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageHero from '../components/PageHero';
import CartLines from '../components/checkout/CartLines';
import AddressForm from '../components/checkout/AddressForm';
import PaymentSection, { UPI_APPS } from '../components/checkout/PaymentSection';
import OrderSummary from '../components/checkout/OrderSummary';
import OrderConfirmation from '../components/checkout/OrderConfirmation';
import { ErrorState, PageLoader } from '../components/AsyncStates';
import { useAuth } from '../context/AuthContext';
import { useCart, useCartLines } from '../context/CartContext';
import { useProducts } from '../context/ProductsContext';
import { useToast } from '../context/ToastContext';
import { env } from '../config/env';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { generateOrderId, getAllOrders, getSavedAddress, saveAddress, saveOrder } from '../services/orders';
import { calcTotals, promoRate } from '../utils/pricing';
import { validateAddressForm, validateCardForm, validateUpi } from '../utils/validators';

const STEPS = ['Bag', 'Delivery Address', 'Payment Mode', 'Confirmation'];
const emptyAddress = { fullName: '', phone: '', street: '', landmark: '', pin: '', city: '', state: '', type: 'Home' };
const newCaptcha = () => String(Math.floor(1000 + Math.random() * 9000));
const initialPay = () => ({
  method: 'upi', upiApp: 'gpay', upiId: UPI_APPS.gpay[1], upiVerified: false, upiVerifying: false,
  number: '', holder: '', expiry: '', cvv: '', bank: 'HDFC', otherBank: '', captcha: newCaptcha(), captchaInput: '',
});

function describePayment(pay) {
  switch (pay.method) {
    case 'upi': return { method: pay.upiApp === 'qr' ? 'UPI (Scanned QR Code)' : `UPI (${pay.upiId})`, status: 'Paid / Verified' };
    case 'card': return { method: `Credit/Debit Card (ending in ${pay.number.replace(/\s/g, '').slice(-4)})`, status: 'Paid / Verified' };
    case 'netbanking': return { method: `Net Banking (${pay.otherBank || `${pay.bank} Bank`})`, status: 'Paid / Verified' };
    case 'cod': return { method: 'Cash on Delivery (Pay at Doorstep)', status: 'Pending (Pay on Delivery)' };
    default: return { method: 'No Cost EMI (3 Months Plan)', status: 'Paid / Verified' };
  }
}

export default function Cart() {
  useDocumentTitle('Your Cart');
  const navigate = useNavigate();
  const { user } = useAuth();
  const { setQty, remove, clear } = useCart();
  const { status, error, reload } = useProducts();
  const { lines, subtotal } = useCartLines();
  const { showToast } = useToast();

  const [step, setStep] = useState(1);
  const [rate, setRate] = useState(0);
  const [address, setAddress] = useState(() => {
    const saved = getSavedAddress(user);
    return saved ? { ...emptyAddress, ...saved } : { ...emptyAddress, fullName: user?.name || '' };
  });
  const hasSaved = useMemo(() => Boolean(getSavedAddress(user)), [user]);
  const [saveAddr, setSaveAddr] = useState(true);
  const [addrErrors, setAddrErrors] = useState({});
  const [pay, setPay] = useState(initialPay);
  const [payErrors, setPayErrors] = useState({});
  const [placing, setPlacing] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  const totals = useMemo(() => calcTotals(subtotal, rate), [subtotal, rate]);

  // Stable callbacks so memoised <CartLine> rows don't re-render when the user types in a form.
  const onQty = useCallback((id, qty) => setQty(id, qty), [setQty]);
  const onRemove = useCallback((p) => { remove(p.id); showToast(`${p.name} removed from cart`); }, [remove, showToast]);

  const changeAddress = (name, value) => { setAddress((a) => ({ ...a, [name]: value })); setAddrErrors((e) => ({ ...e, [name]: undefined })); };
  const changePay = (name, value) => {
    setPay((p) => ({
      ...p,
      [name]: value,
      ...(name === 'upiApp' && value !== 'qr' ? { upiId: UPI_APPS[value][1], upiVerified: false } : {}),
      ...(name === 'upiId' ? { upiVerified: false } : {}),
    }));
    setPayErrors((e) => ({ ...e, [name]: undefined }));
  };

  const verifyUpi = () => {
    const err = validateUpi(pay.upiId);
    if (err) { setPayErrors((e) => ({ ...e, upiId: err })); return; }
    setPay((p) => ({ ...p, upiVerifying: true }));
    setTimeout(() => { setPay((p) => ({ ...p, upiVerifying: false, upiVerified: true })); showToast('UPI ID successfully verified'); }, 500);
  };

  const goToStep = (target) => {
    if (!lines.length) { showToast('Your cart is empty'); return false; }
    if (target >= 2 && !user) { showToast('Please log in to continue checkout'); navigate('/login', { state: { from: '/cart' } }); return false; }
    if (target === 3) {
      const errs = validateAddressForm(address);
      setAddrErrors(errs);
      if (Object.keys(errs).length) { showToast('Please fix the highlighted address fields'); return false; }
      if (saveAddr) saveAddress(address, user);
    }
    setStep(target);
    window.scrollTo?.({ top: 120, behavior: 'smooth' });
    return true;
  };

  const validatePayment = () => {
    let errs = {};
    if (pay.method === 'card') errs = validateCardForm(pay);
    else if (pay.method === 'upi' && pay.upiApp !== 'qr') { const e = validateUpi(pay.upiId); if (e) errs = { upiId: e }; }
    else if (pay.method === 'cod' && pay.captchaInput !== pay.captcha) errs = { captchaInput: 'That code doesn’t match. Try again or refresh it.' };
    setPayErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const placeOrder = () => {
    if (!user) { goToStep(2); return; }
    if (!validatePayment()) { showToast('Please check your payment details'); return; }
    setPlacing(true);
    setTimeout(() => {
      const delivery = new Date(); delivery.setDate(delivery.getDate() + 3);
      const order = {
        orderId: generateOrderId(new Set(getAllOrders().map((o) => o.orderId))),
        userId: user.id,
        userEmail: user.email,
        placedAt: new Date().toISOString(),
        datePlaced: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
        estimatedDelivery: delivery.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }),
        ...totals,
        address,
        payment: describePayment(pay),
        items: lines.map((l) => ({ id: l.product.id, name: l.product.name, catLabel: l.product.catLabel, price: l.product.price, qty: l.qty, photo: l.product.photo })),
      };
      saveOrder(order);
      clear();
      setPlacedOrder(order);
      setStep(4);
      setPlacing(false);
      showToast(`Order #${order.orderId} placed successfully!`);
      window.scrollTo?.({ top: 80, behavior: 'smooth' });
    }, 750);
  };

  const applyPromo = (code) => {
    const r = promoRate(code);
    setRate(r);
    showToast(r ? `Promo ${code.trim().toUpperCase()} applied — ${Math.round(r * 100)}% off!` : code.trim() ? 'That promo code isn’t valid' : 'Enter a promo code first');
  };

  const primary = {
    1: { label: user ? 'Proceed to Address →' : 'Log in to Checkout →', onClick: () => goToStep(2) },
    2: { label: 'Continue to Payment →', onClick: () => goToStep(3) },
    3: { label: placing ? 'Confirming Order...' : `Place Order & Pay ₹${totals.total.toLocaleString('en-IN')}`, onClick: placeOrder },
  }[step];
  const summaryTitle = { 1: 'Order summary', 2: 'Review & summary', 3: 'Final payment' }[step];

  if (status === 'loading' && !placedOrder) return <PageLoader label="Loading your cart…" />;
  if (status === 'error' && !placedOrder) {
    return <div className="wrap" style={{ padding: '80px 0' }}><ErrorState title="Couldn't load your cart" message={error} onRetry={reload} /></div>;
  }

  return (
    <>
      <PageHero trail={[{ label: 'Home', to: '/' }, { label: 'Cart' }]} eyebrow="READY WHEN YOU ARE" title="Your cart" style={{ paddingBottom: 32 }} />
      <section className="section" style={{ paddingTop: 28 }}>
        <div className="wrap">
          {step === 4 && placedOrder ? (
            <OrderConfirmation order={placedOrder} />
          ) : !lines.length ? (
            <div className="empty-state">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="9" cy="21" r="1.4" /><circle cx="19" cy="21" r="1.4" /><path d="M2.5 3h2l2.7 12.4a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L21.5 8H6" /></svg>
              <h4>Your cart is empty</h4>
              <p>Add a few gadgets from the shop and they&apos;ll show up here.</p>
              <Link to="/shop" className="btn btn-primary">Browse the shop</Link>
            </div>
          ) : (
            <>
              <ol className="checkout-stepper" aria-label="Checkout progress" style={{ listStyle: 'none' }}>
                {STEPS.map((label, i) => {
                  const n = i + 1;
                  const state = n < step ? ' done' : n === step ? ' active' : '';
                  return (
                    <li key={label} style={{ display: 'contents' }}>
                      {i > 0 && <span className="step-arrow" aria-hidden="true">›</span>}
                      <div className={`step-item${state}`} aria-current={n === step ? 'step' : undefined} onClick={n < 4 && n !== step ? () => goToStep(n) : undefined} style={n < 4 ? undefined : { cursor: 'default' }}>
                        <span className="step-num">{n}</span><span className="step-lbl">{label}</span>
                      </div>
                    </li>
                  );
                })}
              </ol>
              <div className="cart-grid">
                <div className="checkout-left-col">
                  {step === 1 && <CartLines lines={lines} onQty={onQty} onRemove={onRemove} />}
                  {step === 2 && <AddressForm values={address} errors={addrErrors} onChange={changeAddress} saveAddr={saveAddr} onSaveAddrChange={setSaveAddr} hasSaved={hasSaved} />}
                  {step === 3 && (
                    <PaymentSection pay={pay} errors={payErrors} onChange={changePay} onVerifyUpi={verifyUpi} onRefreshCaptcha={() => setPay((p) => ({ ...p, captcha: newCaptcha(), captchaInput: '' }))} addressSummary={`${address.fullName}, ${address.city} (${address.pin})`} onChangeAddress={() => setStep(2)} />
                  )}
                </div>
                <OrderSummary
                  title={summaryTitle}
                  totals={totals}
                  lines={lines}
                  showItems={step > 1}
                  primaryLabel={primary.label}
                  onPrimary={primary.onClick}
                  onBack={step > 1 ? () => setStep(step - 1) : null}
                  backLabel={step === 2 ? '← Back to Bag' : '← Change Address'}
                  busy={placing}
                  onApplyPromo={applyPromo}
                  freeShipThreshold={env.freeShippingThreshold}
                />
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
