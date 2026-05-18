import { useState, useCallback } from 'react';
import apiClient from "../Services/apiClient";
import { AuthResponse } from "../types/index";
import { TOKEN_KEY, USER_KEY } from "../Utils/Constants";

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
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Login failed';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (
    username: string,
    email: string,
    password: string,
    displayName?: string,
    role: string = 'ROLE_USER',
    extraData?: Record<string, unknown>
  ) => {
    setLoading(true);
    setError(null);
    try {
      const payload = { username, email, password, displayName, role, ...extraData };
      const { data } = await apiClient.post<AuthResponse>('/api/auth/register', payload);
      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(data));
      setUser(data);
      return data;
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Registration failed';
      setError(msg);
      throw new Error(msg);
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
  const isReactor = user?.role === 'ROLE_REACTOR';
  const canUpload = !!user && (isAdmin || (isReactor && user.verified));
  const isAuthenticated = !!user;

  return { user, loading, error, login, register, logout, isAdmin, isReactor, canUpload, isAuthenticated };
};


// /**
//  * Thin re-export so all existing `import { useAuth } from '../Hooks'`
//  * keep working without touching every file.
//  *
//  * The real implementation (and AuthProvider) lives in AuthContext.tsx.
//  * Make sure to wrap <App /> with <AuthProvider> in main.tsx.
//  */
// export { useAuth } from './AuthContext';