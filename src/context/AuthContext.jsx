import React, { createContext, useState, useEffect } from 'react';
import api from '@/services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const rolePermissions = {
    oficial: ['dashboard', 'registro', 'seguimiento', 'estadisticas', 'minuta-poblacion', 'usuarios', 'traslados'], // Assuming admin has all permissions
    comandante_guardia: ['dashboard', 'registro', 'seguimiento', 'estadisticas', 'minuta-poblacion', ],
    sala_sieps: ['dashboard', 'registro', 'seguimiento', 'estadisticas', 'minuta-poblacion','usuarios','traslados'],
    suboficial: ['dashboard', 'registro', 'seguimiento'],
    custodio: ['dashboard', 'registro', 'seguimiento'],
    centinela: ['dashboard', 'estadisticas', 'seguimiento'],
  };

  const getUserWithPermissions = (userData) => {
    if (!userData || !userData.rol) {
      return null;
    }
    const permissions = rolePermissions[userData.rol] || [];
    // Creamos un nombre completo para facilitar su uso en la UI
    const nombreCompleto = `${userData.nombre || ''} ${userData.apellido || ''}`.trim();
    
    // Devolvemos el usuario con sus permisos y el nombre completo
    return { ...userData, nombreCompleto, permisos: permissions };
  };

  useEffect(() => {
    const checkLoggedIn = async () => {
      try {
        const response = await api.get('/check-session');
        if (response.data.is_logged_in) {
          setUser(getUserWithPermissions(response.data.data));
        }
      } catch (error) {
        setUser(null);
      }
      setLoading(false);
    };
    checkLoggedIn();
  }, []);

  const login = async (username, password) => {
    const response = await api.post('/login', { correo: username, password });
    if (response.data.ok) {
      setUser(getUserWithPermissions(response.data.data));
    }
  };

  const logout = async () => {
    await api.post('/logout');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
