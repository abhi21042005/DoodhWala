'use client';

// auth context providing user state, role check, and logout to all client components
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { logoutAction } from './actions';

const AuthContext = createContext(null);

export function AuthProvider({ initialUser, children }) {
  const [clientAuth, setClientAuth] = useState(() => ({
    source: initialUser,
    user: initialUser || null,
  }));
  const [loading, setLoading] = useState(!initialUser);

  // Prefer fresh server data when the session cookie changes. Client updates
  // remain authoritative until the server sends a new user snapshot.
  const user = clientAuth.source === initialUser ? clientAuth.user : initialUser || null;
  const setUser = useCallback((nextUser) => {
    setClientAuth({ source: initialUser, user: nextUser });
  }, [initialUser]);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [setUser]);

  useEffect(() => {
    let active = true;

    if (initialUser) return undefined;
    const loadUser = async () => {
      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        if (active) setUser(res.ok ? data.user : null);
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadUser();
    return () => {
      active = false;
    };
  }, [initialUser, setUser]);

  const logout = async () => {
    setUser(null);
    await logoutAction();
  };

  const value = {
    user,
    loading: initialUser ? false : loading,
    refreshUser,
    logout,
    isAdmin: user?.role === 'ADMIN',
    isCustomer: user?.role === 'CUSTOMER',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

