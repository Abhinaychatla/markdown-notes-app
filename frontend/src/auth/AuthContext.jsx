import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('currentUser');
    return raw ? JSON.parse(raw) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      setLoading(false);
      return;
    }

    api.get('/auth/me')
      .then(({ data: profile }) => {
        setUser(profile);
        localStorage.setItem('currentUser', JSON.stringify(profile));
      })
      .catch(() => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('currentUser');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const persistSession = (payload) => {
    localStorage.setItem('accessToken', payload.accessToken);
    localStorage.setItem('currentUser', JSON.stringify(payload.user));
    setUser(payload.user);
  };

  const login = async (credentials) => {
    const { data: payload } = await api.post('/auth/login', credentials);
    persistSession(payload);
    return payload.user;
  };

  const register = async (data) => {
    const { data: payload } = await api.post('/auth/register', data);
    persistSession(payload);
    return payload.user;
  };

  const refreshProfile = async () => {
    const { data: profile } = await api.get('/auth/me');
    localStorage.setItem('currentUser', JSON.stringify(profile));
    setUser(profile);
    return profile;
  };

  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('currentUser');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        refreshProfile,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
