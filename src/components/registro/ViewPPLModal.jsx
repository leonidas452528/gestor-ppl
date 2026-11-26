import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import api from '@/services/api';

const ViewPPLModal = ({ isOpen, onClose, ppl }) => {
  const [detailedPPL, setDetailedPPL] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen && ppl) {
      const fetchPPLDetails = async () => {
        setLoading(true);
        try {
          const response = await api.get(`/ppls/${ppl.id_ppl}`);
          setDetailedPPL(response.data.data);
          setError(null);
        } catch (err) {
          setError("No se pudieron cargar los detalles del PPL.");
          console.error(err);
        } finally {
          setLoading(false);
        }
      };
      fetchPPLDetails();
    }
  }, [isOpen, ppl]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card rounded-lg border border-border max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-xl font-semibold">Detalles del PPL</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>
        
        <div className="p-6 space-y-4">
          {loading && <p>Cargando detalles...</p>}
          {error && <p className="text-red-500">{error}</p>}
          {detailedPPL && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-muted-foreground">Nombre Completo</p>
                  <p className="font-semibold">{detailedPPL.nombre}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Cédula</p>
                  <p className="font-semibold">{detailedPPL.cedula}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Delito</p>
                  <p className="font-semibold">{detailedPPL.delito}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Ubicación Actual</p>
                  <p className="font-semibold">{detailedPPL.ubicacion_actual}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Estado</p>
                  <p className="font-semibold">{detailedPPL.estado}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Comportamiento</p>
                  <p className="font-semibold">{detailedPPL.comportamiento}</p>
                </div>
                <div className="md:col-span-2">
                  <p className="text-sm text-muted-foreground">Observaciones</p>
                  <p className="font-semibold">{detailedPPL.observaciones || '-'}</p>
                </div>
                <div className="md:col-span-2">
                  <p className="text-sm text-muted-foreground">Fecha de Captura</p>
                  <p className="font-semibold">{new Date(detailedPPL.fecha_captura).toLocaleDateString()}</p>
                </div>
                <div className="md:col-span-2">
                  <p className="text-sm text-muted-foreground">Hora de Captura</p>
                  <p className="font-semibold">{detailedPPL.hora_captura}</p>
                </div>
                <div className="md:col-span-2">
                  <p className="text-sm text-muted-foreground">Custodio</p>
                  <p className="font-semibold">{detailedPPL.custodio_nombre || 'No asignado'}</p>
                </div>
              </div>
              
              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={onClose}>Cerrar</Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ViewPPLModal;
