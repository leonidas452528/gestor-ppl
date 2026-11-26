import React, { useState, useEffect, useContext } from 'react';
import { Edit, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { cn } from "@/lib/utils";
import UsuarioModal from './UsuarioModal';
import { AuthContext } from '@/context/AuthContext';
import api from '@/services/api'; // Asumimos que tienes un servicio api configurado

const ITEMS_PER_PAGE = 10;

const UsuariosTable = ({ usuarios = [], loading, onSave, currentPage, totalPages, onPageChange }) => {
  const [editingUsuario, setEditingUsuario] = useState(null);
  const { toast } = useToast();
  const { user } = useContext(AuthContext);

  const getStatusColor = (estado) => {
    const estadoUpper = estado?.toUpperCase();
    switch (estadoUpper) {
      case 'ACTIVO': return 'bg-green-500/20 text-green-500';
      case 'INACTIVO': return 'bg-red-500/20 text-red-500';
      default: return 'bg-gray-500/20 text-gray-500';
    }
  };

  const handleEdit = (usuario) => {
    setEditingUsuario(usuario);
  };

  const handleDelete = (p) => {
    toast({
      title: "Función no implementada",
      description: `La eliminación de ${p.nombre} no está disponible.`,
    });
  };

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">Cargando usuarios...</div>;
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              {['Nombre Completo', 'Cédula', 'Rango', 'Rol', 'Turno', 'Estado', 'Acciones'].map(header => (
                <th key={header} className="text-left py-3 px-4 font-semibold text-sm">{header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {usuarios.map((usuario) => (
              <tr key={usuario.id_usuario} className="border-b border-border hover:bg-accent/50 transition-colors">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                      <span className="text-primary-foreground text-xs font-semibold">
                        {usuario.nombre?.[0]}{usuario.apellido?.[0]}
                      </span>
                    </div>
                    <span className="text-sm font-medium">{`${usuario.nombre} ${usuario.apellido || ''}`}</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-sm">{usuario.cedula}</td>
                <td className="py-3 px-4 text-sm">{usuario.rango}</td>
                <td className="py-3 px-4 text-sm">{usuario.rol}</td>
                <td className="py-3 px-4 text-sm">{usuario.nombre_turno || 'No asignado'}</td>
                <td className="py-3 px-4">
                  <span className={cn("px-2 py-1 rounded-full text-xs font-medium", getStatusColor(usuario.estado))}>
                    {usuario.estado}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(usuario)}><Edit className="w-4 h-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(usuario)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {usuarios.length === 0 && !loading && (
          <div className="text-center py-8 text-muted-foreground">No se encontraron resultados</div>
        )}
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-end space-x-2 py-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" /> Anterior
          </Button>
          <span className="text-sm text-muted-foreground">Página {currentPage} de {totalPages}</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
          >
            Siguiente <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
      {editingUsuario && (
        <UsuarioModal
          isOpen={!!editingUsuario}
          onClose={() => setEditingUsuario(null)}
          usuarioData={editingUsuario}
          onSave={onSave}
        />
      )}
    </>
  );
};

export default UsuariosTable;
