'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { adminApi } from '@/services/adminApi';
import { setStoredToken } from '@/services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkSession = useCallback(async () => {
    try {
      const res = await adminApi.me();
      setUser(res.data?.user || null);
    } catch (_) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const login = useCallback(async (email, password) => {
    const res = await adminApi.login({ email, password });
    if (res.data?.token) {
      setStoredToken(res.data.token);
    }
    setUser(res.data?.user || null);
    return res.data?.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await adminApi.logout();
    } catch (_) {
      // ignore
    }
    setStoredToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, checkSession, isAuthenticated: Boolean(user) }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
