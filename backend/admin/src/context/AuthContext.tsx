import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Role } from '../types';
import { adminApi } from '../services/api';
import { ROLE_DEFINITIONS } from '../data/mockData';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('aura_admin_token'));
  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('aura_admin_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      localStorage.removeItem('aura_admin_user');
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const storedToken = localStorage.getItem('aura_admin_token');
      if (storedToken) {
        try {
          const res = await adminApi.getMe();
          setUser(res.user);
          localStorage.setItem('aura_admin_user', JSON.stringify(res.user));
        } catch {
          // Token expired or invalid
          localStorage.removeItem('aura_admin_token');
          localStorage.removeItem('aura_admin_user');
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await adminApi.login(email, password);
    setToken(res.token);
    setUser(res.user);
    localStorage.setItem('aura_admin_token', res.token);
    localStorage.setItem('aura_admin_user', JSON.stringify(res.user));
  };

  const logout = () => {
    localStorage.removeItem('aura_admin_token');
    localStorage.removeItem('aura_admin_user');
    setToken(null);
    setUser(null);
  };

  const hasPermission = (permission: string): boolean => {
    if (!user) return false;
    const roleDef = ROLE_DEFINITIONS.find(r => r.role === user.role);
    if (!roleDef) return false;
    return roleDef.permissions.includes(permission as any);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user && !!token,
        loading,
        login,
        logout,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

