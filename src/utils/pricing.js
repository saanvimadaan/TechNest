import { env } from '../config/env';

export const PROMOS = Object.freeze({ NEST10: 0.1, WELCOME5: 0.05, TECH15: 0.15 });

/** Returns the discount rate for a promo code, or 0 when invalid. */
export const promoRate = (code) => PROMOS[String(code || '').trim().toUpperCase()] || 0;

export function calcTotals(
  subtotal,
  rate = 0,
  { threshold = env.freeShippingThreshold, shipCost = env.shippingCost } = {},
) {
  const shipping = subtotal === 0 ? 0 : subtotal >= threshold ? 0 : shipCost;
  const discount = Math.round(subtotal * rate);
  const total = Math.max(0, subtotal + shipping - discount);
  return { subtotal, shipping, discount, total };
}
