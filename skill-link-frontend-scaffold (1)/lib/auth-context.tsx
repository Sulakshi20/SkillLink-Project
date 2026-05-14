'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, AuthContextType, UserRole } from './types';
import { apiClient } from './api-client';

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Initialize auth on mount
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = apiClient.getToken();
      if (storedToken) {
        setToken(storedToken);
        try {
          const userData = await apiClient.get<User>('/api/auth/me');
          if (process.env.NODE_ENV !== 'production') {
            console.log('/api/auth/me payload keys:', Object.keys(userData));
            console.log('/api/auth/me resume_skills_count:', userData.resume_skills_count);
          }
          setUser(userData);
        } catch (error) {
          console.error('Failed to fetch user:', error);
          apiClient.clearToken();
          setToken(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const response = await apiClient.postForm<{ access_token: string; token_type: string }>(
        '/api/auth/login',
        {
          username: email,
          password,
        }
      );

      console.log('Login response:', response);

      const newToken = response.access_token;
      apiClient.setToken(newToken);
      setToken(newToken);

      const userData = await apiClient.get<User>('/api/auth/me');
      if (process.env.NODE_ENV !== 'production') {
        console.log('/api/auth/me payload keys:', Object.keys(userData));
        console.log('/api/auth/me resume_skills_count:', userData.resume_skills_count);
      }
      setUser(userData);
    } catch (error: any) {
      const status = error?.response?.status;
      const data = error?.response?.data;
      console.error('Login failed:', { status, data, message: error?.message });
      console.error('Login failed response data (string):', JSON.stringify(data));
      console.error('Login failed raw error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    apiClient.clearToken();
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    const storedToken = apiClient.getToken();
    if (!storedToken) return;
    try {
      const userData = await apiClient.get<User>('/api/auth/me');
      if (process.env.NODE_ENV !== 'production') {
        console.log('/api/auth/me refreshed, avatar_url:', userData.avatar_url);
      }
      setUser(userData);
    } catch (error) {
      console.error('Failed to refresh user:', error);
    }
  };

  const value: AuthContextType = {
    user,
    token,
    role: user?.role || null,
    loading,
    login,
    logout,
    refreshUser,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
