import React, { useState, useEffect } from 'react';
import { Eye, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { cn } from "@/lib/utils";
import api from '@/services/api';

const PPLTable = ({ searchTerm, refresh, onEdit, onView, onRefresh }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    const fetchPPLs = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/ppls?search=${searchTerm}`);
        setData(response.data.data || []); // Asegurarse de que data sea un array
        setLoading(false);
      } catch (error) {
        setError(error);
        setLoading(false);
      }
    };

    fetchPPLs();
  }, [searchTerm, refresh]);

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este registro?')) {
      try {
        await api.delete(`/ppls/${id}`);
        toast({
          title: "Registro Eliminado",
          description: "El PPL ha sido eliminado exitosamente."
        });
        onRefresh();
      } catch (error) {
        toast({
          title: "Error al eliminar",
          description: "No se pudo eliminar el registro.",
          variant: "destructive",
        });
      }
    }
  };

  const handleAction = (action, id) => {
    const ppl = data.find(p => p.id_ppl === id);
    if (!ppl) return;

    if (action === 'Eliminar') {
      handleDelete(id);
    } else if (action === 'Editar') {
      onEdit(ppl);
    } else if (action === 'Ver') {
      onView(ppl);
    }
  };

  if (loading) {
    return <div>Cargando...</div>;
  }

  if (error) {
    return <div>Error: {error.message}</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border">
            <th className="text-left py-3 px-4 font-semibold text-sm">Código</th>
            <th className="text-left py-3 px-4 font-semibold text-sm">Nombre</th>
            <th className="text-left py-3 px-4 font-semibold text-sm">Cédula</th>
            <th className="text-left py-3 px-4 font-semibold text-sm">Ubicación</th>
            <th className="text-left py-3 px-4 font-semibold text-sm">Estado</th>
            <th className="text-left py-3 px-4 font-semibold text-sm">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {data.map((ppl) => (
            <tr key={ppl.id_ppl} className="border-b border-border hover:bg-accent/50 transition-colors">
              <td className="py-3 px-4 text-sm font-medium">{ppl.id_ppl}</td>
              <td className="py-3 px-4 text-sm">{ppl.nombre}</td>
              <td className="py-3 px-4 text-sm">{ppl.cedula}</td>
              <td className="py-3 px-4 text-sm">{ppl.ubicacion_actual}</td>
              <td className="py-3 px-4">
                <span className={cn(
                  "px-2 py-1 rounded-full text-xs font-medium",
                  ppl.estado === 'Activo' && "bg-green-500/10 text-green-500",
                  ppl.estado === 'Traslado' && "bg-yellow-500/10 text-yellow-500",
                  ppl.estado === 'RETENIDO' && "bg-blue-500/10 text-blue-500"
                )}>
                  {ppl.estado}
                </span>
              </td>
              <td className="py-3 px-4">
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" onClick={() => handleAction('Ver', ppl.id_ppl)}>
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleAction('Editar', ppl.id_ppl)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleAction('Eliminar', ppl.id_ppl)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {data.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          No se encontraron PPLs registrados.
        </div>
      )}
    </div>
  );
};

export default PPLTable;
