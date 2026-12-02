import { createContext, useContext, useEffect, useState } from 'react';
import {
  TOKEN_STORAGE_KEY,
  authService,
  userService,
  getApiErrorMessage,
} from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const { data } = await authService.getMe();
        setUser(data.user || null);
      } catch {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();

    const handleUnauthorized = () => {
      setUser(null);
    };
    window.addEventListener('lpu-hooks:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('lpu-hooks:unauthorized', handleUnauthorized);
  }, []);

  const register = async ({ name, registrationId, email, password, course, hostel }) => {
    try {
      const { data } = await authService.register({
        name,
        registrationId,
        email,
        password,
        course,
        hostel,
      });
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      setUser(data.user);
      return { ok: true, user: data.user };
    } catch (error) {
      return {
        ok: false,
        error: getApiErrorMessage(error, 'Registration failed. Please try again.'),
      };
    }
  };

  const login = async ({ registrationId, email, password }) => {
    try {
      const { data } = await authService.login({
        registrationId,
        email,
        password,
      });
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      setUser(data.user);
      return { ok: true, user: data.user };
    } catch (error) {
      return {
        ok: false,
        error: getApiErrorMessage(error, 'Invalid university email or password.'),
      };
    }
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
  };

  const updateUserProfile = async (payload) => {
    try {
      const { data } = await userService.updateProfile(payload);
      setUser(data.user);
      return { ok: true, user: data.user };
    } catch (error) {
      return {
        ok: false,
        error: getApiErrorMessage(error, 'Failed to update profile.'),
      };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        register,
        logout,
        updateUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
