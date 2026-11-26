import React, { useState, useContext, useCallback } from 'react';
import { AuthContext } from "@/context/AuthContext";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { PlusCircle } from 'lucide-react';

const MinutaForm = ({ onEntryAdded, isMinutaClosed }) => {
    const { user } = useContext(AuthContext);
    const { toast } = useToast();
    const [descripcion, setDescripcion] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Inicializamos el formulario con todos los datos relevantes del usuario
    const [formData, setFormData] = useState({
        nombre: user?.nombreCompleto || '',
        rango: user?.rango || 'N/A',
        placa: user?.placa || 'N/A',
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!descripcion.trim()) {
            toast({ variant: 'destructive', title: 'Error', description: 'La descripción no puede estar vacía.' });
            return;
        }

        if (!user?.id_usuario) {
            toast({ variant: 'destructive', title: 'Error de autenticación', description: 'No se pudo identificar al usuario.' });
            return;
        }

        setIsSubmitting(true);

        try {
            const response = await fetch('/api/minutas', { // Llama al POST de minuta_routes.py
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    descripcion: descripcion,
                    id_uniformado: user.id_usuario,
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Error al guardar la constancia.');
            }

            const newEntry = await response.json();
            if (onEntryAdded) {
                onEntryAdded(newEntry);
            }
            toast({ title: '✅ Constancia Registrada', description: 'La novedad ha sido añadida a la minuta.' });
            setDescripcion('');
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error en el servidor', description: error.message });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-card p-6 rounded-lg border border-border">
            <h2 className="text-xl font-semibold mb-4">Registrar Constancia</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div><Label>Nombre del Uniformado</Label><Input value={formData.nombre} readOnly disabled /></div>
                    <div><Label>Placa</Label><Input value={formData.placa} readOnly disabled /></div>
                </div>
                <div>
                    <Label htmlFor="descripcion">Descripción del Evento *</Label>
                    <Textarea
                        id="descripcion"
                        placeholder="Describa la novedad o evento ocurrido..."
                        value={descripcion}
                        onChange={(e) => setDescripcion(e.target.value)}
                        disabled={isMinutaClosed || isSubmitting}
                        required
                    />
                </div>
                <div className="flex justify-end">
                    <Button type="submit" disabled={isMinutaClosed || isSubmitting} className="gap-2">
                        <PlusCircle className="w-4 h-4" />
                        {isSubmitting ? 'Guardando...' : 'Añadir a la Minuta'}
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default MinutaForm;
