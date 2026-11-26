import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from '@/components/ui/use-toast';
import api from '@/services/api';

const PPLStatusUpdateForm = ({ ppl, onUpdateSuccess }) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    estado_salud: '',
    comportamiento: '',
    estado: '',
    observaciones: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (ppl) {
      setFormData({
        estado_salud: ppl.estado_salud || 'Normal',
        comportamiento: ppl.comportamiento || 'Normal',
        estado: ppl.estado || 'RETENIDO',
        observaciones: ppl.observaciones || '',
      });
    }
  }, [ppl]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!ppl || loading) return;

    setLoading(true);
    try {
      const changes = {};
      const seguimientoEvents = [];

      // Check for changes in estado_salud
      if (formData.estado_salud !== ppl.estado_salud) {
        changes.estado_salud = formData.estado_salud;
        seguimientoEvents.push({
          tipo_evento: 'Medico',
          titulo: `Cambio de Estado de Salud: ${formData.estado_salud}`,
          descripcion: `El estado de salud cambió de '${ppl.estado_salud}' a '${formData.estado_salud}'.`,
        });
      }

      // Check for changes in comportamiento
      if (formData.comportamiento !== ppl.comportamiento) {
        changes.comportamiento = formData.comportamiento;
        seguimientoEvents.push({
          tipo_evento: 'Conducta',
          titulo: `Cambio de Comportamiento: ${formData.comportamiento}`,
          descripcion: `El comportamiento cambió de '${ppl.comportamiento}' a '${formData.comportamiento}'.`,
        });
      }

      // Check for changes in estado (juridical)
      if (formData.estado !== ppl.estado) {
        changes.estado = formData.estado;
        seguimientoEvents.push({
          tipo_evento: 'Juridico',
          titulo: `Cambio de Estado Jurídico: ${formData.estado}`,
          descripcion: `El estado jurídico cambió de '${ppl.estado}' a '${formData.estado}'.`,
        });
      }

      // Check for changes in observaciones
      if (formData.observaciones !== ppl.observaciones) {
        changes.observaciones = formData.observaciones;
        seguimientoEvents.push({
          tipo_evento: 'General',
          titulo: 'Observaciones Actualizadas',
          descripcion: 'Las observaciones del PPL han sido actualizadas.',
        });
      }

      if (Object.keys(changes).length > 0) {
        await api.put(`/ppls/${ppl.id_ppl}`, changes);

        for (const event of seguimientoEvents) {
          await api.post('/seguimiento', { ...event, ppl_id: ppl.id_ppl });
        }
        toast({
          title: "✅ PPL actualizado exitosamente",
          description: `Los datos de ${ppl.nombre} han sido actualizados.`, 
        });
        onUpdateSuccess(); // Trigger refresh in parent component
      } else {
        toast({
          title: "ℹ️ Sin cambios",
          description: "No se detectaron cambios para actualizar.",
        });
      }

    } catch (error) {
      console.error("Error al actualizar PPL:", error);
      toast({
        title: "❌ Error al actualizar PPL",
        description: error.response?.data?.error || "Ocurrió un error inesperado.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!ppl) return <p>Seleccione un PPL para ver y editar sus detalles.</p>;

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-4 border rounded-lg bg-background">
      <h3 className="text-lg font-semibold">Actualizar Detalles de {ppl.nombre}</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="estado_salud">Estado de Salud</Label>
          <Select value={formData.estado_salud} onValueChange={(value) => handleChange('estado_salud', value)}>
            <SelectTrigger id="estado_salud"><SelectValue placeholder="Seleccione estado de salud" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Normal">Normal</SelectItem>
              <SelectItem value="Regular">Regular</SelectItem>
              <SelectItem value="Malo">Malo</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="comportamiento">Comportamiento</Label>
          <Select value={formData.comportamiento} onValueChange={(value) => handleChange('comportamiento', value)}>
            <SelectTrigger id="comportamiento"><SelectValue placeholder="Seleccione comportamiento" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Normal">Normal</SelectItem>
              <SelectItem value="Regular">Regular</SelectItem>
              <SelectItem value="Malo">Malo</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="estado">Estado Jurídico</Label>
          <Select value={formData.estado} onValueChange={(value) => handleChange('estado', value)}>
            <SelectTrigger id="estado"><SelectValue placeholder="Seleccione estado jurídico" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="RETENIDO">RETENIDO</SelectItem>
              <SelectItem value="Visita de abogado">Visita de abogado</SelectItem>
              <SelectItem value="Traslado a audiencia">Traslado a audiencia</SelectItem>
              <SelectItem value="LIBERADO">LIBERADO</SelectItem>
              {/* Add other relevant legal states */}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="observaciones">Observaciones</Label>
        <Textarea
          id="observaciones"
          value={formData.observaciones}
          onChange={(e) => handleChange('observaciones', e.target.value)}
          placeholder="Añada cualquier observación relevante..."
          rows={4}
        />
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Guardando...' : 'Guardar Cambios'}
      </Button>
    </form>
  );
};

export default PPLStatusUpdateForm;
