import raw from './viteEnv';

const toNumber = (value, fallback) => {
  const n = Number(value);
  return value === undefined || value === '' || Number.isNaN(n) ? fallback : n;
};
const toBool = (value, fallback) =>
  value === undefined || value === '' ? fallback : String(value).toLowerCase() === 'true';

/** Single, typed access point for every environment variable (see .env.example). */
export const env = Object.freeze({
  appName: raw.VITE_APP_NAME || 'TechNest',
  apiBaseUrl: (raw.VITE_API_BASE_URL || '').replace(/\/$/, ''),
  apiLatencyMs: toNumber(raw.VITE_API_LATENCY_MS, 0),
  addToCartDelayMs: toNumber(raw.VITE_ADD_DELAY_MS, 600),
  freeShippingThreshold: toNumber(raw.VITE_FREE_SHIPPING_THRESHOLD, 4999),
  shippingCost: toNumber(raw.VITE_SHIPPING_COST, 199),
  contactEndpoint: raw.VITE_CONTACT_ENDPOINT || '',
  enableDashboard: toBool(raw.VITE_ENABLE_DASHBOARD, true),
  isProd: Boolean(raw.PROD),
});
