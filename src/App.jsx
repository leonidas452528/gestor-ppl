import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import Login from './pages/Login';
import MainLayout from './components/layout/MainLayout';
import { Toaster } from '@/components/ui/toaster';
import { AuthProvider, AuthContext } from './context/AuthContext';

const App = () => {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}

const MainApp = () => {
  const { user, loading } = useContext(AuthContext);

  const ProtectedRoute = ({ children }) => {
    if (loading) {
      return <div>Loading...</div>; // Or a spinner component
    }
    if (!user) {
      return <Navigate to="/login" replace />;
    }
    return children;
  };

  if (loading) {
    return <div>Loading...</div>; // Or a spinner component
  }

  return (
    <Router>
      <Helmet>
        <title>Sistema de Gestión PPLs - Policía Nacional</title>
        <meta name="description" content="Sistema institucional de gestión de Personas Privadas de la Libertad" />
      </Helmet>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route 
          path="/*"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          } 
        />
      </Routes>
      <Toaster />
    </Router>
  );
}

export default App;
