import { memo, useMemo } from 'react';

/**
 * Dependency-free accessible bar chart. Bars are sized by CSS percentage; each bar is a
 * labelled list item, so screen readers get "Phones: 6" instead of an opaque picture.
 */
function BarChart({ title, data, formatValue = String, orientation = 'horizontal', emptyMessage = 'No data to display yet.' }) {
  const max = useMemo(() => Math.max(0, ...data.map((d) => d.value)), [data]);
  const hasData = max > 0;

  return (
    <figure className="chart-card">
      <figcaption className="chart-title">{title}</figcaption>
      {!hasData ? (
        <p className="chart-empty">{emptyMessage}</p>
      ) : (
        <ul className={`bar-chart ${orientation}`} aria-label={title}>
          {data.map((d) => {
            const pct = Math.max(2, Math.round((d.value / max) * 100));
            return (
              <li key={d.label} aria-label={`${d.label}: ${formatValue(d.value)}`} className="bar-row">
                <span className="bar-label">{d.label}</span>
                <span className="bar-track"><span className="bar-fill" style={orientation === 'vertical' ? { height: `${pct}%` } : { width: `${pct}%` }} /></span>
                <span className="bar-value">{formatValue(d.value)}</span>
              </li>
            );
          })}
        </ul>
      )}
    </figure>
  );
}
export default memo(BarChart);
