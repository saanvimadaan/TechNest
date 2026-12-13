import { useEffect, useState } from 'react';

const SECOND = 1000, MINUTE = 60 * SECOND, HOUR = 60 * MINUTE, DAY = 24 * HOUR;

export const splitDuration = (ms) => ({
  days: Math.floor(ms / DAY),
  hours: Math.floor(ms / HOUR) % 24,
  mins: Math.floor(ms / MINUTE) % 60,
  secs: Math.floor(ms / SECOND) % 60,
});

/** Ticks once a second. Isolated in its own hook/component so the clock never re-renders the page. */
export default function useCountdown(durationMs) {
  const [endAt] = useState(() => Date.now() + durationMs);
  const [remaining, setRemaining] = useState(durationMs);
  useEffect(() => {
    const id = setInterval(() => setRemaining(Math.max(0, endAt - Date.now())), SECOND);
    return () => clearInterval(id);
  }, [endAt]);
  return splitDuration(remaining);
}
