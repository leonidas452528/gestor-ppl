import React, { useState, useEffect, useContext } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import api from '@/services/api';
import { AuthContext } from '@/context/AuthContext'; // Importado pero no usado, lo mantengo por si lo necesitas.

// --- LISTA DE DELITOS ---
const DELITOS_SUGGESTIONS = [
  "Homicidio", "Feminicidio", "Lesiones personales", "Genocidio", "Aborto",
  "Instigación o ayuda al suicidio", "Hurto", "Robo", "Extorsión", "Estafa",
  "Abuso de confianza", "Daño en bien ajeno", "Usurpación", "Receptación",
  "Lavado de activos", "Secuestro", "Desaparición forzada", "Tortura",
  "Desplazamiento forzado", "Constreñimiento ilegal", "Violación de domicilio"
];

// --- LISTA DE ESTACIONES ---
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

// --- ESTADO INICIAL DEL FORMULARIO ---
const initialFormData = {
  nombre: '',
  cedula: '',
  delito: '',
  ubicacion_actual: ESTACIONES[0], // Primera estación por defecto
  estado_salud: 'Normal',
  comportamiento: 'Normal',
  estado: 'RETENIDO', // Estado jurídico por defecto para nuevos PPL
  observaciones: '',
};

// ===================================================================
// --- INICIO DEL COMPONENTE PRINCIPAL (AQUÍ ESTABA EL ERROR) ---
// ===================================================================
const RegistroModal = ({ isOpen, onClose, isEditMode, pplToEdit, onRefresh }) => {

  // --- HOOKS Y ESTADOS QUE FALTABAN ---
  const { toast } = useToast();
  const [formData, setFormData] = useState(initialFormData);
  const [cedulaCheckResult, setCedulaCheckResult] = useState(null);
  const [cedulaCheckModalOpen, setCedulaCheckModalOpen] = useState(false);
  const [showDelitoSuggestions, setShowDelitoSuggestions] = useState(false);
  const [filteredDelitos, setFilteredDelitos] = useState(DELITOS_SUGGESTIONS);
  
  // --- LÓGICA PARA LLENAR EL FORMULARIO EN MODO EDICIÓN ---
  useEffect(() => {
    if (isOpen) {
      if (isEditMode && pplToEdit) {
        setFormData({
          nombre: pplToEdit.nombre || '',
          cedula: pplToEdit.cedula || '',
          delito: pplToEdit.delito || '',
          ubicacion_actual: pplToEdit.ubicacion_actual || 'Estación de Policía',
          estado_salud: pplToEdit.estado_salud || 'Normal',
          comportamiento: pplToEdit.comportamiento || 'Normal',
          estado: pplToEdit.estado || 'RETENIDO',
          observaciones: pplToEdit.observaciones || '',
        });
      } else {
        setFormData(initialFormData); // Resetea el formulario para un nuevo registro
      }
    }
  }, [isOpen, isEditMode, pplToEdit]);

  // --- MANEJADORES DE DELITOS (INFERIDOS DE TU JSX) ---
  const handleDelitoChange = (e) => {
    const value = e.target.value;
    setFormData({ ...formData, delito: value });
    if (value) {
      setFilteredDelitos(
        DELITOS_SUGGESTIONS.filter(d =>
          d.toLowerCase().includes(value.toLowerCase())
        )
      );
      setShowDelitoSuggestions(true);
    } else {
      setShowDelitoSuggestions(false);
    }
  };

  const selectDelito = (delito) => {
    setFormData({ ...formData, delito: delito });
    setShowDelitoSuggestions(false);
  };
  
  // --- INICIO DE LAS FUNCIONES QUE PROPORCIONASTE ---
  // (Ahora están dentro del componente y tienen acceso a state y props)

  const handleCedulaCheck = async () => {
    if (!formData.cedula) {
      toast({
        title: "⚠️ Cédula Requerida",
        description: "Por favor, ingrese un número de cédula para verificar.",
        variant: "warning",
      });
      return;
    }
    try {
      const response = await api.get(`/ppls/check-cedula/${formData.cedula}`);
      if (response.data.exists) {
        setCedulaCheckResult(response.data.data);
      } else {
        setCedulaCheckResult(null);
      }
      setCedulaCheckModalOpen(true);
    } catch (error) {
      console.error("Error al verificar cédula:", error);
      toast({
        title: "❌ Error de Verificación",
        description: error.response?.data?.error || "Ocurrió un error al verificar la cédula.",
        variant: "destructive",
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (isEditMode) {
        await api.put(`/ppls/${pplToEdit.id_ppl}`, formData);
        toast({
          title: "✅ PPL actualizado exitosamente",
          description: `${formData.nombre} ha sido actualizado.`,
        });
      } else {
        // Verificar cédula antes de registrar
        try {
          const checkResponse = await api.get(`/ppls/check-cedula/${formData.cedula}`);
          if (checkResponse.data.exists) {
            setCedulaCheckResult(checkResponse.data.data);
            setCedulaCheckModalOpen(true);
            toast({
              title: "⚠️ Cédula ya registrada",
              description: "Ya existe un PPL registrado con esta cédula.",
              variant: "destructive",
            });
            return; // Detener el registro
          }
        } catch (error) {
          // Si hay error en la verificación, continuar (puede ser que el endpoint no exista aún)
          console.warn("No se pudo verificar la cédula:", error);
        }

        const newPPL = {
          nombre: formData.nombre,
          cedula: formData.cedula,
          delito: formData.delito,
          ubicacion_actual: formData.ubicacion_actual,
          estado_salud: formData.estado_salud,
          comportamiento: formData.comportamiento,
          estado: formData.estado, // Incluir el nuevo campo de estado jurídico
          observaciones: formData.observaciones || 'N/A', // Si está vacío, usar 'N/A'
        };

        const response = await api.post('/ppls', newPPL);
        // Obtener el ID del nuevo PPL desde la respuesta
        const nuevoPPLId = response.data.id_ppl || response.data.data?.id_ppl;

        // Registrar el primer evento de seguimiento
        await api.post('/seguimiento', {
          ppl_id: nuevoPPLId,
          tipo_evento: 'Juridico',
          titulo: 'Ingreso y Registro',
          descripcion: `PPL registrado en el sistema desde ${formData.ubicacion_actual}. Delito: ${formData.delito}`,
        });
        toast({
          title: "✅ PPL registrado exitosamente",
          description: `${formData.nombre} ha sido agregado al sistema.`,
        });
      }
      // Esperar un momento antes de refrescar para asegurar que la BD esté actualizada
      setTimeout(() => {
        onRefresh();
        onClose();
      }, 500);
    } catch (error) {
      const errorMessage = error.response?.data?.error || (isEditMode ? "No se pudo actualizar el PPL." : "No se pudo registrar el PPL.");
      toast({
        title: `❌ Error al ${isEditMode ? 'actualizar' : 'registrar'} PPL`,
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  if (!isOpen) return null;

  // --- INICIO DEL JSX (AHORA DENTRO DEL RETURN DEL COMPONENTE) ---
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card rounded-lg border border-border max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-xl font-semibold">{isEditMode ? 'Editar PPL' : 'Nuevo Registro PPL'}</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="nombre">Nombre Completo *</Label>
              <Input id="nombre" value={formData.nombre} onChange={(e) => setFormData({...formData, nombre: e.target.value})} required />
            </div>
            <div>
              <Label htmlFor="cedula">Cédula *</Label>
              <div className="flex gap-2">
                <Input id="cedula" value={formData.cedula} onChange={(e) => setFormData({...formData, cedula: e.target.value})} required />
                <Button type="button" variant="outline" onClick={handleCedulaCheck} disabled={isEditMode}>Verificar</Button>
              </div>
            </div>
            <div>
              <Label htmlFor="delito">Delito *</Label>
              <div className="relative">
                <Input
                  id="delito"
                  value={formData.delito}
                  onChange={handleDelitoChange} // Corregido para usar el manejador
                  onFocus={() => setShowDelitoSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowDelitoSuggestions(false), 100) } // Delay to allow click on suggestion
                  required
                />
                {showDelitoSuggestions && filteredDelitos.length > 0 && (
                  <ul className="absolute z-10 w-full bg-popover border border-border rounded-md mt-1 max-h-48 overflow-y-auto shadow-lg">
                    {filteredDelitos.map((delito, index) => (
                      <li
                        key={index}
                        className="px-4 py-2 cursor-pointer hover:bg-accent hover:text-accent-foreground"
                        onMouseDown={() => selectDelito(delito)} // Corregido para usar el manejador
                      >
                        {delito}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            <div>
              <Label htmlFor="ubicacion_actual">Ubicación Actual *</Label>
              <Select value={formData.ubicacion_actual} onValueChange={(value) => setFormData({ ...formData, ubicacion_actual: value })}>
                <SelectTrigger id="ubicacion_actual"><SelectValue placeholder="Seleccione una estación" /></SelectTrigger>
                <SelectContent>
                  {ESTACIONES.map((estacion) => (
                    <SelectItem key={estacion} value={estacion}>{estacion}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="estado_salud">Estado de Salud</Label>
              <Select value={formData.estado_salud} onValueChange={(value) => setFormData({ ...formData, estado_salud: value })}>
                <SelectTrigger id="estado_salud"><SelectValue placeholder="Seleccione un estado de salud" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Normal">Normal</SelectItem>
                  <SelectItem value="Regular">Regular</SelectItem>
                  <SelectItem value="Malo">Malo</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="estado">Estado Jurídico</Label>
              {isEditMode ? (
                <Select value={formData.estado} onValueChange={(value) => setFormData({ ...formData, estado: value })}>
                  <SelectTrigger id="estado"><SelectValue placeholder="Seleccione un estado jurídico" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="RETENIDO">RETENIDO</SelectItem>
                    <SelectItem value="Visita de abogado">Visita de abogado</SelectItem>
                    <SelectItem value="Traslado a audiencia">Traslado a audiencia</SelectItem>
                    <SelectItem value="LIBERADO">LIBERADO</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <Input id="estado" value="RETENIDO" disabled className="bg-muted text-muted-foreground" />
              )}
            </div>
            <div>
              <Label htmlFor="comportamiento">Comportamiento</Label>
              <Select value={formData.comportamiento} onValueChange={(value) => setFormData({ ...formData, comportamiento: value })}>
                <SelectTrigger id="comportamiento"><SelectValue placeholder="Seleccione un comportamiento" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Normal">Normal</SelectItem>
                  <SelectItem value="Regular">Regular</SelectItem>
                  <SelectItem value="Malo">Malo</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="observaciones">Observaciones</Label>
            <Textarea id="observaciones" value={formData.observaciones} onChange={(e) => setFormData({...formData, observaciones: e.target.value})} placeholder="Añada cualquier observación relevante..." />
          </div>
          
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit">{isEditMode ? 'Guardar Cambios' : 'Registrar PPL'}</Button>
          </div>
        </form> {/* Faltaba esta etiqueta de cierre en tu fragmento, pero el JSX estaba correcto */}
      </div>
      <CedulaVerificationModal isOpen={cedulaCheckModalOpen} onClose={() => setCedulaCheckModalOpen(false)} result={cedulaCheckResult} />
    </div>
  );
}; // --- CIERRE DEL COMPONENTE PRINCIPAL ---

// ===================================================================
// --- INICIO DEL MODAL DE VERIFICACIÓN (Este estaba bien) ---
// ===================================================================
const CedulaVerificationModal = ({ isOpen, onClose, result }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card rounded-lg border border-border max-w-md w-full p-6">
        <div className="flex items-center justify-between border-b border-border pb-3 mb-4">
          <h3 className="text-lg font-semibold">Verificación de Cédula</h3>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>
        {result ? (
          <div className="space-y-3">
            <p className="text-red-500 font-medium text-lg">⚠️ Cédula ya registrada</p>
            <div className="bg-accent/50 p-4 rounded-lg space-y-2">
              <p><strong>ID PPL:</strong> {result.id_ppl}</p>
              <p><strong>Nombre:</strong> {result.nombre}</p>
              <p><strong>Cédula:</strong> {result.cedula}</p>
              <p><strong>Delito:</strong> {result.delito || 'N/A'}</p>
              <p><strong>Ubicación Actual:</strong> {result.ubicacion_actual || 'N/A'}</p>
              <p><strong>Estado:</strong> {result.estado || 'N/A'}</p>
              <p><strong>Estado de Salud:</strong> {result.estado_salud || 'N/A'}</p>
              <p><strong>Comportamiento:</strong> {result.comportamiento || 'N/A'}</p>
              {result.fecha_captura && (
                <p><strong>Fecha de Captura:</strong> {new Date(result.fecha_captura).toLocaleDateString()}</p>
              )}
            </div>
            <p className="text-sm text-muted-foreground">No se puede registrar un PPL con una cédula ya existente.</p>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-green-500 font-medium">✅ Cédula disponible.</p>
            <p className="text-sm text-muted-foreground">Puede continuar con el registro.</p>
          </div>
        )}
        <div className="flex justify-end mt-6">
          <Button onClick={onClose}>Cerrar</Button>
        </div>
      </div>
    </div>
  );
};

export default RegistroModal;