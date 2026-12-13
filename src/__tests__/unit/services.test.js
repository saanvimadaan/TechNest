import { authenticateUser, getSession, hashPassword, loginWithProvider, registerUser, sha256 } from '../../services/auth';
import { ApiError, fetchProducts, postContactMessage } from '../../services/api';
import { findUserOrder, generateOrderId, getOrderStatus, getUserOrders, saveAddress, getSavedAddress, saveOrder } from '../../services/orders';
import { KEYS, readJSON, writeJSON } from '../../services/storage';
import { mockProductsApi, PRODUCTS } from '../../test-utils';

describe('storage', () => {
  test('round-trips JSON and falls back on corrupt data', () => {
    writeJSON('k', { a: 1 });
    expect(readJSON('k', null)).toEqual({ a: 1 });
    window.localStorage.setItem('bad', '{not json');
    expect(readJSON('bad', 'fallback')).toBe('fallback');
  });
});

describe('auth service', () => {
  test('sha256 matches the official test vectors', () => {
    expect(sha256('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    expect(sha256('')).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
  });
  test('hashPassword is deterministic per salt and differs across salts', () => {
    expect(hashPassword('secret1', 'salt')).toBe(hashPassword('secret1', 'salt'));
    expect(hashPassword('secret1', 'salt')).not.toBe(hashPassword('secret1', 'other'));
  });
  test('register stores a hashed password (never plain text) and starts a session', () => {
    const res = registerUser('Asha Rao', 'Asha@Mail.com', 'hunter22');
    expect(res.success).toBe(true);
    const stored = readJSON(KEYS.users, [])[0];
    expect(stored.email).toBe('asha@mail.com');
    expect(stored.passHash).toBeTruthy();
    expect(JSON.stringify(stored)).not.toContain('hunter22');
    expect(getSession().name).toBe('Asha Rao');
  });
  test('register rejects duplicates and invalid input', () => {
    registerUser('Asha Rao', 'asha@mail.com', 'hunter22');
    expect(registerUser('Other', 'ASHA@mail.com', 'hunter22').message).toMatch(/already exists/);
    expect(registerUser('', 'a@b.co', 'hunter22').success).toBe(false);
    expect(registerUser('Al', 'bad', 'hunter22').success).toBe(false);
    expect(registerUser('Al', 'a@b.co', '123').success).toBe(false);
  });
  test('authenticate succeeds with the right password only', () => {
    registerUser('Asha Rao', 'asha@mail.com', 'hunter22');
    window.localStorage.removeItem(KEYS.auth);
    expect(authenticateUser('asha@mail.com', 'wrong').success).toBe(false);
    expect(authenticateUser('nobody@mail.com', 'hunter22').message).toBe('Invalid email or password.');
    expect(authenticateUser(' ASHA@mail.com ', 'hunter22').success).toBe(true);
  });
  test('"remember me" off keeps the session in sessionStorage', () => {
    registerUser('Asha Rao', 'asha@mail.com', 'hunter22');
    authenticateUser('asha@mail.com', 'hunter22', false);
    expect(window.localStorage.getItem(KEYS.auth)).toBeNull();
    expect(window.sessionStorage.getItem(KEYS.auth)).not.toBeNull();
  });
  test('legacy plain-text accounts are verified then upgraded to a salted hash', () => {
    writeJSON(KEYS.users, [{ id: 'u1', name: 'Old', email: 'old@mail.com', password: 'oldpass1', joinedAt: 'Jan 2024' }]);
    expect(authenticateUser('old@mail.com', 'oldpass1').success).toBe(true);
    const upgraded = readJSON(KEYS.users, [])[0];
    expect(upgraded.password).toBeUndefined();
    expect(upgraded.passHash).toBeTruthy();
  });
  test('provider demo login reuses one account', () => {
    loginWithProvider('google');
    loginWithProvider('google');
    expect(readJSON(KEYS.users, [])).toHaveLength(1);
  });
});

describe('orders service', () => {
  const user = { id: 'u1' };
  const order = (o) => ({ orderId: 'TN-111111', userId: 'u1', placedAt: new Date().toISOString(), total: 100, ...o });

  test('only returns orders that belong to the user', () => {
    saveOrder(order());
    saveOrder(order({ orderId: 'TN-222222', userId: 'u2' }));
    expect(getUserOrders(user).map((o) => o.orderId)).toEqual(['TN-111111']);
    expect(getUserOrders(null)).toEqual([]);
  });
  test('findUserOrder ignores case/punctuation and other users', () => {
    saveOrder(order());
    expect(findUserOrder('tn 111111', user)).not.toBeNull();
    expect(findUserOrder('TN-111111', { id: 'u2' })).toBeNull();
  });
  test('generateOrderId avoids collisions', () => {
    const id = generateOrderId(new Set());
    expect(id).toMatch(/^TN-\d{6}$/);
    jest.spyOn(Math, 'random').mockReturnValueOnce(0).mockReturnValueOnce(0.5);
    expect(generateOrderId(new Set(['TN-100000']))).toBe('TN-550000');
  });
  test('order status advances with elapsed days', () => {
    const placedAt = '2026-12-01T00:00:00.000Z';
    const at = (days) => Date.parse(placedAt) + days * 86400000;
    expect(getOrderStatus({ placedAt }, at(0.2)).step).toBe(1);
    expect(getOrderStatus({ placedAt }, at(1.5)).step).toBe(2);
    expect(getOrderStatus({ placedAt }, at(2.5)).step).toBe(3);
    expect(getOrderStatus({ placedAt }, at(10)).label).toBe('Delivered');
    expect(getOrderStatus({}, at(10)).step).toBe(1);
  });
  test('saved address is scoped per user', () => {
    saveAddress({ city: 'Pune' }, user);
    expect(getSavedAddress(user).city).toBe('Pune');
    expect(getSavedAddress({ id: 'u2' })).toBeNull();
  });
});

describe('api service', () => {
  test('fetchProducts unwraps { products } and plain arrays', async () => {
    mockProductsApi();
    await expect(fetchProducts()).resolves.toHaveLength(PRODUCTS.length);
    global.fetch = jest.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve(PRODUCTS) }));
    await expect(fetchProducts()).resolves.toHaveLength(PRODUCTS.length);
    expect(global.fetch).toHaveBeenCalledWith('/api/products.json', expect.objectContaining({ headers: { Accept: 'application/json' } }));
  });
  test('non-2xx responses throw an ApiError carrying the status', async () => {
    mockProductsApi(PRODUCTS, { status: 500 });
    await expect(fetchProducts()).rejects.toMatchObject({ name: 'ApiError', status: 500 });
  });
  test('network failures become a friendly ApiError', async () => {
    mockProductsApi(PRODUCTS, { fail: true });
    await expect(fetchProducts()).rejects.toThrow(/Network error/);
  });
  test('malformed payloads are rejected', async () => {
    global.fetch = jest.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve({ nope: true }) }));
    await expect(fetchProducts()).rejects.toBeInstanceOf(ApiError);
  });
  test('postContactMessage is a no-op without an endpoint', async () => {
    global.fetch = jest.fn();
    await expect(postContactMessage({ a: 1 })).resolves.toEqual({ delivered: false });
    expect(global.fetch).not.toHaveBeenCalled();
  });
});
