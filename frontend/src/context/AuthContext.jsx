import { createContext, useEffect, useState } from 'react';
import { tokenStorage } from '../api/axios';
import * as authApi from '../api/authApi';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // true while we check a saved token
  const [loading, setLoading] = useState(() => Boolean(tokenStorage.get()));

  // After a page refresh, fetch the user again using the saved token
  useEffect(() => {
    if (!tokenStorage.get()) return;

    authApi
      .getMe()
      .then(setUser)
      .catch(() => setUser(null)) // axios.js already handles an invalid token
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const data = await authApi.login(email, password);
    tokenStorage.set(data.token);
    setUser(data.user);
    return data.user; // Login.jsx uses the role to pick a dashboard
  };

  const logout = () => {
    tokenStorage.clear();
    setUser(null);
  };

  // updateUser is used after a profile edit, so the navbar shows the new name
  const value = { user, loading, login, logout, updateUser: setUser };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}