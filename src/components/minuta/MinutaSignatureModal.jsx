import React, { useState, useContext } from 'react';
import { AuthContext } from '@/context/AuthContext';
import { X, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';

const MinutaSignatureModal = ({ isOpen, onClose, onSign, entries }) => {
    const { user } = useContext(AuthContext);
    const { toast } = useToast();

    // Usamos el nombre completo y el rango del usuario para la firma
    const [signature, setSignature] = useState({
        id_firmado_por: user?.id_usuario || null,
        nombre: user?.nombreCompleto || '',
        rango: user?.rango || 'N/A',
        placa: user?.placa || 'N/A',
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        await onSign(signature);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-card rounded-lg border border-border max-w-lg w-full">
                <div className="flex items-center justify-between p-6 border-b border-border">
                    <h2 className="text-xl font-semibold">Cerrar y Firmar Minuta de Turno</h2>
                    <Button variant="ghost" size="icon" onClick={onClose}><X className="w-5 h-5" /></Button>
                </div>
                
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div>
                        <h3 className="font-medium">Resumen del Turno</h3>
                        <p className="text-sm text-muted-foreground">Se han registrado <span className="font-bold text-foreground">{entries.length}</span> constancias en este turno.</p>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <Label>Firmado por</Label>
                            <Input value={signature.nombre} readOnly disabled />
                        </div>
                        <div>
                            <Label>Placa</Label>
                            <Input value={signature.placa} readOnly disabled />
                        </div>
                    </div>
                    
                    <p className="text-xs text-muted-foreground text-center">Al confirmar, se añadirá un registro de cierre de minuta. Los registros seguirán disponibles para agregar.</p>

                    <div className="flex justify-end gap-3 pt-4">
                        <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
                        <Button type="submit" className="gap-2 bg-red-600 hover:bg-red-700"><Lock className="w-4 h-4"/> Confirmar y Firmar</Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default MinutaSignatureModal;
