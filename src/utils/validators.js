// Pure validation helpers. Each returns an error message ('' when valid) so
// forms can show errors next to the field and tests stay trivial.

export const validateRequired = (label) => (v) => (String(v ?? '').trim() ? '' : `${label} is required.`);

export const validateName = (v) => {
  const s = String(v ?? '').trim();
  if (!s) return 'Please enter your name.';
  if (s.length < 2) return 'Name must be at least 2 characters.';
  return '';
};

export const validateEmail = (v) => {
  const s = String(v ?? '').trim();
  if (!s) return 'Please enter your email address.';
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) ? '' : 'Please enter a valid email address.';
};

export const validatePassword = (v) => {
  if (!v) return 'Please enter a password.';
  return v.length >= 6 ? '' : 'Password must be at least 6 characters.';
};

export const validatePhone = (v) =>
  /^[6-9]\d{9}$/.test(String(v ?? '').trim()) ? '' : 'Enter a valid 10-digit mobile number.';

export const validatePin = (v) =>
  /^[1-9]\d{5}$/.test(String(v ?? '').trim()) ? '' : 'Enter a valid 6-digit PIN code.';

export const validateMessage = (v) => {
  const s = String(v ?? '').trim();
  if (!s) return 'Please tell us how we can help.';
  return s.length >= 10 ? '' : 'Message must be at least 10 characters.';
};

/** Luhn checksum — rejects mistyped card numbers before "payment". */
export const luhn = (digits) => {
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (alt) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
    alt = !alt;
  }
  return sum % 10 === 0;
};

export const validateCardNumber = (v) => {
  const digits = String(v ?? '').replace(/\s/g, '');
  if (!/^\d{13,19}$/.test(digits)) return 'Enter a valid card number.';
  return luhn(digits) ? '' : 'That card number looks incorrect.';
};

export const validateExpiry = (v, now = new Date()) => {
  const m = /^(\d{2})\/(\d{2})$/.exec(String(v ?? ''));
  if (!m) return 'Use MM/YY format.';
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return 'Invalid month.';
  const endOfMonth = new Date(year, month, 0, 23, 59, 59);
  return endOfMonth >= now ? '' : 'This card has expired.';
};

export const validateCvv = (v) => (/^\d{3,4}$/.test(String(v ?? '')) ? '' : 'Enter a 3 or 4 digit CVV.');

export const validateUpi = (v) =>
  /^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(String(v ?? '').trim()) ? '' : 'Enter a valid UPI ID (e.g. name@okhdfcbank).';

const collect = (checks) =>
  Object.fromEntries(Object.entries(checks).map(([k, e]) => [k, e]).filter(([, e]) => e));

export const validateLoginForm = ({ email, password }) =>
  collect({ email: validateEmail(email), password: password ? '' : 'Please enter your password.' });

export const validateSignupForm = ({ name, email, password, agree }) =>
  collect({
    name: validateName(name),
    email: validateEmail(email),
    password: validatePassword(password),
    agree: agree ? '' : 'You must accept the Terms & Privacy Policy.',
  });

export const validateAddressForm = (a) =>
  collect({
    fullName: validateName(a.fullName),
    phone: validatePhone(a.phone),
    street: validateRequired('Address')(a.street),
    pin: validatePin(a.pin),
    city: validateRequired('City')(a.city),
    state: a.state ? '' : 'Please select a state.',
  });

export const validateCardForm = (c) =>
  collect({
    number: validateCardNumber(c.number),
    holder: validateName(c.holder),
    expiry: validateExpiry(c.expiry),
    cvv: validateCvv(c.cvv),
  });

export const validateContactForm = ({ name, email, message }) =>
  collect({ name: validateName(name), email: validateEmail(email), message: validateMessage(message) });
