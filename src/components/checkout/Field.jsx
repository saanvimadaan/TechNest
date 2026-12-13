import { useId } from 'react';

/** Label + control + inline error, wired together for accessibility (aria-invalid / aria-describedby). */
export default function Field({ label, error, full, children, className = '', hint }) {
  const id = useId();
  const errId = `${id}-err`;
  const control = children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': error ? errId : undefined });
  return (
    <div className={`field${full ? ' full-w' : ''} ${className}`.trim()}>
      <label htmlFor={id}>{label}</label>
      {control}
      {hint && !error && <div className="field-hint">{hint}</div>}
      {error && <div className="field-error" id={errId} role="alert">{error}</div>}
    </div>
  );
}
