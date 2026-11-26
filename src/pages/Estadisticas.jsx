import React, { useContext, useState, useEffect } from 'react';
    import { Helmet } from 'react-helmet';
    import { motion } from 'framer-motion';
    import { BarChart3, PieChart, TrendingUp, Users, FileDown } from 'lucide-react';
    import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
    import PopulationChart from '@/components/estadisticas/PopulationChart';
    import RiskLevelChart from '@/components/estadisticas/RiskLevelChart';
    import StatsOverview from '@/components/estadisticas/StatsOverview';
    import { Button } from '@/components/ui/button';
    import { useToast } from '@/components/ui/use-toast';
    import { AuthContext } from "@/context/AuthContext";
    import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
    import api from '@/services/api';

    const Estadisticas = () => {
      const { user } = useContext(AuthContext); // Corregido: usar 'user' en lugar de 'currentUser'
      const { toast } = useToast();

      // Mostrar un estado de carga o un mensaje si el usuario no está disponible
      if (!user) {
        return <div>Cargando estadísticas...</div>; 
      }
    
      const handleExport = () => {
        toast({
          title: "🔄 Función actualizada",
          description: "La exportación se realizará a través del backend próximamente.",
        });
      };
    
      return (
        <>
          <Helmet>
            <title>Estadí­sticas - Sistema de Gestión PPLs</title>
            <meta name="description" content="Estadí­sticas y análisis del sistema de gestión de PPLs" />
          </Helmet>
    
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md::items-center md:justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Estadísticas</h1>
                <p className="text-muted-foreground mt-1">Análisis y métricas del sistema</p>
              </div>
              {(user?.rol === 'sala_sieps' || user?.rol === 'oficial' || user?.rol === 'subofical' 
                || user?.rol === 'custodio' || user?.rol === 'centinela') && (
                <Button onClick={handleExport} className="gap-2">
                  <FileDown className="w-4 h-4" />
                  Exportar reporte mensual (Excel)
                </Button>
              )}
            </div>
    
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <StatsOverview />
            </motion.div>
    
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-card rounded-lg border border-border p-6"
            >
              <Tabs defaultValue="population" className="w-full">
                <TabsList className="grid w-full grid-cols-4 mb-6">
                  <TabsTrigger value="population" className="gap-2">
                    <Users className="w-4 h-4" />
                    Población
                  </TabsTrigger>
                  <TabsTrigger value="risk" className="gap-2">
                    <PieChart className="w-4 h-4" />
                    Niveles de Riesgo
                  </TabsTrigger>
                  <TabsTrigger value="trends" className="gap-2">
                    <TrendingUp className="w-4 h-4" />
                    Tendencias
                  </TabsTrigger>
                  <TabsTrigger value="reports" className="gap-2">
                    <BarChart3 className="w-4 h-4" />
                    Reportes
                  </TabsTrigger>
                </TabsList>
    
                <TabsContent value="population">
                  <PopulationChart />
                </TabsContent>
    
                <TabsContent value="risk">
                  <RiskLevelChart />
                </TabsContent>
    
                <TabsContent value="trends">
                  <DelitosComunesChart />
                </TabsContent>

                <TabsContent value="reports">
                  <div className="text-center py-12">
                    <BarChart3 className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Reportes Personalizados</h3>
                    <p className="text-muted-foreground">
                      Generación de reportes disponible próximamente
                    </p>
                  </div>
                </TabsContent>
              </Tabs>
            </motion.div>
          </div>
        </>
      );
    };
    
    // Componente para mostrar delitos más comunes
    const DelitosComunesChart = () => {
      const [data, setData] = useState([]);
      const [loading, setLoading] = useState(true);

      useEffect(() => {
        const fetchData = async () => {
          try {
            const response = await api.get('/estadisticas');
            if (response.data.ok) {
              const delitos = response.data.data.delitos_comunes || [];
              const chartData = delitos.map(item => ({
                delito: item.delito?.substring(0, 30) + (item.delito?.length > 30 ? '...' : '') || 'Sin especificar',
                total: item.total || 0,
                delitoCompleto: item.delito || 'Sin especificar'
              }));
              setData(chartData);
            }
          } catch (error) {
            console.error("Error al obtener delitos:", error);
          } finally {
            setLoading(false);
          }
        };

        fetchData();
      }, []);

      if (loading) {
        return <div className="text-center py-8 text-muted-foreground">Cargando delitos...</div>;
      }

      if (data.length === 0) {
        return (
          <div className="text-center py-8 text-muted-foreground">
            <p>No hay datos de delitos registrados.</p>
          </div>
        );
      }

      return (
        <div>
          <h3 className="text-lg font-semibold mb-4">Delitos Más Comunes (Top 10)</h3>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={data} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis type="number" stroke="hsl(var(--muted-foreground))" />
              <YAxis 
                type="category" 
                dataKey="delito" 
                stroke="hsl(var(--muted-foreground))"
                width={200}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))', 
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
                formatter={(value, name, props) => [
                  `${value} casos`,
                  props.payload.delitoCompleto
                ]}
              />
              <Bar dataKey="total" fill="hsl(var(--primary))" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-4 space-y-2">
            <p className="text-sm font-semibold">Resumen:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {data.slice(0, 5).map((item, index) => (
                <div key={index} className="flex justify-between p-2 bg-accent/50 rounded">
                  <span className="text-sm">{item.delitoCompleto}</span>
                  <span className="text-sm font-bold">{item.total}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    };

    export default Estadisticas;
