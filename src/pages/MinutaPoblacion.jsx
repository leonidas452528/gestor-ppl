import React, { useState, useEffect, useContext, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { BookText, Lock, FileDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MinutaForm from '@/components/minuta/MinutaForm';
import MinutaTable from '@/components/minuta/MinutaTable';
import MinutaSignatureModal from '@/components/minuta/MinutaSignatureModal';
import { AuthContext } from "../context/AuthContext";
import { useToast } from '@/components/ui/use-toast';
import { getMinutas } from '@/services/api'; // Importar la función

const MinutaPoblacion = () => {
    const { user, loading } = useContext(AuthContext);
    const { toast } = useToast();
    const [entries, setEntries] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const ROLES = {
        OFICIAL: 'oficial',
        COMANDANTE_GUARDIA: 'comandante_guardia',
        SUBOFICIAL: 'suboficial',
        CUSTODIO: 'custodio',
        CENTINELA: 'centinela',
        SALA_SIEPS: 'sala_sieps',
    };

    const fetchEntries = useCallback(async () => {
        try {
            const response = await getMinutas();
            if (response.ok) {
                setEntries(response.data);
            } else {
                throw new Error(response.error || 'Error al obtener las minutas');
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error de Carga",
                description: `No se pudieron cargar las constancias: ${error.message}`,
            });
            setEntries([]);
        }
    }, [toast]);

    useEffect(() => {
        if (user) {
            fetchEntries();
        }
    }, [user, fetchEntries]);

    const handleSignMinuta = async (signature) => {
        try {
            const response = await fetch('/api/minutas/cerrar', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include'
            });

            const data = await response.json();
            
            if (data.ok) {
                toast({
                    title: "✅ Minuta Cerrada",
                    description: "El cierre de minuta se ha registrado exitosamente.",
                });
                fetchEntries(); // Recargar las entradas para mostrar el mensaje de cierre
            } else {
                throw new Error(data.error || 'Error al cerrar la minuta');
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error",
                description: error.message || 'No se pudo cerrar la minuta.',
            });
        }
    };
    
    const handleExport = async () => {
        try {
            const response = await fetch('/api/minutas/exportar-excel', {
                method: 'GET',
                credentials: 'include'
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Error al exportar');
            }

            // Obtener el blob del archivo
            const blob = await response.blob();
            
            // Crear un enlace temporal para descargar
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            
            // Obtener el nombre del archivo del header Content-Disposition o usar uno por defecto
            const contentDisposition = response.headers.get('Content-Disposition');
            let filename = 'minuta_poblacion.xlsx';
            if (contentDisposition) {
                const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
                if (filenameMatch && filenameMatch[1]) {
                    filename = filenameMatch[1].replace(/['"]/g, '');
                }
            }
            
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);

            toast({
                title: "✅ Exportación Exitosa",
                description: "El archivo Excel se ha descargado correctamente.",
            });
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error al Exportar",
                description: error.message || 'No se pudo exportar la minuta.',
            });
        }
    };

    if (loading || !user) {
        return <div>Cargando...</div>; // O un spinner de carga
    }

    // Verificar si hay algún cierre de minuta (pero NO bloquea el registro)
    const hasCierreMinuta = entries.some(e => e && e.descripcion && e.descripcion.includes('hizo el cierre de minuta'));
    const canSign = user.rol === ROLES.OFICIAL || user.rol === ROLES.SALA_SIEPS;
    const canExport = true; // Todos pueden exportar

    return (
        <>
            <Helmet>
                <title>Minuta de Población - Sistema PPLs</title>
                <meta name="description" content="Registro de constancias internas de la estación." />
            </Helmet>

            <div className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
                            <BookText className="w-8 h-8" />
                            Minuta de Población
                        </h1>
                        <p className="text-muted-foreground mt-1">Registro de constancias y novedades del turno.</p>
                    </div>
                    <div className="flex gap-2">
                        {canExport && <Button variant="outline" onClick={handleExport} className="gap-2"><FileDown className="w-4 h-4" /> Exportar (Excel)</Button>}
                        {canSign && <Button onClick={() => setIsModalOpen(true)} className="gap-2"><Lock className="w-4 h-4" /> Cerrar Minuta de Turno</Button>}
                    </div>
                </div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                    <MinutaForm onEntryAdded={fetchEntries} isMinutaClosed={false} />
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                    <MinutaTable entries={entries} />
                </motion.div>
            </div>
            
            <MinutaSignatureModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSign={handleSignMinuta}
                entries={entries.filter(e => e && !e.isSignature)}
            />
        </>
    );
};

export default MinutaPoblacion;

