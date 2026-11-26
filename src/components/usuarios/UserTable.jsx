import React from 'react';
import { Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { cn } from "@/lib/utils";

const UserTable = ({ searchTerm, users }) => {
  const { toast } = useToast();

  const filteredUsers = users.filter(user =>
    user.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.correo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.rol.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAction = (action, user) => {
    toast({
      title: "Función no implementada",
      description: `La acción "${action}" para ${user.nombre} estará disponible próximamente. ¡Solicítala en tu siguiente prompt! 🚀`,
    });
  };

  const getRoleBadgeColor = (rol) => {
    const normalizedRol = rol.toLowerCase();
    if (normalizedRol.includes('admin')) return 'bg-red-500/10 text-red-500';
    if (normalizedRol.includes('guardia')) return 'bg-blue-500/10 text-blue-500';
    if (normalizedRol.includes('juridico')) return 'bg-purple-500/10 text-purple-500';
    if (normalizedRol.includes('medico')) return 'bg-green-500/10 text-green-500';
    return 'bg-gray-500/10 text-gray-500';
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border">
            <th className="text-left py-3 px-4 font-semibold text-sm">Nombre</th>
            <th className="text-left py-3 px-4 font-semibold text-sm">Email</th>
            <th className="text-left py-3 px-4 font-semibold text-sm">Rol</th>
            <th className="text-left py-3 px-4 font-semibold text-sm">Estado</th>
            <th className="text-left py-3 px-4 font-semibold text-sm">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {filteredUsers.map((user) => (
            <tr key={user.id_usuario} className="border-b border-border hover:bg-accent/50 transition-colors">
              <td className="py-3 px-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                    <span className="text-primary-foreground text-xs font-semibold">
                      {user.nombre.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                  <span className="text-sm font-medium">{user.nombre}</span>
                </div>
              </td>
              <td className="py-3 px-4 text-sm">{user.correo}</td>
              <td className="py-3 px-4">
                <span className={cn(
                  "px-2 py-1 rounded-full text-xs font-medium",
                  getRoleBadgeColor(user.rol)
                )}>
                  {user.rol}
                </span>
              </td>
              <td className="py-3 px-4">
                <span className={cn(
                  "px-2 py-1 rounded-full text-xs font-medium",
                  user.estado === 'Activo' ? "bg-green-500/10 text-green-500" : "bg-gray-500/10 text-gray-500"
                )}>
                  {user.estado}
                </span>
              </td>
              <td className="py-3 px-4">
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" onClick={() => handleAction('Editar', user)}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleAction('Eliminar', user)}>
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {filteredUsers.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          No se encontraron usuarios
        </div>
      )}
    </div>
  );
};

export default UserTable;


