import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('wh_user');
    const token = localStorage.getItem('wh_token');
    if (stored && token) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem('wh_user');
        localStorage.removeItem('wh_token');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const res = await authService.login(email, password);
    if (res.success) {
      const { token, ...userData } = res.data;
      localStorage.setItem('wh_token', token);
      localStorage.setItem('wh_user', JSON.stringify(userData));
      setUser(userData);
      return { success: true, user: userData };
    }
    throw new Error(res.message || 'Login failed');
  };

  const signup = async (fullName, email, password) => {
    const res = await authService.register(fullName, email, password);
    if (res.success) {
      const { token, ...userData } = res.data;
      localStorage.setItem('wh_token', token);
      localStorage.setItem('wh_user', JSON.stringify(userData));
      setUser(userData);
      return { success: true, user: userData };
    }
    throw new Error(res.message || 'Registration failed');
  };

  const logout = () => {
    localStorage.removeItem('wh_token');
    localStorage.removeItem('wh_user');
    setUser(null);
  };

  const isAdmin = () => user?.role === 'ROLE_ADMIN';
  const isUser = () => user?.role === 'ROLE_USER';

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, isAdmin, isUser }}>
      {children}
    </AuthContext.Provider>
  );
};
