import React, { createContext, useState, useCallback } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : null;
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem('token') || null;
  });

  const [loginTimestamp, setLoginTimestamp] = useState(() => {
    const stored = localStorage.getItem('loginTimestamp');
    return stored ? Number(stored) : null;
  });

  const [isLoading, setIsLoading] = useState(false);

  const login = useCallback((userData, authToken) => {
    const timestamp = Date.now();
    setUser(userData);
    setToken(authToken);
    setLoginTimestamp(timestamp);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', authToken);
    localStorage.setItem('loginTimestamp', String(timestamp));
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    setLoginTimestamp(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('loginTimestamp');
  }, []);

  const updateUser = useCallback((userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  }, []);

  const value = {
    user,
    token,
    loginTimestamp,
    isLoading,
    setIsLoading,
    login,
    logout,
    updateUser,
    isAuthenticated: !!token,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
