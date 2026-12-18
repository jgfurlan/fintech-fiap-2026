import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('fintech_current_user');
      const savedToken = localStorage.getItem('fintech_auth_token');
      if (savedUser && savedToken) {
        setUser(JSON.parse(savedUser));
        setToken(savedToken);
      }
    } catch (e) {
      console.error('Erro ao restaurar sessão:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (email, senha) => {
    const data = await authApi.login(email, senha);
    setUser(data.usuario);
    setToken(data.token);
    localStorage.setItem('fintech_current_user', JSON.stringify(data.usuario));
    localStorage.setItem('fintech_auth_token', data.token);
    return data;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('fintech_current_user');
    localStorage.removeItem('fintech_auth_token');
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: !!user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
}
