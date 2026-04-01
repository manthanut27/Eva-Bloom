import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);       // null = not loaded yet
  const [isLoading, setIsLoading] = useState(true); // true until first check
  const navigate = useNavigate();

  /**
   * On every page load/refresh, hit GET /api/auth/me.
   * The server reads the HttpOnly cookie automatically.
   * If the cookie is valid → user is set. If not → user stays null.
   */
  const checkSession = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.data.user);
      // Also keep token in localStorage as fallback for the api interceptor
      // (the cookie is the primary auth, localStorage is for mobile/API fallback)
    } catch {
      setUser(null);
      localStorage.removeItem('token');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    const { user: u, token } = data.data;
    setUser(u);
    // Store token in localStorage as fallback (cookie is primary)
    localStorage.setItem('token', token);
    return u;
  }, []);

  const register = useCallback(async (fullName, email, password) => {
    const { data } = await api.post('/auth/register', { fullName, email, password });
    const { user: u, token } = data.data;
    setUser(u);
    localStorage.setItem('token', token);
    return u;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout'); // server clears the HttpOnly cookie
    } catch {
      // Ignore — clear client state regardless
    }
    setUser(null);
    localStorage.removeItem('token');
    toast.success('Signed out');
    navigate('/login');
  }, [navigate]);

  const setUserFromToken = useCallback((u, token) => {
    setUser(u);
    if (token) localStorage.setItem('token', token);
  }, []);

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{ user, isLoading, isAuthenticated, login, register, logout, checkSession, setUserFromToken }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
};
