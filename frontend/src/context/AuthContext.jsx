import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import { logger } from '../lib/logger';

const TOKEN_KEY = 'cleanstreet_token';

const AuthContext = createContext(/** @type {any} */ (null));

function readStoredUser() {
  try {
    const raw = localStorage.getItem('cleanstreet_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      setUser(null);
    }
  }, []);

  const persistSession = useCallback((token, nextUser) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem('cleanstreet_user', JSON.stringify(nextUser));
    setUser(nextUser);
  }, []);

  const login = useCallback(
    async (email, password) => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await api.post('/auth/login', { email, password });
        persistSession(data.token, data.user);
        logger.info('login_succeeded', { userId: data.user.id });
        return data.user;
      } catch (err) {
        const message = err.response?.data?.message || 'Login failed. Please try again.';
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [persistSession]
  );

  const register = useCallback(
    async ({ name, email, password }) => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await api.post('/auth/register', { name, email, password });
        persistSession(data.token, data.user);
        return data.user;
      } catch (err) {
        const message = err.response?.data?.message || 'Registration failed. Please try again.';
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [persistSession]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem('cleanstreet_user');
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, error, login, register, logout }),
    [user, loading, error, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
