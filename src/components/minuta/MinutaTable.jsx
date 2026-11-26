import React from 'react';
import { cn } from "@/lib/utils";
import { BadgeCheck } from 'lucide-react';

const MinutaTable = ({ entries, loading }) => {
    if (loading) {
        return <div className="text-center py-8 text-muted-foreground">Cargando registros desde la base de datos...</div>;
    }

    return (
        <div className="bg-card p-6 rounded-lg border border-border">
            <h2 className="text-xl font-semibold mb-4">Registros de la Minuta</h2>
            <div className="overflow-y-auto max-h-[500px] pr-2">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-border sticky top-0 bg-card">
                            <th className="text-left py-3 px-4 font-semibold text-sm w-[25%]">Fecha/Hora</th>
                            <th className="text-left py-3 px-4 font-semibold text-sm w-[20%]">Placa</th>
                            <th className="text-left py-3 px-4 font-semibold text-sm w-[10%]">Uniformado</th>
                            <th className="text-left py-3 px-4 font-semibold text-sm w-2/5">Descripción</th>
                        </tr>
                    </thead>
                    <tbody>
                        {entries.length > 0 ? entries.filter(Boolean).map((entry, index) => (
                            <tr key={index} className={cn("border-b border-border hover:bg-accent/50 transition-colors", entry.isSignature && 'bg-primary/10')}>
                                <td className="py-3 px-4 text-sm align-top">{new Date(entry.datetime).toLocaleString()}</td>
                                <td className="py-3 px-4 text-sm align-top">{entry.placa || 'N/A'}</td>
                                <td className="py-3 px-4 text-sm align-top font-medium">{entry.nombre}<br/><span className="text-xs text-muted-foreground">{entry.rango || 'Sin Rango'}</span></td>
                                <td className="py-3 px-4 text-sm align-top">
                                    {entry.isSignature ? (
                                        <div className="flex items-center gap-2 font-semibold text-primary">
                                            <BadgeCheck className="w-5 h-5"/>
                                            <span>{entry.descripcion}</span>
                                        </div>
                                    ) : (
                                        entry.descripcion
                                    )}
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="4" className="text-center py-8 text-muted-foreground">
                                    No hay registros en la minuta todavía.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default MinutaTable;
