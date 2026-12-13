import { memo } from 'react';
import useCountdown from '../hooks/useCountdown';
import { pad2 } from '../utils/format';

const DAY = 86400000, HOUR = 3600000, MINUTE = 60000;

/** Owns the 1-second tick so only these four numbers re-render — never the product grid. */
function DealCountdown() {
  const t = useCountdown(2 * DAY + 14 * HOUR + 36 * MINUTE + 9000);
  return (
    <div className="timer" role="timer" aria-label="Deal ends in">
      {[['Days', t.days], ['Hours', t.hours], ['Mins', t.mins], ['Secs', t.secs]].map(([label, n]) => (
        <div className="timer-block" key={label}>
          <div className="num">{pad2(n)}</div>
          <div className="lbl">{label}</div>
        </div>
      ))}
    </div>
  );
}

export default memo(DealCountdown);
