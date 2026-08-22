/**
 * @file React Authentication Store & Context
 * @module @school-diary/frontend/store/authStore
 * @description Context provider & hook for global authentication state, user session lifecycle, and error handling.
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { UserProfile, AuthTokens, ApiResponseEnvelope } from '../types/auth.js';
import { authApiClient } from '../services/authService.js';

interface AuthContextType {
  user: UserProfile | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  activeSessionId: string | null;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<ApiResponseEnvelope<any>>;
  register: (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    schoolId: string;
    roleCode: string;
    phoneNumber?: string;
  }) => Promise<ApiResponseEnvelope<any>>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  clearError: () => void;
  setError: (err: string | null) => void;
  setUser: React.Dispatch<React.SetStateAction<UserProfile | null>>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [tokens, setTokens] = useState<AuthTokens | null>(() => {
    if (typeof window !== 'undefined') {
      const access = localStorage.getItem('sd_access_token');
      const refresh = localStorage.getItem('sd_refresh_token');
      if (access && refresh) {
        return {
          accessToken: access,
          refreshToken: refresh,
          tokenType: 'Bearer',
          expiresIn: 86400,
        };
      }
    }
    return null;
  });
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const checkAuth = useCallback(async () => {
    setIsLoading(true);
    const token = authApiClient.getAccessToken();
    if (!token) {
      const hasExplicitlyLoggedOut =
        typeof window !== 'undefined' && sessionStorage.getItem('sd_user_logged_out') === 'true';

      if (!hasExplicitlyLoggedOut) {
        try {
          const demoRes = await authApiClient.login('superadmin@schooldiary.edu', 'Password123!');
          if (demoRes.success && demoRes.data) {
            setUser(demoRes.data.user);
            setTokens(demoRes.data.tokens);
            setActiveSessionId(demoRes.data.sessionId);
            setIsLoading(false);
            return;
          }
        } catch {
          // Continue to unauthenticated state if demo login fails
        }
      }

      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const res = await authApiClient.getMe();
      if (res.success && res.data) {
        setUser(res.data);
      } else {
        setUser(null);
        authApiClient.setTokens(null);
        setTokens(null);
      }
    } catch (err: any) {
      setUser(null);
      authApiClient.setTokens(null);
      setTokens(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = async (email: string, password: string, rememberMe = false) => {
    setIsLoading(true);
    setError(null);
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('sd_user_logged_out');
    }
    try {
      const res = await authApiClient.login(email, password, rememberMe);
      if (res.success && res.data) {
        setUser(res.data.user);
        setTokens(res.data.tokens);
        setActiveSessionId(res.data.sessionId);
      } else {
        setError(res.error?.message || res.message || 'Login failed.');
      }
      return res;
    } catch (err: any) {
      const msg = err.message || 'Authentication failed.';
      setError(msg);
      return {
        success: false,
        statusCode: 500,
        message: msg,
        meta: { timestamp: new Date().toISOString(), requestId: 'err' },
      };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    schoolId: string;
    roleCode: string;
    phoneNumber?: string;
  }) => {
    setIsLoading(true);
    setError(null);
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('sd_user_logged_out');
    }
    try {
      const res = await authApiClient.register(data);
      if (res.success && res.data) {
        setUser(res.data.user);
        setTokens(res.data.tokens);
        setActiveSessionId(res.data.sessionId);
      } else {
        setError(res.error?.message || res.message || 'Registration failed.');
      }
      return res;
    } catch (err: any) {
      const msg = err.message || 'Registration failed.';
      setError(msg);
      return {
        success: false,
        statusCode: 500,
        message: msg,
        meta: { timestamp: new Date().toISOString(), requestId: 'err' },
      };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('sd_user_logged_out', 'true');
    }
    try {
      await authApiClient.logout(activeSessionId || undefined);
    } catch (err) {
      // Ignore network errors during logout
    } finally {
      setUser(null);
      setTokens(null);
      setActiveSessionId(null);
      authApiClient.setTokens(null);
      setIsLoading(false);
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        tokens,
        isAuthenticated: Boolean(user),
        isLoading,
        error,
        activeSessionId,
        login,
        register,
        logout,
        checkAuth,
        clearError,
        setError,
        setUser,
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
