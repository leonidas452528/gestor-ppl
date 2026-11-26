import React, { useState, useEffect, useContext } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Activity, FileText, Heart, Scale, AlertTriangle } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import TimelineCard from '@/components/seguimiento/TimelineCard';
import ReportCard from '@/components/seguimiento/ReportCard';
import PPLStatusUpdateForm from '@/components/seguimiento/PPLStatusUpdateForm'; // Importar el nuevo componente
import api from '@/services/api';
import { AuthContext } from '@/context/AuthContext';

const Seguimiento = () => {
  const authContext = useContext(AuthContext);
  const { user } = authContext || {};
  const [ppls, setPpls] = useState([]);
  const [selectedPPL, setSelectedPPL] = useState(null);
  const [currentPPLDetails, setCurrentPPLDetails] = useState(null); // Nuevo estado para detalles completos del PPL
  const [timelineEvents, setTimelineEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generalMedicalReports, setGeneralMedicalReports] = useState([]);
  const [loadingGeneralMedical, setLoadingGeneralMedical] = useState(false);
  const [generalLegalReports, setGeneralLegalReports] = useState([]);
  const [loadingGeneralLegal, setLoadingGeneralLegal] = useState(false);
  const [generalConductReports, setGeneralConductReports] = useState([]);
  const [loadingGeneralConduct, setLoadingGeneralConduct] = useState(false);

  const refreshIndividualPPLData = async () => {
    if (selectedPPL) {
      setLoading(true);
      try {
        // Fetch PPL details
        const pplDetailsResponse = await api.get(`/ppls/${selectedPPL.id_ppl}`);
        if (pplDetailsResponse.data && pplDetailsResponse.data.ok) {
          setCurrentPPLDetails(pplDetailsResponse.data.data);
        }

        // Fetch Seguimiento events
        const seguimientoResponse = await api.get(`/seguimiento/${selectedPPL.id_ppl}`);
        setTimelineEvents(seguimientoResponse.data);
      } catch (error) {
        console.error(`Error al obtener datos para el PPL ${selectedPPL.id_ppl}:`, error);
        setCurrentPPLDetails(null);
        setTimelineEvents([]);
      } finally {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    const fetchPPLs = async () => {
      try {
        const response = await api.get('/ppls');
        if (response.data && response.data.ok) {
          setPpls(response.data.data);
        }
      } catch (error) {
        console.error("Error al obtener los PPLs:", error);
      }
    };
    fetchPPLs();
  }, []);

  useEffect(() => {
    if (selectedPPL) {
      refreshIndividualPPLData();
    } else {
      setCurrentPPLDetails(null);
      setTimelineEvents([]);
    }
  }, [selectedPPL]);

  const getIconForType = (type) => {
    switch (type) {
      case 'Medico': return Heart;
      case 'Juridico': return Scale;
      case 'Conducta': return FileText;
      case 'Alerta': return AlertTriangle;
      default: return Activity;
    }
  };

  const medicalReports = timelineEvents.filter(e => e.tipo_evento === 'Medico').map(e => ({ date: e.fecha_evento, title: e.titulo, status: e.descripcion }));
  const legalReports = timelineEvents.filter(e => e.tipo_evento === 'Juridico').map(e => ({ date: e.fecha_evento, title: e.titulo, status: e.descripcion }));
  const conductReports = timelineEvents.filter(e => e.tipo_evento === 'Conducta').map(e => ({ date: e.fecha_evento, title: e.titulo, status: e.descripcion }));

  return (
    <>
      <Helmet>
        <title>Seguimiento - Sistema de Gestión PPLs</title>
        <meta name="description" content="Seguimiento y cronología de actividades de PPLs" />
      </Helmet>

      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Seguimiento de PPLs</h1>
          <p className="text-muted-foreground mt-1">Cronología y reportes de actividades</p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-lg border border-border p-6"
        >
          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-2">Seleccionar PPL</h2>
            <select
              className="w-full p-2 border rounded bg-input text-foreground"
              onChange={(e) => setSelectedPPL(ppls.find(p => p.id_ppl === parseInt(e.target.value)))}
              value={selectedPPL ? selectedPPL.id_ppl : ''}
            >
              {ppls.map(ppl => (
                <option key={ppl.id_ppl} value={ppl.id_ppl}>{ppl.nombre} - CC: {ppl.cedula}</option>
              ))}
            </select>
          </div>

          {selectedPPL ? (
            <Tabs defaultValue="timeline" className="w-full">
              <TabsList className="grid w-full grid-cols-4 mb-6">
                <TabsTrigger value="timeline">Cronología</TabsTrigger>
                <TabsTrigger value="medical">Médico</TabsTrigger>
                <TabsTrigger value="legal">Jurídico</TabsTrigger>
                <TabsTrigger value="conduct">Conducta</TabsTrigger>
              </TabsList>

              <TabsContent value="timeline" className="space-y-4">
                <div className="relative">
                  <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border"></div>
                  {loading ? <p>Cargando...</p> : timelineEvents.map((event, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <TimelineCard event={{...event, icon: getIconForType(event.tipo_evento), date: event.fecha_evento, time: event.hora_evento, description: event.descripcion}} />
                    </motion.div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="medical" className="space-y-4">
                {loading ? <p>Cargando...</p> : medicalReports.map((event, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <TimelineCard event={{...event, icon: getIconForType(event.tipo_evento), date: event.fecha_evento, time: event.hora_evento, description: event.descripcion}} />
                  </motion.div>
                ))}
              </TabsContent>

              <TabsContent value="legal" className="space-y-4">
                {loading ? <p>Cargando...</p> : legalReports.map((event, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <TimelineCard event={{...event, icon: getIconForType(event.tipo_evento), date: event.fecha_evento, time: event.hora_evento, description: event.descripcion}} />
                  </motion.div>
                ))}
              </TabsContent>

              <TabsContent value="conduct" className="space-y-4">
                {loading ? <p>Cargando...</p> : conductReports.map((event, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <TimelineCard event={{...event, icon: getIconForType(event.tipo_evento), date: event.fecha_evento, time: event.hora_evento, description: event.descripcion}} />
                  </motion.div>
                ))}
              </TabsContent>
            </Tabs>
          ) : (
            <Tabs defaultValue="general-medical" className="w-full">
              <TabsList className="grid w-full grid-cols-4 mb-6">
                <TabsTrigger value="general-timeline">Cronología</TabsTrigger>
                <TabsTrigger value="general-medical">Médico (General)</TabsTrigger>
                <TabsTrigger value="general-legal">Jurídico (General)</TabsTrigger>
                <TabsTrigger value="general-conduct">Conducta (General)</TabsTrigger>
              </TabsList>

              <TabsContent value="general-timeline" className="space-y-4">
                <p className="text-muted-foreground text-center py-8">Seleccione un PPL de la lista para ver su cronología individual.</p>
              </TabsContent>

              <TabsContent value="general-medical">
                {loadingGeneralMedical ? (
                  <p>Cargando reportes médicos generales...</p>
                ) : generalMedicalReports.length > 0 ? (
                  <ReportCard title="PPLs con Estado de Salud Regular o Malo" icon={Heart} reports={generalMedicalReports} />
                ) : (
                  <p className="text-muted-foreground text-center py-8">No hay PPLs con estado de salud 'Regular' o 'Malo'.</p>
                )}
              </TabsContent>

              <TabsContent value="general-legal">
                {loadingGeneralLegal ? (
                  <p>Cargando reportes jurídicos generales...</p>
                ) : generalLegalReports.length > 0 ? (
                  <ReportCard title="PPLs con Estado Jurídico Activo" icon={Scale} reports={generalLegalReports} />
                ) : (
                  <p className="text-muted-foreground text-center py-8">No hay PPLs con estado jurídico activo.</p>
                )}
              </TabsContent>

              <TabsContent value="general-conduct">
                {loadingGeneralConduct ? (
                  <p>Cargando reportes de conducta generales...</p>
                ) : generalConductReports.length > 0 ? (
                  <ReportCard title="PPLs con Comportamiento Regular o Malo" icon={FileText} reports={generalConductReports} />
                ) : (
                  <p className="text-muted-foreground text-center py-8">No hay PPLs con comportamiento 'Regular' o 'Malo'.</p>
                )}
              </TabsContent>
            </Tabs>
          )}
        </motion.div>
      </div>
    </>
  );
};

export default Seguimiento;
