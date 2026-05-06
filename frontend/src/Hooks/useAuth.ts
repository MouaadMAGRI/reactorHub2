import { useState, useCallback } from 'react';
import apiClient from "../Services/apiClient";
import { AuthResponse } from "../types/index";
import { TOKEN_KEY, USER_KEY } from "../Utils/Constants"

export const useAuth = () => {
  const [user, setUser] = useState<AuthResponse | null>(() => {
    const stored = localStorage.getItem(USER_KEY);
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = useCallback(async (username: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await apiClient.post<AuthResponse>('/api/auth/login', { username, password });
      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(data));
      setUser(data);
      return data;
    } catch (err: unknown | void | Error ) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Login failed';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (username: string, email: string, password: string, displayName?: string) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await apiClient.post<AuthResponse>('/api/auth/register', { username, email, password, displayName });
      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(data));
      setUser(data);
      return data;
    } catch (err: unknown | void | Error ) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Registration failed';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  const isAdmin = user?.role === 'ROLE_ADMIN' || user?.role === 'ROLE_MODERATOR';
  const isAuthenticated = !!user;

  return { user, loading, error, login, register, logout, isAdmin, isAuthenticated };
};