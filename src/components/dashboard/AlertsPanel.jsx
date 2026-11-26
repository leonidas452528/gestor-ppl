import React from 'react';
import { AlertTriangle, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { cn } from "@/lib/utils";

const alerts = [
  {
    level: 'high',
    title: 'Audiencia pendiente',
    description: 'PPL-1034 - Audiencia en 2 dÃ­as',
    time: 'Urgente'
  },
  {
    level: 'medium',
    title: 'RevisiÃ³n mÃ©dica',
    description: 'PPL-1056 - Control mensual vencido',
    time: 'Hace 1 dÃ­a'
  },
  {
    level: 'low',
    title: 'ActualizaciÃ³n de datos',
    description: 'PPL-1078 - InformaciÃ³n incompleta',
    time: 'Hace 3 dÃ­as'
  }
];

const AlertsPanel = () => {
  const { toast } = useToast();

  const handleViewAll = () => {
    toast({
      title: "ðŸš§ Vista completa no implementada",
      description: "Esta funciÃ³n estarÃ¡ disponible prÃ³ximamente. Â¡SolicÃ­tala en tu siguiente prompt! ðŸš€",
    });
  };

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-red-500/10 rounded-lg flex items-center justify-center">
            <Bell className="w-5 h-5 text-red-500" />
          </div>
          <h3 className="text-lg font-semibold">Alertas Activas</h3>
        </div>
        <Button variant="ghost" size="sm" onClick={handleViewAll}>
          Ver todas
        </Button>
      </div>
      <div className="space-y-3">
        {alerts.map((alert, index) => (
          <div
            key={index}
            className={cn(
              "p-4 rounded-lg border-l-4",
              alert.level === 'high' && "bg-red-500/10 border-red-500",
              alert.level === 'medium' && "bg-yellow-500/10 border-yellow-500",
              alert.level === 'low' && "bg-blue-500/10 border-blue-500"
            )}
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className={cn(
                "w-5 h-5 mt-0.5",
                alert.level === 'high' && "text-red-500",
                alert.level === 'medium' && "text-yellow-500",
                alert.level === 'low' && "text-blue-500"
              )} />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">{alert.title}</p>
                <p className="text-xs text-muted-foreground mt-1">{alert.description}</p>
                <p className="text-xs text-muted-foreground mt-1">{alert.time}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AlertsPanel;

