import Field from './Field';

export const STATES = ['Andhra Pradesh', 'Delhi NCR', 'Gujarat', 'Haryana', 'Karnataka', 'Kerala', 'Maharashtra', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'West Bengal', 'Other'];
const TYPES = [['Home', '🏠 Home (All Day)'], ['Work', '🏢 Work (9am–6pm)'], ['Other', '📍 Other']];

export default function AddressForm({ values, errors, onChange, saveAddr, onSaveAddrChange, hasSaved }) {
  const bind = (name) => ({ name, value: values[name], onChange: (e) => onChange(name, name === 'phone' || name === 'pin' ? e.target.value.replace(/\D/g, '') : e.target.value) });
  return (
    <div className="checkout-box">
      <div className="checkout-box-header">
        <div>
          <div className="checkout-box-title">Delivery Address</div>
          <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>Where should we deliver your order?</div>
        </div>
        <span className="checkout-badge">STEP 2 OF 3</span>
      </div>
      {hasSaved && (
        <div className="saved-addr-card" style={{ marginBottom: 16 }}>
          <div className="saved-addr-info"><h4>Using your saved address</h4><p>Edit any field below to change it for this order.</p></div>
        </div>
      )}
      <form id="addressForm" noValidate onSubmit={(e) => e.preventDefault()} aria-label="Delivery address">
        <div className="addr-grid">
          <Field label="Full Name *" error={errors.fullName}>{(p) => <input type="text" placeholder="e.g. Rahul Sharma" autoComplete="name" {...p} {...bind('fullName')} />}</Field>
          <Field label="Mobile Number (10 digits) *" error={errors.phone}>{(p) => <input type="tel" inputMode="numeric" placeholder="e.g. 9876543210" maxLength={10} autoComplete="tel-national" {...p} {...bind('phone')} />}</Field>
          <Field label="Flat, House No., Building, Street / Road *" full error={errors.street}>{(p) => <input type="text" placeholder="e.g. Flat 402, Nest Orchid, 14th Main Road" autoComplete="street-address" {...p} {...bind('street')} />}</Field>
          <Field label="Locality / Landmark (Optional)">{(p) => <input type="text" placeholder="e.g. Near HSR BDA Complex" {...p} {...bind('landmark')} />}</Field>
          <Field label="PIN Code (6 digits) *" error={errors.pin}>{(p) => <input type="text" inputMode="numeric" placeholder="e.g. 560102" maxLength={6} autoComplete="postal-code" {...p} {...bind('pin')} />}</Field>
          <Field label="City / Town *" error={errors.city}>{(p) => <input type="text" placeholder="e.g. Bengaluru" autoComplete="address-level2" {...p} {...bind('city')} />}</Field>
          <Field label="State *" error={errors.state}>
            {(p) => (
              <select {...p} {...bind('state')}>
                <option value="">Select State</option>
                {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            )}
          </Field>
          <div className="field full-w" style={{ marginBottom: 6 }}>
            <label id="addrTypeLabel">Address Type</label>
            <div className="addr-type-group" role="radiogroup" aria-labelledby="addrTypeLabel">
              {TYPES.map(([type, label]) => (
                <button key={type} type="button" role="radio" aria-checked={values.type === type} className={`addr-type-pill${values.type === type ? ' active' : ''}`} onClick={() => onChange('type', type)}>{label}</button>
              ))}
            </div>
          </div>
          <div className="field full-w" style={{ marginBottom: 0 }}>
            <label className="check-row"><input type="checkbox" checked={saveAddr} onChange={(e) => onSaveAddrChange(e.target.checked)} /> Save this address for future purchases</label>
          </div>
        </div>
      </form>
    </div>
  );
}
