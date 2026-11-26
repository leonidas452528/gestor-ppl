import React from 'react';
import { Clock, UserCheck, FileText, AlertCircle } from 'lucide-react';
import { cn } from "@/lib/utils";

const activities = [
  {
    icon: UserCheck,
    title: 'Nueva visita registrada',
    description: 'PPL-1023 - Visita familiar autorizada',
    time: 'Hace 15 minutos',
    color: 'text-green-500'
  },
  {
    icon: FileText,
    title: 'Reporte mÃ©dico actualizado',
    description: 'PPL-1045 - Consulta general completada',
    time: 'Hace 1 hora',
    color: 'text-blue-500'
  },
  {
    icon: AlertCircle,
    title: 'Alerta de conducta',
    description: 'PPL-1067 - Requiere atenciÃ³n',
    time: 'Hace 2 horas',
    color: 'text-red-500'
  },
  {
    icon: UserCheck,
    title: 'Traslado completado',
    description: 'PPL-1089 - Centro Penitenciario Sur',
    time: 'Hace 3 horas',
    color: 'text-purple-500'
  }
];

const RecentActivity = () => {
  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
          <Clock className="w-5 h-5 text-primary" />
        </div>
        <h3 className="text-lg font-semibold">Actividad Reciente</h3>
      </div>
      <div className="space-y-4">
        {activities.map((activity, index) => {
          const Icon = activity.icon;
          return (
            <div key={index} className="flex items-start gap-4 p-3 rounded-lg hover:bg-accent/50 transition-colors">
              <div className={cn("mt-1", activity.color)}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">{activity.title}</p>
                <p className="text-xs text-muted-foreground mt-1">{activity.description}</p>
                <p className="text-xs text-muted-foreground mt-1">{activity.time}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RecentActivity;
