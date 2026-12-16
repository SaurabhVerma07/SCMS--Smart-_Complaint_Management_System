import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  loginUser,
  registerUser,
  fetchCurrentUser,
} from '../services/authService';

const AuthContext = createContext(null);

export const getDashboardPathByRole = (role) => {
  switch (role) {
    case 'admin':
      return '/admin/dashboard';
    case 'officer':
      return '/officer/dashboard';
    case 'citizen':
    default:
      return '/citizen/dashboard';
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('scms_token'));
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    localStorage.removeItem('scms_token');
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;
    const initAuth = async () => {
      const savedToken = localStorage.getItem('scms_token');
      if (!savedToken) {
        if (active) setLoading(false);
        return;
      }
      try {
        const res = await fetchCurrentUser();
        if (active && res.success) {
          setUser(res.user);
        }
      } catch {
        if (active) clearSession();
      } finally {
        if (active) setLoading(false);
      }
    };
    initAuth();
    return () => {
      active = false;
    };
  }, [clearSession]);

  const login = async (credentials) => {
    const res = await loginUser(credentials);
    localStorage.setItem('scms_token', res.token);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const register = async (payload) => {
    const res = await registerUser(payload);
    localStorage.setItem('scms_token', res.token);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const logout = () => {
    clearSession();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
};
