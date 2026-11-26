import React, { useState, useEffect } from 'react';
    import { X } from 'lucide-react';
    import { Button } from '@/components/ui/button';
    import { Input } from '@/components/ui/input';
    import { Label } from '@/components/ui/label';
    import { useToast } from '@/components/ui/use-toast';
    import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

    const UsuarioModal = ({ isOpen, onClose, usuarioData, onSave }) => {
      const { toast } = useToast();
      const [formData, setFormData] = useState({
        nombre: '', cedula: '', rango: '', rol: '', turno: '', estado: ''
      });

      useEffect(() => {
        setFormData(usuarioData || { nombre: '', cedula: '', rango: '', rol: '', turno: 'Diurno', estado: 'ACTIVO' });
      }, [usuarioData]);

      const handleSubmit = (e) => {
        e.preventDefault();
        
        if (usuarioData) { // Editing existing
          onSave?.({ id_usuario: usuarioData.id_usuario, estado: formData.estado });
          toast({ title: '✅ Usuario actualizado', description: `El estado de ${usuarioData.nombre} ha sido actualizado.` });
        } else { // Creating new
          // This part uses localStorage and is not part of the current request.
          // Kept to avoid breaking user creation.
          const stored = localStorage.getItem('usuarios');
          let usuariosList = stored ? JSON.parse(stored) : [];
          const newUsuario = {
            id: usuariosList.length > 0 ? Math.max(...usuariosList.map(p => p.id)) + 1 : 1,
            ...formData,
          };
          usuariosList.push(newUsuario);
          localStorage.setItem('usuarios', JSON.stringify(usuariosList));
          toast({ title: `✅ Usuario registrado`, description: `${formData.nombre} ha sido agregado en el sistema.` });
        }
        onClose();
      };
      
      const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
      };

      const handleSelectChange = (name, value) => {
        setFormData({ ...formData, [name]: value });
      };

      if (!isOpen) return null;

      return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg border border-border max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h2 className="text-xl font-semibold">{usuarioData ? 'Editar' : 'Nuevo'} Usuario</h2>
              <Button variant="ghost" size="icon" onClick={onClose}><X className="w-5 h-5" /></Button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {usuarioData ? (
                // Edit mode: only show 'estado'
                <div>
                  <p className="mb-4">
                    <span className="font-semibold">Usuario:</span> {usuarioData.nombre} {usuarioData.apellido || ''}
                  </p>
                  <Label>Estado *</Label>
                  <Select name="estado" onValueChange={(v) => handleSelectChange('estado', v)} value={formData.estado}>
                    <SelectTrigger><SelectValue placeholder="Seleccionar estado" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ACTIVO">Activo</SelectItem>
                      <SelectItem value="DE PERMISO">De Permiso</SelectItem>
                      <SelectItem value="CUMPLEAÑOS">Cumpleaños</SelectItem>
                      <SelectItem value="INCAPACITADO">Incapacitado</SelectItem>
                      <SelectItem value="TRASLADADO">Trasladado</SelectItem>
                      <SelectItem value="VACACIONES">Vacaciones</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                // Create mode: show all fields
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><Label htmlFor="nombre">Nombre Completo *</Label><Input id="nombre" name="nombre" value={formData.nombre} onChange={handleChange} required /></div>
                  <div><Label htmlFor="cedula">Cédula *</Label><Input id="cedula" name="cedula" value={formData.cedula} onChange={handleChange} required /></div>
                  <div><Label htmlFor="rango">Rango *</Label><Input id="rango" name="rango" value={formData.rango || ''} onChange={handleChange} required /></div>
                  <div><Label htmlFor="rol">Rol *</Label><Input id="rol" name="rol" value={formData.rol} onChange={handleChange} required /></div>
                  <div>
                    <Label>Turno *</Label>
                    <Select name="turno" onValueChange={(v) => handleSelectChange('turno', v)} value={formData.turno}><SelectTrigger><SelectValue placeholder="Seleccionar turno" /></SelectTrigger><SelectContent><SelectItem value="Diurno">Diurno</SelectItem><SelectItem value="Nocturno">Nocturno</SelectItem></SelectContent></Select>
                  </div>
                  <div>
                    <Label>Estado *</Label>
                    <Select name="estado" onValueChange={(v) => handleSelectChange('estado', v)} value={formData.estado}>
                      <SelectTrigger><SelectValue placeholder="Seleccionar estado" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ACTIVO">Activo</SelectItem>
                        <SelectItem value="DE PERMISO">De Permiso</SelectItem>
                        <SelectItem value="CUMPLEAÑOS">Cumpleaños</SelectItem>
                        <SelectItem value="INCAPACITADO">Incapacitado</SelectItem>
                        <SelectItem value="TRASLADADO">Trasladado</SelectItem>
                        <SelectItem value="VACACIONES">Vacaciones</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
              
              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
                <Button type="submit">{usuarioData ? 'Guardar Cambios' : 'Registrar'}</Button>
              </div>
            </form>
          </div>
        </div>
      );
    };

    export default UsuarioModal;
