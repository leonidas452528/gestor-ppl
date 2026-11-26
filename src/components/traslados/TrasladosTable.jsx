import React, { useState, useEffect } from 'react';
import { Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from "@/lib/utils";
import api from '@/services/api';

const TrasladosTable = ({ searchTerm, onAuthorize, refresh }) => {
  const [ppls, setPpls] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPPLs = async () => {
      try {
        setLoading(true);
        const response = await api.get('/traslados/ppls-pendientes');
        if (response.data.ok) {
          setPpls(response.data.data || []);
        }
      } catch (error) {
        console.error("Error al obtener PPLs para traslado:", error);
        setPpls([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPPLs();
  }, [refresh]);

  const filteredPpls = ppls.filter(ppl =>
    (ppl.nombre || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (ppl.cedula || '').includes(searchTerm) ||
    (ppl.id_ppl?.toString() || '').includes(searchTerm)
  );

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">Cargando PPLs...</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border">
            <th className="text-left py-3 px-4 font-semibold text-sm">Código</th>
            <th className="text-left py-3 px-4 font-semibold text-sm">Nombre</th>
            <th className="text-left py-3 px-4 font-semibold text-sm">Cédula</th>
            <th className="text-left py-3 px-4 font-semibold text-sm">Delito</th>
            <th className="text-left py-3 px-4 font-semibold text-sm">Ubicación Actual</th>
            <th className="text-left py-3 px-4 font-semibold text-sm">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {filteredPpls.map((ppl) => (
            <tr key={ppl.id_ppl} className="border-b border-border hover:bg-accent/50 transition-colors">
              <td className="py-3 px-4 text-sm font-medium">{ppl.id_ppl}</td>
              <td className="py-3 px-4 text-sm">{ppl.nombre}</td>
              <td className="py-3 px-4 text-sm">{ppl.cedula}</td>
              <td className="py-3 px-4 text-sm">{ppl.delito || 'No especificado'}</td>
              <td className="py-3 px-4 text-sm">{ppl.ubicacion_actual || 'N/A'}</td>
              <td className="py-3 px-4">
                <Button 
                  size="sm" 
                  onClick={() => onAuthorize(ppl)} 
                  className="gap-2"
                  disabled={ppl.estado === 'Trasladado'}
                >
                  <Truck className="w-4 h-4" />
                  {ppl.estado === 'Trasladado' ? 'Ya Trasladado' : 'Autorizar Traslado'}
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {filteredPpls.length === 0 && !loading && (
        <div className="text-center py-8 text-muted-foreground">No se encontraron PPLs con comportamiento "Malo" para trasladar.</div>
      )}
    </div>
  );
};

export default TrasladosTable;

