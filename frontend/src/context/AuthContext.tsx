import { router } from 'expo-router';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { setUnauthorizedHandler } from '@/services/apiClient';
import { authService } from '@/services/authService';
import { storage } from '@/services/storage';
import { User } from '@/types/user';
import { useToast } from './ToastContext';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  /** Loads the cached session from secure storage. Resolves true when a token exists. */
  restoreSession: () => Promise<boolean>;
  setUser: (user: User | null) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
export const SESSION_EXPIRED = 'Your session has expired. Please log in again to continue using the app.';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const toast = useToast();
  const expiring = useRef(false);

  const restoreSession = useCallback(async () => {
    const loggedIn = await storage.isLoggedIn();
    if (loggedIn) setUser(await storage.getUser());
    return loggedIn;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  // Any authenticated request that comes back 401 ends the session once, then shows the login screen.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (expiring.current) return;
      expiring.current = true;
      logout().finally(() => {
        toast.error(SESSION_EXPIRED);
        router.replace('/(auth)/login');
        setTimeout(() => (expiring.current = false), 500);
      });
    });
    return () => setUnauthorizedHandler(null);
  }, [logout, toast]);

  const value = useMemo(
    () => ({ user, isAuthenticated: user != null, restoreSession, setUser, logout }),
    [user, restoreSession, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
