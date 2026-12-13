import { memo } from 'react';
import { CATEGORIES } from '../../utils/format';

function CategoryFilter({ value, onChange }) {
  return (
    <div className="tabs" role="group" aria-label="Filter dashboard by category">
      {[{ key: 'all', label: 'All categories' }, ...CATEGORIES].map((c) => (
        <button key={c.key} type="button" className={`tab${value === c.key ? ' active' : ''}`} aria-pressed={value === c.key} onClick={() => onChange(c.key)}>{c.label}</button>
      ))}
    </div>
  );
}
export default memo(CategoryFilter);
