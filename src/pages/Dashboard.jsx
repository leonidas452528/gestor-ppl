import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Users, UserCheck, TrendingUp, AlertTriangle, Calendar, MapPin } from 'lucide-react';
import StatsCard from '@/components/dashboard/StatsCard';
import RecentActivity from '@/components/dashboard/RecentActivity';
import AlertsPanel from '@/components/dashboard/AlertsPanel';
import api from '@/services/api'; // Importa tu instancia de axios configurada
import DashboardSkeleton from '@/components/dashboard/DashboardSkeleton';

const Dashboard = () => {
  const [stats, setStats] = useState([]);
  const [proximasAudiencias, setProximasAudiencias] = useState([]);
  const [distribucionPorCentro, setDistribucionPorCentro] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await api.get('/estadisticas/dashboard'); // Usa 'api' y la ruta relativa
        const data = response.data;
        // Calcular cambios basados en datos reales (comparar con mes anterior si es posible)
        // Por ahora, usamos valores reales sin cambios calculados
        setStats([
          {
            icon: Users,
            label: 'Total PPLs',
            value: data.total_ppls || 0,
            change: '', // Se puede calcular comparando con datos históricos
            trend: 'up',
            color: 'bg-blue-500'
          },
          {
            icon: UserCheck,
            label: 'Visitas Hoy',
            value: data.visitas_hoy || 0,
            change: '',
            trend: 'up',
            color: 'bg-green-500'
          },
          {
            icon: TrendingUp,
            label: 'Traslados Mes',
            value: data.traslados_mes || 0,
            change: '',
            trend: 'up',
            color: 'bg-purple-500'
          },
          {
            icon: AlertTriangle,
            label: 'Alertas Activas',
            value: data.alertas_activas || 0,
            change: '',
            trend: 'up',
            color: 'bg-red-500'
          }
        ]);
        setProximasAudiencias(data.proximas_audiencias || []);
        setDistribucionPorCentro(data.distribucion_por_centro || []);
        setLoading(false);
      } catch (error) {
        setError(error);
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return <div>Error: {error.message}</div>;
  }

  return (
    <>
      <Helmet>
        <title>Inicio - Sistema de Gestión PPLs</title>
        <meta name="description" content="Panel principal del sistema de gestión de Personas Privadas de la Libertad" />
      </Helmet>

      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Panel de Control</h1>
          <p className="text-muted-foreground mt-1">Resumen general del sistema de gestión PPLs</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <StatsCard {...stat} />
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-2"
          >
            <RecentActivity />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <AlertsPanel />
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-card rounded-lg border border-border p-6 card-hover"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-primary" />
              </div>
              <h3 className="text-lg font-semibold">Próximas Audiencias</h3>
            </div>
            <div className="space-y-3">
              {proximasAudiencias.length > 0 ? proximasAudiencias.map((item, index) => (
                <div key={`${item.ppl_id}-${item.fecha}-${index}`} className="flex items-center justify-between p-3 bg-accent/50 rounded-lg">
                  <div>
                    <p className="font-medium text-sm">{item.nombre || `PPL ${item.ppl_id}`}</p>
                    <p className="text-xs text-muted-foreground">{item.audiencia || 'Sin especificar'}</p>
                  </div>
                  <span className="text-xs font-medium text-primary">
                    {item.fecha}
                  </span>
                </div>
              )) : (
                <p className="text-sm text-muted-foreground text-center py-4">No hay audiencias programadas</p>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="bg-card rounded-lg border border-border p-6 card-hover"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <MapPin className="w-5 h-5 text-primary" />
              </div>
              <h3 className="text-lg font-semibold">Distribución por Centro</h3>
            </div>
            <div className="space-y-3">
              {distribucionPorCentro.length > 0 ? distribucionPorCentro.map((center, index) => (
                <div key={`${center.ubicacion_actual || center.name || index}`} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{center.ubicacion_actual || center.name || 'Sin ubicación'}</span>
                    <span className="font-medium">{center.count || center.total || 0}</span>
                  </div>
                  <div className="w-full bg-accent rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all duration-500"
                      style={{ width: `${((center.count || center.total || 0) / (stats.find(s => s.label === 'Total PPLs')?.value || 1)) * 100}%` }}
                    />
                  </div>
                </div>
              )) : (
                <p className="text-sm text-muted-foreground text-center py-4">No hay datos de distribución</p>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
