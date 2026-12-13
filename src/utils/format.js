export const formatINR = (n) => Number(n || 0).toLocaleString('en-IN');

export const stars = (rating) => {
  const full = Math.max(0, Math.min(5, Math.round(rating)));
  return '★'.repeat(full) + '☆'.repeat(5 - full);
};

export const discountPercent = (price, old) =>
  old && old > price ? Math.round(100 - (price / old) * 100) : 0;

export const pad2 = (n) => String(n).padStart(2, '0');

export const normalizeOrderId = (id) => String(id || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

export const CATEGORIES = [
  { key: 'phones', label: 'Phones' },
  { key: 'computing', label: 'Computing' },
  { key: 'audio', label: 'Audio' },
  { key: 'wearables', label: 'Wearables' },
  { key: 'home', label: 'Smart Home' },
  { key: 'gaming', label: 'Gaming' },
];
export const CATEGORY_KEYS = CATEGORIES.map((c) => c.key);
