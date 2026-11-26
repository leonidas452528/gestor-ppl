import React, { useState } from 'react';
import { X, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import api from '@/services/api';

// Lista de estaciones (misma que en RegistroModal)
const ESTACIONES = [
  'Estación De Policía Meléndez',
  'Policía Nacional Estación El Caney',
  'Estación de Policía Limonar',
  'Estación de Policía El Vallado',
  'Estación De Policía La María',
  'Estación de Policía Fray Damián',
  'Estación de Policía Terrón Colorado',
  'Estacion de Policia La Sultana',
  'Estación De Policía Cai Terminal',
  'Estación de Policía La Flora',
  'Policía Metropolitana Estación San Francisco',
  'Estación de Policía Junín',
  'Estación de Policía Sucre',
  'Policía Metropolitana Santiago de Cali',
];

const TrasladoModal = ({ isOpen, onClose, ppl, onSuccess }) => {
  const { toast } = useToast();
  const [tipo, setTipo] = useState('Preventivo');
  const [destino, setDestino] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!tipo || !destino) {
      toast({ variant: "destructive", title: "Error", description: "Debe seleccionar tipo y destino del traslado." });
      return;
    }

    if (!ppl || !ppl.id_ppl) {
      toast({ variant: "destructive", title: "Error", description: "Datos del PPL no válidos." });
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await api.post('/traslados/autorizar', {
        ppl_id: ppl.id_ppl,
        destino: destino,
        tipo_destino: tipo
      });

      if (response.data.ok) {
        toast({
          title: "✅ Traslado Autorizado",
          description: `${ppl.nombre} ha sido trasladado a ${destino}. Se registró en la minuta.`,
        });
        if (onSuccess) {
          onSuccess();
        }
        onClose();
        // Resetear formulario
        setTipo('Preventivo');
        setDestino('');
      } else {
        throw new Error(response.data.error || 'Error al autorizar traslado');
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error al Autorizar Traslado",
        description: error.response?.data?.error || error.message || 'No se pudo autorizar el traslado.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen || !ppl) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card rounded-lg border border-border max-w-lg w-full">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-xl font-semibold">Autorizar Traslado</h2>
          <Button variant="ghost" size="icon" onClick={onClose} disabled={isSubmitting}>
            <X className="w-5 h-5" />
          </Button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="bg-accent/50 p-4 rounded-lg">
            <p className="font-medium text-lg">{ppl.nombre}</p>
            <p className="text-sm text-muted-foreground">ID: {ppl.id_ppl} | Cédula: {ppl.cedula}</p>
            <p className="text-sm text-muted-foreground">Delito: {ppl.delito || 'No especificado'}</p>
            <p className="text-sm text-muted-foreground">Ubicación Actual: {ppl.ubicacion_actual || 'N/A'}</p>
          </div>
          
          <div className="space-y-4">
            <div>
              <Label>Tipo de Traslado *</Label>
              <Select value={tipo} onValueChange={setTipo}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar tipo..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Judicial">Judicial</SelectItem>
                  <SelectItem value="Preventivo">Preventivo</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Estación Destino *</Label>
              <Select value={destino} onValueChange={setDestino}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar estación destino..." />
                </SelectTrigger>
                <SelectContent>
                  {ESTACIONES.map(estacion => (
                    <SelectItem key={estacion} value={estacion}>
                      {estacion}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancelar
            </Button>
            <Button type="submit" className="gap-2" disabled={isSubmitting || !destino}>
              <Truck className="w-4 h-4"/>
              {isSubmitting ? 'Autorizando...' : 'Autorizar Traslado'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TrasladoModal;
