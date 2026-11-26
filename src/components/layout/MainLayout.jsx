
import React, { useState, useEffect, useContext, Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { cn } from "@/lib/utils";
import Sidebar from '@/components/layout/Sidebar';
import Navbar from '@/components/layout/Navbar';
import { AuthContext } from '@/context/AuthContext';
import DashboardSkeleton from '../dashboard/DashboardSkeleton';

const Dashboard = lazy(() => import('@/pages/Dashboard'));
const RegistroPPLs = lazy(() => import('@/pages/RegistroPPLs'));
const Seguimiento = lazy(() => import('@/pages/Seguimiento'));
const Estadisticas = lazy(() => import('@/pages/Estadisticas'));
const MinutaPoblacion = lazy(() => import('@/pages/MinutaPoblacion'));
const Usuarios = lazy(() => import('@/pages/Usuarios'));
const Traslados = lazy(() => import('@/pages/Traslados'));

const MainLayout = () => {
  const [darkMode, setDarkMode] = useState(() => {
    const savedMode = localStorage.getItem('darkMode');
    return savedMode ? JSON.parse(savedMode) : false;
  });

  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  const toggleDarkMode = () => {
    setDarkMode(prevMode => !prevMode);
  };

  const { user } = useContext(AuthContext);

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div 
      className={cn(
        "grid h-screen overflow-hidden bg-background transition-all duration-300",
        sidebarOpen ? "grid-cols-[250px_1fr]" : "grid-cols-[auto_1fr]"
      )}
    >
      <Sidebar sidebarOpen={sidebarOpen} toggleSidebar={toggleSidebar} setSidebarOpen={setSidebarOpen} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Navbar
          darkMode={darkMode}
          toggleDarkMode={toggleDarkMode}
          toggleSidebar={toggleSidebar}
          sidebarOpen={sidebarOpen}
        />
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-6 lg:p-8">
          <Suspense fallback={<DashboardSkeleton />}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/registro" element={<RegistroPPLs />} />
              <Route path="/seguimiento" element={<Seguimiento />} />
              <Route path="/estadisticas" element={<Estadisticas />} />
              <Route path="/minuta-poblacion" element={<MinutaPoblacion />} />
              <Route path="/usuarios" element={<Usuarios />} />
              <Route path="/traslados" element={<Traslados />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </main>
        <footer className="border-t border-border bg-card px-6 py-3">
          <p className="text-center text-xs text-muted-foreground">
            © 2025 Policía Nacional de Colombia - Sistema de Gestión PPLs. Todos los derechos reservados.
          </p>
        </footer>
      </div>
    </div>
  );
};

export default MainLayout;
