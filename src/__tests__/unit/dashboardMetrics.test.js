import { catalogStats, categoryBreakdown, orderStats, priceBuckets, revenueByDay } from '../../utils/dashboardMetrics';
import { PRODUCTS } from '../../test-utils';

describe('dashboard metrics', () => {
  test('catalogStats computes counts, averages and discount depth', () => {
    const s = catalogStats(PRODUCTS);
    expect(s.count).toBe(6);
    expect(s.onSale).toBe(4);
    expect(s.totalReviews).toBe(3800);
    expect(s.avgRating).toBeCloseTo(4.62, 2);
    expect(s.avgDiscount).toBeGreaterThan(0);
  });
  test('catalogStats handles an empty list', () => {
    expect(catalogStats([])).toEqual({ count: 0, avgRating: 0, avgDiscount: 0, onSale: 0, totalReviews: 0 });
  });
  test('categoryBreakdown groups products and drops empty categories', () => {
    const b = categoryBreakdown(PRODUCTS);
    expect(b.map((c) => c.key)).toEqual(['phones', 'audio', 'wearables', 'gaming']);
    const phones = b.find((c) => c.key === 'phones');
    expect(phones.count).toBe(2);
    expect(phones.avgPrice).toBe(65000);
    expect(phones.reviews).toBe(1100);
  });
  test('priceBuckets counts every product exactly once', () => {
    const buckets = priceBuckets(PRODUCTS);
    expect(buckets.reduce((s, b) => s + b.value, 0)).toBe(PRODUCTS.length);
    expect(buckets[0]).toEqual({ label: '₹0k–10k', value: 2 });
  });
  test('revenueByDay buckets orders into the last N days', () => {
    const now = new Date(2026, 11, 12, 15, 0, 0);
    const orders = [
      { placedAt: new Date(2026, 11, 12, 9).toISOString(), total: 1000 },
      { placedAt: new Date(2026, 11, 12, 18).toISOString(), total: 500 },
      { placedAt: new Date(2026, 11, 10, 9).toISOString(), total: 700 },
      { placedAt: new Date(2026, 10, 1).toISOString(), total: 9999 }, // outside the window
    ];
    const days = revenueByDay(orders, 7, now);
    expect(days).toHaveLength(7);
    expect(days[6].value).toBe(1500);
    expect(days[4].value).toBe(700);
    expect(days.reduce((s, d) => s + d.value, 0)).toBe(2200);
  });
  test('orderStats totals revenue, units and average', () => {
    const s = orderStats([{ total: 1000, items: [{ qty: 2 }] }, { total: 3000, items: [{ qty: 1 }, { qty: 3 }] }]);
    expect(s).toEqual({ count: 2, revenue: 4000, units: 6, avgOrder: 2000 });
    expect(orderStats([]).avgOrder).toBe(0);
  });
});
