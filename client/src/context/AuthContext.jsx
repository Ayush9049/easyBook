import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../api/apiClient.js';
import * as authApi from '../api/authApi.js';
import { useDemo } from './DemoContext.jsx';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { demoMode, demoUsers, setDemoUsers } = useDemo();
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY) || '');
  const [loading, setLoading] = useState(Boolean(token));

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setToken('');
    setUser(null);
  }, []);

  const persistSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  useEffect(() => {
    let active = true;
    async function verifySession() {
      if (!token || demoMode) {
        setLoading(false);
        return;
      }
      try {
        const res = await authApi.getCurrentUser();
        if (active && res.data?.data) {
          setUser(res.data.data);
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.data.data));
        }
      } catch (err) {
        if (active && err.response?.status === 401) {
          clearSession();
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    verifySession();
    return () => {
      active = false;
    };
  }, [token, demoMode, clearSession]);

  const login = async (credentials) => {
    if (demoMode) {
      const normalizedEmail = credentials.email.trim().toLowerCase();
      const found = demoUsers.find((u) => u.email.toLowerCase() === normalizedEmail);
      if (!found) {
        const err = new Error('Please register your account before signing in.');
        err.code = 'USER_NOT_FOUND';
        throw err;
      }
      if (found.password !== credentials.password) {
        throw new Error('Invalid email or password.');
      }
      const demoUser = {
        id: found.id,
        name: found.name,
        email: found.email,
        role: found.role,
      };
      persistSession(`demo-jwt-${found.role}`, demoUser);
      return demoUser;
    }

    const res = await authApi.loginUser(credentials);
    const { token: jwtToken, user: loggedUser } = res.data.data;
    persistSession(jwtToken, loggedUser);
    return loggedUser;
  };

  const register = async (payload, { autoLogin = true } = {}) => {
    if (demoMode) {
      const normalizedEmail = payload.email.trim().toLowerCase();
      if (demoUsers.some((u) => u.email.toLowerCase() === normalizedEmail)) {
        throw new Error('An account with this email already exists.');
      }
      const newDemoUser = {
        id: `demo-${Date.now()}`,
        name: payload.name.trim(),
        email: normalizedEmail,
        password: payload.password,
        role: 'customer',
      };
      setDemoUsers((prev) => [...prev, newDemoUser]);
      const publicUser = {
        id: newDemoUser.id,
        name: newDemoUser.name,
        email: newDemoUser.email,
        role: newDemoUser.role,
      };
      if (autoLogin) {
        persistSession('demo-jwt-customer', publicUser);
      }
      return publicUser;
    }

    const res = await authApi.registerUser(payload);
    const { token: jwtToken, user: createdUser } = res.data.data;
    if (autoLogin) {
      persistSession(jwtToken, createdUser);
    }
    return createdUser;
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
        isAdmin: user?.role === 'admin',
        isCustomer: user?.role === 'customer',
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
