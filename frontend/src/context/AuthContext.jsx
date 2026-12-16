import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import apiClient, { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../api/client';

const AuthContext = createContext(null);

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [user, setUser] = useState(() => readStoredUser());
  const [loading, setLoading] = useState(false);

  const persistSession = useCallback((nextToken, nextUser) => {
    if (nextToken && nextUser) {
      localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
      setToken(nextToken);
      setUser(nextUser);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
      setToken(null);
      setUser(null);
    }
  }, []);

  const logout = useCallback(() => {
    persistSession(null, null);
  }, [persistSession]);

  useEffect(() => {
    if (!token) return;
    let active = true;

    apiClient
      .get('/auth/me')
      .then((res) => {
        if (active && res.data?.user) {
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.data.user));
          setUser(res.data.user);
        }
      })
      .catch((err) => {
        if (active && err.response?.status === 401) {
          persistSession(null, null);
        }
      });

    return () => {
      active = false;
    };
  }, [token, persistSession]);

  const login = useCallback(
    async (credentials) => {
      setLoading(true);
      try {
        const res = await apiClient.post('/auth/login', credentials);
        persistSession(res.data.token, res.data.user);
        return res.data.user;
      } finally {
        setLoading(false);
      }
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload) => {
      setLoading(true);
      try {
        const res = await apiClient.post('/auth/register', payload);
        persistSession(res.data.token, res.data.user);
        return res.data.user;
      } finally {
        setLoading(false);
      }
    },
    [persistSession]
  );

  const updateUser = useCallback(
    (nextUser) => {
      if (token && nextUser) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
        setUser(nextUser);
      }
    },
    [token]
  );

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: Boolean(token),
        isAdmin: user?.role === 'admin',
        loading,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
