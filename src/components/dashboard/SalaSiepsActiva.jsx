import React, { useState, useEffect, useContext } from 'react';
import { Sun, Moon, Clock } from 'lucide-react';
import { cn } from "@/lib/utils";
import api from '@/services/api';
import { AuthContext } from '@/context/AuthContext';

const SalaSiepsActiva = () => {
  const [usuariosSieps, setUsuariosSieps] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchUsuariosSieps = async () => {
      if (!user) return;
      try {
        // Asumimos que el backend puede filtrar por rol, si no, filtramos en el frontend
        const response = await api.get('/usuarios', { params: { search: 'sala_sieps', limit: 100 } });
        if (response.data && Array.isArray(response.data.users)) {
          setUsuariosSieps(response.data.users.filter(u => u.rol.toLowerCase() === 'sala_sieps' && u.estado === 'ACTIVO'));
        }
      } catch (error) {
        console.error("Error fetching SIEPS users:", error);
      }
    };
    fetchUsuariosSieps();

    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, [user]);
  
  const isEnTurno = (personal) => {
    const hour = currentTime.getHours();
    return hour >= 8 && hour < 18;
  };

  return (
    <div className="bg-card rounded-lg border border-border p-6 card-hover">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Sala SIEPS Activa</h3>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="w-4 h-4"/>
            <span>{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      </div>
      <div className="space-y-3">
            {usuariosSieps.length > 0 ? usuariosSieps.map(p => ( // Cambiado p.id a p.id_usuario
          <div key={p.id_usuario} className="flex items-center justify-between p-3 bg-accent/50 rounded-lg">
            <div>
              <p className="font-medium text-sm">{p.nombre} <span className="text-xs text-muted-foreground">({p.rango})</span></p>
              <p className="text-xs text-muted-foreground">Horario: 8:00 a.m. - 6:00 p.m.</p>
            </div>
            <div className={cn("flex items-center gap-2 text-xs font-medium px-2 py-1 rounded-full", isEnTurno(p) ? 'bg-green-500/20 text-green-600' : 'bg-gray-500/20 text-gray-500')}>
              {isEnTurno(p) ? <Sun className="w-3 h-3" /> : <Moon className="w-3 h-3" />}
              <span>{isEnTurno(p) ? 'En Turno' : 'Fuera de Turno'}</span>
            </div>
          </div>
        )) : (
          <p className="text-sm text-muted-foreground text-center py-4">No hay usuarios de Sala SIEPS asignados o activos.</p>
        )}
      </div>
    </div>
  );
};

export default SalaSiepsActiva;
