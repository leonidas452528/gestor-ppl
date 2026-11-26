import React, { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, UserPlus, Activity, BarChart3, Users, Truck, BookText, ChevronLeft, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AuthContext } from '@/context/AuthContext'; // Corregido: Importar desde el contexto correcto
import { Button } from '@/components/ui/button';

const Sidebar = ({ sidebarOpen, toggleSidebar, setSidebarOpen }) => {
  const location = useLocation();
  const { user } = useContext(AuthContext); // Corregido: Usar 'user' en lugar de 'currentUser'

  const allMenuItems = [
    { icon: Home, label: 'Inicio', path: '/', permission: 'dashboard' },
    { icon: UserPlus, label: 'Registro PPLs', path: '/registro', permission: 'registro' },
    { icon: Activity, label: 'Seguimiento', path: '/seguimiento', permission: 'seguimiento' },
    { icon: BarChart3, label: 'Estadísticas', path: '/estadisticas', permission: 'estadisticas' },
    { icon: BookText, label: 'Minuta de Población', path: '/minuta-poblacion', permission: 'minuta-poblacion' },
    { icon: Users, label: 'Usuarios', path: '/usuarios', permission: 'usuarios' },
    { icon: Truck, label: 'Administración / Traslados', path: '/traslados', permission: 'traslados' },
  ];

  // Asegurarse de que el menú no intente renderizarse si el usuario aún no ha cargado
  if (!user) {
    return null;
  }

  const menuItems = allMenuItems.filter(item => user.permisos.includes(item.permission));

  return (
    <aside
      className={cn(
        "bg-card border-r border-border flex flex-col h-full transition-all duration-300 ease-in-out overflow-hidden",
        sidebarOpen ? "w-full" : "w-0"
      )}
    >
      <div className="p-6 border-b border-border bg-primary flex items-center justify-between">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-white font-bold text-sm">Policía Nacional</h1>
            <p className="text-primary-foreground/80 text-xs">Sistema PPLs</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => window.innerWidth < 768 && setSidebarOpen(false)} // Cierra el menú en móvil al hacer clic
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
                "hover:bg-accent hover:text-accent-foreground",
                isActive 
                  ? "bg-primary text-primary-foreground shadow-md" 
                  : "text-muted-foreground"
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium text-sm">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border">
        <div className="bg-primary/10 rounded-lg p-3 overflow-hidden">
          <p className="text-xs text-muted-foreground">VersiÃ³n 1.2.0</p>
          <p className="text-xs text-muted-foreground mt-1">PSI - 2025</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;