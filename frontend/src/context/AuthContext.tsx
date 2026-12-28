import React, { createContext, useContext, useEffect, useState } from 'react';
import { requestApi, visionBase } from '../services/api/visionBase';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  initials: string;
  isDemo: boolean;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  options: {demo:boolean; registration:boolean; invite:boolean};
  loginDemo: () => Promise<void>;
  loginWithEmail: (email: string, password: string, remember: boolean) => Promise<void>;
  signup: (name: string, email: string, role: string, password: string, invite: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [options,setOptions] = useState({demo:false,registration:false,invite:false});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const expire = () => setUser(null);
    const sync = (event: StorageEvent) => {
      if (event.key === 'autocheck_session_changed') window.location.reload();
    };
    window.addEventListener('session-expired', expire);
    window.addEventListener('storage', sync);
    const signal = AbortSignal.timeout(8000);
    Promise.all([
      requestApi(visionBase + '/auth/me', {signal}).then(r=>r.ok ? r.json() : null),
      requestApi(visionBase + '/auth/options', {signal}).then(r=>r.ok ? r.json() : null),
    ]).then(([profile,config]) => {
        if (!active) return;
        if (config) setOptions(config);
        setUser(profile);
      })
      .catch(() => { if (active) setUser(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => {
      active = false;
      window.removeEventListener('session-expired', expire);
      window.removeEventListener('storage', sync);
    };
  }, []);

  async function change(action: string, data: object = {}) {
    const res = await requestApi(visionBase + '/auth/' + action, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data), signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error(String(res.status));
    setUser(action === 'logout' ? null : await res.json());
    try {
      localStorage.removeItem('autocheck_pro_user');
      sessionStorage.removeItem('autocheck_pro_user');
      localStorage.setItem('autocheck_session_changed', String(Date.now()));
    } catch { /* Cookies still carry the session when storage is disabled. */ }
  }

  return <AuthContext.Provider value={{
    user, loading, options, isAuthenticated: Boolean(user),
    loginDemo: () => change('demo'),
    loginWithEmail: (email, password, remember) => change('login', {email, password, remember}),
    signup: (name, email, role, password, invite) => change('signup', {name, email, role, password, invite}),
    logout: () => change('logout'),
  }}>{children}</AuthContext.Provider>;
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
