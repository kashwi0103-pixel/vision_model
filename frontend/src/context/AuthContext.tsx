import React, { createContext, useContext, useState } from 'react';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  hub: string;
  initials: string;
  isDemo: boolean;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  loginDemo: () => void;
  loginWithEmail: (email: string, remember: boolean) => void;
  signup: (name: string, email: string, role: string) => void;
  logout: () => void;
}

const STORAGE_KEY = 'autocheck_pro_user';

const DEMO_USER: AuthUser = {
  id: 'WRK-104',
  name: 'Rohan Sharma',
  email: 'rohan.sharma@autocheckpro.in',
  role: 'Field Inspector',
  hub: 'Bengaluru North Hub',
  initials: 'RS',
  isDemo: false,
};

function readInitialUser(): AuthUser | null {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ||
      window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(readInitialUser);

  const persist = (next: AuthUser, remember: boolean) => {
    setUser(next);
    window.localStorage.removeItem(STORAGE_KEY);
    window.sessionStorage.removeItem(STORAGE_KEY);
    const store = remember ? window.localStorage : window.sessionStorage;
    store.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const loginDemo = () => {
    persist(DEMO_USER, true);
  };

  const loginWithEmail = (email: string, remember: boolean) => {
    const localPart = email.split('@')[0] || 'Inspector';
    const prettyName = localPart
      .replace(/[._-]+/g, ' ')
      .split(' ')
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
    const initials = prettyName
      .split(' ')
      .slice(0, 2)
      .map((p) => p.charAt(0).toUpperCase())
      .join('');

    persist(
      {
        id: 'WRK-105',
        name: prettyName || 'Field Inspector',
        email,
        role: 'Field Inspector',
        hub: 'Bengaluru North Hub',
        initials: initials || 'FI',
        isDemo: false,
      },
      remember
    );
  };

  const signup = (name: string, email: string, role: string) => {
    const trimmed = name.trim();
    const initials = trimmed
      .split(' ')
      .slice(0, 2)
      .map((p) => p.charAt(0).toUpperCase())
      .join('');

    persist(
      {
        id: 'WRK-NEW',
        name: trimmed,
        email,
        role: role || 'Field Inspector',
        hub: 'Bengaluru North Hub',
        initials: initials || 'AC',
        isDemo: false,
      },
      true
    );
  };

  const logout = () => {
    setUser(null);
    window.localStorage.removeItem(STORAGE_KEY);
    window.sessionStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        loginDemo,
        loginWithEmail,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
