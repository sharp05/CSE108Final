import { createContext, useContext, useEffect, useState } from 'react';
import { api, clearToken, getToken, saveToken } from '@/lib/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const login = async (username, password) => {
    const data = await api('/api/auth/login', { method: 'POST', body: { username, password } });
    saveToken(data.access_token);
    setUser(data.user);
    return data.user;
  };

  const signUp = async ({ username, email, password }) => {
    await api('/api/auth/register', { method: 'POST', body: { username, email, password } });
    return login(username, password);
  };

  const logout = async () => {
    try {
      await api('/api/auth/logout', { method: 'POST' });
    } catch {
      // Even if the server can't be reached, sign out on this device.
    } finally {
      clearToken();
      setUser(null);
    }
  };

  // Stay signed in after a page refresh
  useEffect(() => {
    const restore = async () => {
      try {
        if (getToken()) setUser(await api('/api/auth/me'));
      } catch {
        // An expired token is cleared by the listener below.
      } finally {
        setLoading(false);
      }
    };
    restore();
  }, []);

  useEffect(() => {
    const onExpired = () => {
      clearToken();
      setUser(null);
    };
    window.addEventListener('session-expired', onExpired);
    return () => window.removeEventListener('session-expired', onExpired);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, signUp, logout }}>{!loading && children}</AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
