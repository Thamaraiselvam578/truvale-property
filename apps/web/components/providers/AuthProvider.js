'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiClient, ApiError } from '@/lib/api-client';

const AuthContext = createContext({
  user: null,
  loading: true,
  login: async () => {},
  register: async () => {},
  logout: async () => {},
  refreshUser: async () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await apiClient('/auth/me');
      setUser(res.data?.user || null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (credentials) => {
    const res = await apiClient('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    setUser(res.data?.user || null);
    return res.data?.user;
  };

  const register = async (details) => {
    const res = await apiClient('/auth/register', {
      method: 'POST',
      body: JSON.stringify(details),
    });
    setUser(res.data?.user || null);
    return res.data?.user;
  };

  const loginWithOtp = async ({ phone, otp, role }) => {
    const res = await apiClient('/auth/otp/verify', {
      method: 'POST',
      body: JSON.stringify({ phone, otp, role }),
    });
    setUser(res.data?.user || null);
    return res.data;
  };

  const completeProfile = async (profileData) => {
    const res = await apiClient('/auth/complete-profile', {
      method: 'POST',
      body: JSON.stringify(profileData),
    });
    setUser(res.data?.user || null);
    return res.data?.user;
  };

  const logout = async () => {
    try {
      await apiClient('/auth/logout', { method: 'POST' });
    } catch {
      // Ignore network errors on logout
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        loginWithOtp,
        completeProfile,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
