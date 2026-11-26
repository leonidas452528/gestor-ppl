import React, { useState, useEffect } from 'react';
import { Users, TrendingUp, AlertCircle, Activity } from 'lucide-react';
import api from '@/services/api';

const StatsOverview = () => {
  const [stats, setStats] = useState([
    { icon: Users, label: 'Población Total', value: '0', color: 'bg-blue-500' },
    { icon: TrendingUp, label: 'Traslados Totales', value: '0', color: 'bg-green-500' },
    { icon: AlertCircle, label: 'Casos Críticos', value: '0', color: 'bg-red-500' },
    { icon: Activity, label: 'Delitos Registrados', value: '0', color: 'bg-purple-500' }
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/estadisticas');
        if (response.data.ok) {
          const data = response.data.data;
          setStats([
            { icon: Users, label: 'Población Total', value: data.total_ppls?.toString() || '0', color: 'bg-blue-500' },
            { icon: TrendingUp, label: 'Traslados Totales', value: data.total_traslados?.toString() || '0', color: 'bg-green-500' },
            { icon: AlertCircle, label: 'Casos Críticos', 
              value: ((data.ppls_por_salud?.find(s => s.estado_salud === 'Malo')?.total || 0) + 
                      (data.ppls_por_comportamiento?.find(c => c.comportamiento === 'Malo')?.total || 0)).toString(), 
              color: 'bg-red-500' },
            { icon: Activity, label: 'Tipos de Delitos', value: data.delitos_comunes?.length?.toString() || '0', color: 'bg-purple-500' }
          ]);
        }
      } catch (error) {
        console.error("Error al obtener estadísticas:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">Cargando estadísticas...</div>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div key={index} className="bg-card rounded-lg border border-border p-6 card-hover">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatsOverview;