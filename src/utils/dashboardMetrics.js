import { CATEGORIES, discountPercent } from './format';

/** Headline KPIs for the catalogue. */
export function catalogStats(products) {
  if (!products.length) return { count: 0, avgRating: 0, avgDiscount: 0, onSale: 0, totalReviews: 0 };
  const onSaleItems = products.filter((p) => discountPercent(p.price, p.old) > 0);
  const sum = (arr, fn) => arr.reduce((s, x) => s + fn(x), 0);
  return {
    count: products.length,
    avgRating: Math.round((sum(products, (p) => p.rating) / products.length) * 100) / 100,
    avgDiscount: onSaleItems.length
      ? Math.round(sum(onSaleItems, (p) => discountPercent(p.price, p.old)) / onSaleItems.length)
      : 0,
    onSale: onSaleItems.length,
    totalReviews: sum(products, (p) => p.reviews),
  };
}

/** Per-category count, average price and average rating. */
export function categoryBreakdown(products) {
  return CATEGORIES.map(({ key, label }) => {
    const items = products.filter((p) => p.cat === key);
    const n = items.length;
    return {
      key,
      label,
      count: n,
      avgPrice: n ? Math.round(items.reduce((s, p) => s + p.price, 0) / n) : 0,
      avgRating: n ? Math.round((items.reduce((s, p) => s + p.rating, 0) / n) * 100) / 100 : 0,
      reviews: items.reduce((s, p) => s + p.reviews, 0),
    };
  }).filter((c) => c.count > 0);
}

/** Price distribution buckets for a histogram. */
export function priceBuckets(products, edges = [10000, 30000, 60000, 120000]) {
  const labels = [];
  const bounds = [0, ...edges, Infinity];
  for (let i = 0; i < bounds.length - 1; i++) {
    const hi = bounds[i + 1];
    labels.push({ lo: bounds[i], hi, label: hi === Infinity ? `₹${bounds[i] / 1000}k+` : `₹${bounds[i] / 1000}k–${hi / 1000}k`, value: 0 });
  }
  products.forEach((p) => {
    const b = labels.find((x) => p.price >= x.lo && p.price < x.hi);
    if (b) b.value += 1;
  });
  return labels.map(({ label, value }) => ({ label, value }));
}

/** Orders per last-N days (oldest → newest) for a revenue chart. */
export function revenueByDay(orders, days = 7, now = new Date()) {
  const buckets = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    buckets.push({ key: d.toDateString(), label: d.toLocaleDateString('en-IN', { weekday: 'short' }), value: 0 });
  }
  orders.forEach((o) => {
    const t = new Date(o.placedAt);
    if (Number.isNaN(t.getTime())) return;
    const b = buckets.find((x) => x.key === t.toDateString());
    if (b) b.value += o.total;
  });
  return buckets.map(({ label, value }) => ({ label, value }));
}

export function orderStats(orders) {
  const revenue = orders.reduce((s, o) => s + (o.total || 0), 0);
  const units = orders.reduce((s, o) => s + (o.items || []).reduce((n, i) => n + i.qty, 0), 0);
  return { count: orders.length, revenue, units, avgOrder: orders.length ? Math.round(revenue / orders.length) : 0 };
}
