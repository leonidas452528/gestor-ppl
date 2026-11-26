import React, { useContext } from 'react';
import { Search, Bell, Moon, Sun, Menu, ChevronDown, ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { AuthContext } from "@/context/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";

const Navbar = ({ darkMode, toggleDarkMode, toggleSidebar, sidebarOpen }) => {
  const { toast } = useToast();
  const { user, logout, loading } = useContext(AuthContext);

  const handleSearch = (e) => {
    e.preventDefault();
    toast({
      title: "Búsqueda no implementada",
      description: "Esta función estará disponible próximamente. ¡Solicítala en tu siguiente prompt! ðŸš€",
    });
  };

  const handleNotifications = () => {
    toast({
      title: "Notificaciones no implementadas",
      description: "Esta función estará disponible próximamente. ¡Solicítala en tu siguiente prompt! ðŸš€",
    });
  };

  return (
    <header className="bg-card border-b border-border px-4 md:px-6 py-4">
      <div className="flex items-center justify-between gap-4">
        {/* Botón de menú para móvil */}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          className="md:hidden"
        >
          <Menu className="w-5 h-5" />
        </Button>

        {/* Botón para ocultar en escritorio */}
        <Button variant="ghost" size="icon" onClick={toggleSidebar} className="hidden md:flex">
          <ChevronLeft className="w-5 h-5 transition-transform" style={{ transform: sidebarOpen ? 'rotate(0deg)' : 'rotate(180deg)' }} />
        </Button>

        <div className="flex items-center gap-4 flex-1">
          <form onSubmit={handleSearch} className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Buscar PPL, cédula, estación..."
                className="pl-10 bg-background"
              />
            </div>
          </form>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleNotifications}
            className="relative"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full"></span>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleDarkMode}
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </Button>

          { !loading && user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-3 md:ml-4 md:pl-4 md:border-l border-border">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                    <span className="text-primary-foreground text-sm font-semibold">{user.nombreCompleto.charAt(0)}</span>
                  </div>
                  <div className="hidden md:block text-left text-sm">
                    <p className="text-xs font-semibold text-muted-foreground leading-tight">{user.rango}</p>
                    <p className="font-medium leading-tight">{user.nombreCompleto}</p>
                    <p className="text-xs text-muted-foreground leading-tight">{user.rol}</p>
                  </div>
                  <ChevronDown className="hidden md:block w-4 h-4 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="md:hidden p-2">
                  <p className="text-sm font-semibold">{user.nombreCompleto}</p>
                  <p className="text-xs text-muted-foreground">{user.rango}</p>
                  <p className="text-xs text-muted-foreground">{user.rol}</p>
                </div>
                <DropdownMenuSeparator className="md:hidden" />
                <DropdownMenuItem disabled>
                  Mi Perfil
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout}>
                  Cerrar Sesión
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
