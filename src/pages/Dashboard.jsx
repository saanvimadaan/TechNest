import { useCallback, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import PageHero from '../components/PageHero';
import { ErrorState } from '../components/AsyncStates';
import StatCard from '../components/dashboard/StatCard';
import BarChart from '../components/dashboard/BarChart';
import DataTable from '../components/dashboard/DataTable';
import CategoryFilter from '../components/dashboard/CategoryFilter';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductsContext';
import { env } from '../config/env';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { getUserOrders } from '../services/orders';
import { catalogStats, categoryBreakdown, orderStats, priceBuckets, revenueByDay } from '../utils/dashboardMetrics';
import { discountPercent, formatINR } from '../utils/format';

const COLUMNS = [
  { key: 'name', label: 'Product' },
  { key: 'catLabel', label: 'Category' },
  { key: 'price', label: 'Price', align: 'right', render: (r) => `₹${formatINR(r.price)}` },
  { key: 'discount', label: 'Discount', align: 'right', render: (r) => (r.discount ? `−${r.discount}%` : '—') },
  { key: 'rating', label: 'Rating', align: 'right', render: (r) => r.rating.toFixed(1) },
  { key: 'reviews', label: 'Reviews', align: 'right', render: (r) => formatINR(r.reviews) },
];

export default function Dashboard() {
  useDocumentTitle('Store insights');
  const { products, status, error, reload } = useProducts();
  const { user } = useAuth();
  const [category, setCategory] = useState('all');
  const onCategory = useCallback((c) => setCategory(c), []);

  // Every derived value is memoised: toggling a filter recomputes only what depends on it.
  const filtered = useMemo(() => (category === 'all' ? products : products.filter((p) => p.cat === category)), [products, category]);
  const stats = useMemo(() => catalogStats(filtered), [filtered]);
  const breakdown = useMemo(() => categoryBreakdown(products), [products]);
  const reviewsByCategory = useMemo(() => breakdown.map((c) => ({ label: c.label, value: c.reviews })), [breakdown]);
  const prices = useMemo(() => priceBuckets(filtered), [filtered]);
  const rows = useMemo(() => filtered.map((p) => ({ ...p, discount: discountPercent(p.price, p.old) })), [filtered]);

  const orders = useMemo(() => getUserOrders(user), [user]);
  const oStats = useMemo(() => orderStats(orders), [orders]);
  const revenue = useMemo(() => revenueByDay(orders), [orders]);
  const formatRupees = useCallback((n) => `₹${formatINR(n)}`, []);

  if (!env.enableDashboard) return <Navigate to="/" replace />;

  return (
    <>
      <PageHero trail={[{ label: 'Home', to: '/' }, { label: 'Insights' }]} eyebrow="STORE INSIGHTS" title="Catalogue dashboard">
        <p>Live numbers from the products API — filter by category and sort the table. Your own orders appear below once you check out.</p>
      </PageHero>

      <section className="section" style={{ paddingTop: 28 }}>
        <div className="wrap">
          {status === 'error' ? (
            <ErrorState title="Couldn't load dashboard data" message={error} onRetry={reload} />
          ) : (
            <>
              <CategoryFilter value={category} onChange={onCategory} />
              <div className="stat-grid" aria-busy={status === 'loading'}>
                <StatCard label="Products" value={status === 'loading' ? '…' : stats.count} hint="in the selected category" accent="violet" />
                <StatCard label="Average rating" value={status === 'loading' ? '…' : `${stats.avgRating.toFixed(2)} ★`} hint={`${formatINR(stats.totalReviews)} reviews`} accent="cyan" />
                <StatCard label="On sale" value={status === 'loading' ? '…' : stats.onSale} hint={`avg. ${stats.avgDiscount}% off`} accent="coral" />
                <StatCard label="Your orders" value={oStats.count} hint={user ? `${formatRupees(oStats.revenue)} spent` : 'log in to see yours'} accent="good" />
              </div>

              <div className="chart-grid">
                <BarChart title="Reviews by category" data={reviewsByCategory} formatValue={formatINR} emptyMessage="Loading catalogue…" />
                <BarChart title="Price distribution (products)" data={prices} orientation="vertical" emptyMessage="No products in this category." />
                <BarChart title="Your spend — last 7 days" data={revenue} orientation="vertical" formatValue={formatRupees} emptyMessage="No orders in the last 7 days. Place one to see it here." />
              </div>

              <DataTable caption="Product performance" columns={COLUMNS} rows={rows} initialSort={{ key: 'reviews', dir: 'desc' }} pageSize={8} />
            </>
          )}
        </div>
      </section>
    </>
  );
}
