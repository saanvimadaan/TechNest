import { discountPercent, formatINR, normalizeOrderId, pad2, stars } from '../../utils/format';
import { calcTotals, promoRate } from '../../utils/pricing';
import {
  luhn, validateAddressForm, validateCardForm, validateCardNumber, validateContactForm, validateCvv,
  validateEmail, validateExpiry, validateName, validatePassword, validatePhone, validatePin,
  validateSignupForm, validateUpi,
} from '../../utils/validators';

describe('format helpers', () => {
  test('formatINR uses Indian digit grouping', () => {
    expect(formatINR(144900)).toBe('1,44,900');
    expect(formatINR(0)).toBe('0');
  });
  test('stars rounds and clamps', () => {
    expect(stars(4.6)).toBe('★★★★★');
    expect(stars(4.2)).toBe('★★★★☆');
    expect(stars(9)).toBe('★★★★★');
  });
  test('discountPercent', () => {
    expect(discountPercent(75, 100)).toBe(25);
    expect(discountPercent(100, null)).toBe(0);
    expect(discountPercent(120, 100)).toBe(0);
  });
  test('pad2 / normalizeOrderId', () => {
    expect(pad2(7)).toBe('07');
    expect(normalizeOrderId(' tn-123 456 ')).toBe('TN123456');
  });
});

describe('pricing', () => {
  test('free shipping at or above the threshold', () => {
    expect(calcTotals(4999).shipping).toBe(0);
    expect(calcTotals(4998).shipping).toBe(199);
  });
  test('empty cart costs nothing', () => {
    expect(calcTotals(0)).toEqual({ subtotal: 0, shipping: 0, discount: 0, total: 0 });
  });
  test('applies a promo rate and rounds the discount', () => {
    const t = calcTotals(10000, 0.15);
    expect(t.discount).toBe(1500);
    expect(t.total).toBe(8500);
  });
  test('promoRate is case-insensitive and 0 for unknown codes', () => {
    expect(promoRate(' nest10 ')).toBe(0.1);
    expect(promoRate('BOGUS')).toBe(0);
    expect(promoRate(undefined)).toBe(0);
  });
});

describe('validators', () => {
  test('email', () => {
    expect(validateEmail('a@b.co')).toBe('');
    expect(validateEmail('nope')).toMatch(/valid email/i);
    expect(validateEmail('')).toMatch(/enter your email/i);
  });
  test('password min length', () => {
    expect(validatePassword('12345')).toMatch(/at least 6/);
    expect(validatePassword('123456')).toBe('');
  });
  test('name', () => {
    expect(validateName(' ')).toMatch(/enter your name/i);
    expect(validateName('A')).toMatch(/at least 2/);
    expect(validateName('Al')).toBe('');
  });
  test('Indian phone and PIN formats', () => {
    expect(validatePhone('9876543210')).toBe('');
    expect(validatePhone('1234567890')).toMatch(/10-digit/);
    expect(validatePhone('98765')).toMatch(/10-digit/);
    expect(validatePin('560102')).toBe('');
    expect(validatePin('060102')).toMatch(/6-digit/);
  });
  test('Luhn accepts a valid test card and rejects a typo', () => {
    expect(luhn('4111111111111111')).toBe(true);
    expect(luhn('4111111111111112')).toBe(false);
    expect(validateCardNumber('4111 1111 1111 1111')).toBe('');
    expect(validateCardNumber('4111 1111 1111 1112')).toMatch(/incorrect/);
    expect(validateCardNumber('123')).toMatch(/valid card/);
  });
  test('card expiry', () => {
    const now = new Date(2026, 5, 15);
    expect(validateExpiry('06/26', now)).toBe('');
    expect(validateExpiry('05/26', now)).toMatch(/expired/);
    expect(validateExpiry('13/30', now)).toMatch(/month/i);
    expect(validateExpiry('6/26', now)).toMatch(/MM\/YY/);
  });
  test('cvv and upi', () => {
    expect(validateCvv('123')).toBe('');
    expect(validateCvv('12')).toMatch(/CVV/);
    expect(validateUpi('rahul@okhdfcbank')).toBe('');
    expect(validateUpi('rahul')).toMatch(/UPI/);
  });
  test('form-level validators only include failing fields', () => {
    expect(validateSignupForm({ name: 'Al', email: 'a@b.co', password: '123456', agree: true })).toEqual({});
    expect(Object.keys(validateSignupForm({ name: '', email: 'x', password: '1', agree: false }))).toEqual(['name', 'email', 'password', 'agree']);
    expect(Object.keys(validateAddressForm({ fullName: 'Al', phone: '9876543210', street: 'x', pin: '560102', city: '', state: '' }))).toEqual(['city', 'state']);
    expect(validateCardForm({ number: '4111111111111111', holder: 'Al Bo', expiry: '12/99', cvv: '123' })).toEqual({});
    expect(validateContactForm({ name: 'Al', email: 'a@b.co', message: 'short' }).message).toMatch(/10 characters/);
  });
});
