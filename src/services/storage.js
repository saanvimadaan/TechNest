// Safe localStorage helpers: never throw (private mode / quota / corrupt JSON).
export const KEYS = {
  cart: 'technest_cart',
  wishlist: 'technest_wishlist',
  theme: 'technest_theme',
  auth: 'technest_auth_user',
  users: 'technest_registered_users',
  orders: 'technest_orders',
  addressPrefix: 'technest_saved_address_',
  tickets: 'technest_support_tickets',
};

export function readJSON(key, fallback, storage = window.localStorage) {
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key, value, storage = window.localStorage) {
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
