import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { KEYS } from '../services/storage';

const ThemeContext = createContext(null);

const readTheme = () => {
  try { return window.localStorage.getItem(KEYS.theme) === 'light' ? 'light' : 'dark'; } catch { return 'dark'; }
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(readTheme);

  useEffect(() => {
    document.body.classList.toggle('light-mode', theme === 'light');
    try { window.localStorage.setItem(KEYS.theme, theme); } catch { /* storage unavailable */ }
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'light' ? 'dark' : 'light')), []);
  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}
