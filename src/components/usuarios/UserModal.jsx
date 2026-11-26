import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';

const UserModal = ({ isOpen, onClose }) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    rol: '',
    password: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const stored = localStorage.getItem('users');
    const users = stored ? JSON.parse(stored) : [];
    
    const newUser = {
      id: users.length + 1,
      nombre: formData.nombre,
      email: formData.email,
      rol: formData.rol,
      estado: 'Activo'
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    toast({
      title: "Usuario creado exitosamente",
      description: `${formData.nombre} ha sido agregado al sistema.`,
    });
    
    setFormData({ nombre: '', email: '', rol: '', password: '' });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card rounded-lg border border-border max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-xl font-semibold">Nuevo Usuario</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <Label htmlFor="nombre">Nombre Completo *</Label>
            <Input
              id="nombre"
              value={formData.nombre}
              onChange={(e) => setFormData({...formData, nombre: e.target.value})}
              required
            />
          </div>
          <div>
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              required
            />
          </div>
          <div>
            <Label htmlFor="rol">Rol *</Label>
            <Input
              id="rol"
              value={formData.rol}
              onChange={(e) => setFormData({...formData, rol: e.target.value})}
              placeholder="Ej: Administrador, Guardia, Jurídico, Médico"
              required
            />
          </div>
          <div>
            <Label htmlFor="password">ContraseÃ±a *</Label>
            <Input
              id="password"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              required
            />
          </div>
          
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">
              Crear Usuario
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserModal;
