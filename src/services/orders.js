import { KEYS, readJSON, writeJSON } from './storage';
import { getSession } from './auth';
import { normalizeOrderId } from '../utils/format';

export const getAllOrders = () => readJSON(KEYS.orders, []);

export function saveOrder(order) {
  return writeJSON(KEYS.orders, [order, ...getAllOrders()]);
}

export function getUserOrders(user = getSession()) {
  return user ? getAllOrders().filter((o) => o.userId === user.id) : [];
}

export function findUserOrder(orderId, user = getSession()) {
  if (!user) return null;
  return getUserOrders(user).find((o) => normalizeOrderId(o.orderId) === normalizeOrderId(orderId)) || null;
}

export function generateOrderId(existing = new Set(getAllOrders().map((o) => o.orderId))) {
  let id;
  do { id = `TN-${Math.floor(100000 + Math.random() * 900000)}`; } while (existing.has(id));
  return id;
}

const STEPS = ['Order confirmed', 'Shipped', 'Out for delivery', 'Delivered'];

/** Demo tracking: status advances with the days elapsed since the order was placed. */
export function getOrderStatus(order, now = Date.now()) {
  const t = order?.placedAt ? Date.parse(order.placedAt) : NaN;
  if (Number.isNaN(t)) return { label: STEPS[0], step: 1, steps: STEPS };
  const days = (now - t) / 86400000;
  const step = days >= 3 ? 4 : days >= 2 ? 3 : days >= 1 ? 2 : 1;
  return { label: STEPS[step - 1], step, steps: STEPS };
}

// ----- saved address (scoped to the logged-in user) -----
export function getSavedAddress(user = getSession()) {
  return user ? readJSON(KEYS.addressPrefix + user.id, null) : null;
}
export function saveAddress(addr, user = getSession()) {
  if (user) writeJSON(KEYS.addressPrefix + user.id, addr);
}
export function clearSavedAddress(user = getSession()) {
  if (user) window.localStorage.removeItem(KEYS.addressPrefix + user.id);
}

// ----- support tickets -----
export function saveTicket(ticket) {
  return writeJSON(KEYS.tickets, [ticket, ...readJSON(KEYS.tickets, [])]);
}
