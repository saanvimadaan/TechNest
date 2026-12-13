import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  authenticateUser,
  clearSession,
  getSession,
  loginWithProvider as providerLogin,
  registerUser,
} from '../services/auth';
import { KEYS } from '../services/storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getSession);

  // Keep every tab in sync when the user logs in/out elsewhere.
  useEffect(() => {
    const onStorage = (e) => { if (!e.key || e.key === KEYS.auth) setUser(getSession()); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const login = useCallback((email, password, remember = true) => {
    const res = authenticateUser(email, password, remember);
    if (res.success) setUser(res.user);
    return res;
  }, []);
  const register = useCallback((name, email, password, remember = true) => {
    const res = registerUser(name, email, password, remember);
    if (res.success) setUser(res.user);
    return res;
  }, []);
  const loginWithProvider = useCallback((provider) => {
    const res = providerLogin(provider);
    setUser(res.user);
    return res;
  }, []);
  const logout = useCallback(() => { clearSession(); setUser(null); }, []);

  const value = useMemo(
    () => ({ user, isAuthenticated: Boolean(user), login, register, loginWithProvider, logout }),
    [user, login, register, loginWithProvider, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
