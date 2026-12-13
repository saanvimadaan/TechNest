import { memo } from 'react';

/** KPI tile: label, big value, optional hint and accent colour. */
function StatCard({ label, value, hint, accent = 'violet' }) {
  return (
    <div className={`stat-tile accent-${accent}`} role="group" aria-label={label}>
      <div className="stat-tile-label">{label}</div>
      <div className="stat-tile-value">{value}</div>
      {hint && <div className="stat-tile-hint">{hint}</div>}
    </div>
  );
}
export default memo(StatCard);
