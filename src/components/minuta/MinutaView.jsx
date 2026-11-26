import React, { useState, useEffect, useCallback } from 'react';
import MinutaForm from './MinutaForm';
import MinutaTable from './MinutaTable';
import MinutaSignatureModal from './MinutaSignatureModal';
import { Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';

/**
 * Componente principal que orquesta la vista de la minuta.
 * Se encarga de obtener los datos del backend y pasarlos a los componentes hijos.
 */
const MinutaView = () => {
    const [entries, setEntries] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isMinutaClosed, setIsMinutaClosed] = useState(false);
    const { toast } = useToast();

    // Función para obtener todas las entradas de la minuta desde el backend.
    const fetchMinutas = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await fetch('/api/minutas'); // Llama al GET de minuta_routes.py
            if (!response.ok) {
                throw new Error('No se pudieron cargar las minutas desde la base de datos.');
            }
            const result = await response.json();
            if (result.ok) {
                // Mapeamos los datos del backend a lo que espera MinutaTable
                // Filtramos cualquier entrada nula o indefinida antes de mapear
                const validData = result.data.filter(Boolean);

                const formattedEntries = validData.map(entry => ({
                    ...entry,
                    datetime: entry.fecha_hora, // Renombramos para que coincida con la tabla
                    nombre: entry.nombre_uniformado,
                }));

                // Comprobar si la minuta ya ha sido firmada
                const signatureExists = formattedEntries.some(entry => entry.issignature);
                setIsMinutaClosed(signatureExists);
                setEntries(formattedEntries);
            } else {
                throw new Error(result.error || 'Error en la respuesta del servidor.');
            }
        } catch (err) {
            setError(err.message);
            toast({ variant: 'destructive', title: 'Error de Carga', description: err.message });
        } finally {
            setIsLoading(false);
        }
    }, [toast]);

    // Cargar los datos iniciales cuando el componente se monta.
    useEffect(() => {
        fetchMinutas();
    }, [fetchMinutas]);

    // Esta función se pasa como prop a MinutaForm.
    // Cuando se llama, simplemente recarga los datos.
    const handleNewEntry = () => {
        fetchMinutas();
    };

    // Función para manejar la firma de la minuta.
    const handleSignMinuta = async (signature) => {
        try {
            const response = await fetch('/api/minutas', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id_uniformado: signature.id_firmado_por,
                    id_firmado_por: signature.id_firmado_por,
                    descripcion: `Minuta cerrada y firmada por ${signature.nombre}.`,
                    is_signature: true,
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'No se pudo firmar la minuta.');
            }

            toast({ title: "✅ Minuta Cerrada", description: "El turno ha sido cerrado y firmado exitosamente." });
            setIsModalOpen(false);
            fetchMinutas(); // Recargar para mostrar la firma y deshabilitar el formulario.

        } catch (err) {
            toast({ variant: 'destructive', title: 'Error al Firmar', description: err.message });
        }
    };

    if (error) {
        return <div className="text-center py-8 text-red-500">Error: {error}</div>;
    }

    return (
        <div className="space-y-6">
            <MinutaForm addEntry={handleNewEntry} isMinutaClosed={isMinutaClosed} />
            <MinutaTable entries={entries} loading={isLoading} />
            <div className="flex justify-end">
                <Button onClick={() => setIsModalOpen(true)} disabled={isMinutaClosed || isLoading} className="gap-2 bg-red-600 hover:bg-red-700">
                    <Lock className="w-4 h-4"/>
                    {isMinutaClosed ? 'Minuta ya Firmada' : 'Cerrar y Firmar Minuta'}
                </Button>
            </div>
            <MinutaSignatureModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSign={handleSignMinuta} entries={entries} />
        </div>
    );
};

export default MinutaView;