import { KEYS, readJSON, writeJSON } from './storage';
import { validateEmail, validateName, validatePassword } from '../utils/validators';

// ---------- Hashing (client-side demo only; a real site must hash on a server) ----------
export function sha256(message) {
  const rotr = (v, n) => (v >>> n) | (v << (32 - n));
  const bytes = Array.from(new TextEncoder().encode(message));
  const primes = [];
  for (let n = 2; primes.length < 64; n++) if (primes.every((p) => n % p !== 0)) primes.push(n);
  const frac = (x) => Math.floor((x - Math.floor(x)) * 4294967296);
  const K = primes.map((p) => frac(Math.cbrt(p)));
  let H = primes.slice(0, 8).map((p) => frac(Math.sqrt(p)));

  const bitLen = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  const hi = Math.floor(bitLen / 4294967296);
  const lo = bitLen >>> 0;
  for (let i = 3; i >= 0; i--) bytes.push((hi >>> (i * 8)) & 255);
  for (let i = 3; i >= 0; i--) bytes.push((lo >>> (i * 8)) & 255);

  for (let off = 0; off < bytes.length; off += 64) {
    const w = new Array(64);
    for (let i = 0; i < 16; i++) {
      w[i] = (bytes[off + i * 4] << 24) | (bytes[off + i * 4 + 1] << 16) | (bytes[off + i * 4 + 2] << 8) | bytes[off + i * 4 + 3];
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K[i] + w[i]) | 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    H = [(H[0] + a) | 0, (H[1] + b) | 0, (H[2] + c) | 0, (H[3] + d) | 0, (H[4] + e) | 0, (H[5] + f) | 0, (H[6] + g) | 0, (H[7] + h) | 0];
  }
  return H.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
}

export function makeSalt() {
  try {
    const arr = new Uint8Array(16);
    crypto.getRandomValues(arr);
    return Array.from(arr).map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    return Math.random().toString(16).slice(2) + Date.now().toString(16);
  }
}

export function hashPassword(password, salt) {
  let h = sha256(`${salt}:${password}`);
  for (let i = 0; i < 2000; i++) h = sha256(h + salt);
  return h;
}

// ---------- Users & session ----------
const getUsers = () => readJSON(KEYS.users, []);
const saveUsers = (users) => writeJSON(KEYS.users, users);
const joinedLabel = () => new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
const toSession = (u) => ({ id: u.id, name: u.name, email: u.email, joinedAt: u.joinedAt });

export function getSession() {
  return readJSON(KEYS.auth, null, window.localStorage) || readJSON(KEYS.auth, null, window.sessionStorage);
}

export function setSession(user, remember = true) {
  window.localStorage.removeItem(KEYS.auth);
  window.sessionStorage.removeItem(KEYS.auth);
  writeJSON(KEYS.auth, user, remember ? window.localStorage : window.sessionStorage);
}

export function clearSession() {
  window.localStorage.removeItem(KEYS.auth);
  window.sessionStorage.removeItem(KEYS.auth);
}

export function registerUser(name, email, password, remember = true) {
  const nameErr = validateName(name);
  if (nameErr) return { success: false, message: nameErr };
  const emailErr = validateEmail(email);
  if (emailErr) return { success: false, message: emailErr };
  const passErr = validatePassword(password);
  if (passErr) return { success: false, message: passErr };

  const normalizedEmail = email.trim().toLowerCase();
  const users = getUsers();
  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return { success: false, message: 'An account with this email already exists. Try logging in.' };
  }
  const salt = makeSalt();
  const user = {
    id: `user_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    name: name.trim(),
    email: normalizedEmail,
    salt,
    passHash: hashPassword(password, salt),
    joinedAt: joinedLabel(),
  };
  saveUsers([...users, user]);
  const session = toSession(user);
  setSession(session, remember);
  return { success: true, user: session };
}

export function authenticateUser(email, password, remember = true) {
  const fail = { success: false, message: 'Invalid email or password.' };
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const users = getUsers();
  const idx = users.findIndex((u) => u.email.toLowerCase() === normalizedEmail);
  if (idx === -1 || !password) return fail;
  const user = users[idx];

  let ok = false;
  if (user.passHash && user.salt) {
    ok = hashPassword(password, user.salt) === user.passHash;
  } else if (typeof user.password === 'string' && user.provider == null) {
    // Legacy account from the old vanilla-JS site (plain-text password): verify, then upgrade.
    ok = user.password === password;
    if (ok) {
      const salt = makeSalt();
      const { password: _legacy, orders: _orders, ...rest } = user;
      users[idx] = { ...rest, salt, passHash: hashPassword(password, salt) };
      saveUsers(users);
    }
  }
  if (!ok) return fail;
  const session = toSession(users[idx]);
  setSession(session, remember);
  return { success: true, user: session };
}

export function loginWithProvider(provider) {
  const email = `${provider}.user@example.com`;
  const users = getUsers();
  let user = users.find((u) => u.email === email);
  if (!user) {
    user = {
      id: `${provider}_user`,
      name: provider === 'google' ? 'Google User' : 'Apple User',
      email,
      provider,
      joinedAt: joinedLabel(),
    };
    saveUsers([...users, user]);
  }
  const session = toSession(user);
  setSession(session, true);
  return { success: true, user: session };
}
