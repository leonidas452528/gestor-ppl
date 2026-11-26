import React, { useState, useEffect, useContext } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { UserPlus, Search, Shield, User, Stethoscope, Scale, Users as UsersIcon } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import api from '@/services/api';
import { AuthContext } from '@/context/AuthContext';


const roleIcons = {
  administradores: Shield,
  guardias: UsersIcon, // Usar UsersIcon para guardias
  jurídicos: Scale,
  médicos: Stethoscope,
  default: User,
};

const roleColors = {
  administradores: 'bg-red-500',
  custodio: 'bg-blue-500',
  jurídicos: 'bg-purple-500',
  médicos: 'bg-green-500',
  default: 'bg-gray-500'
};

const Usuarios = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [users, setUsers] = useState([]);
  const [roleStats, setRoleStats] = useState([]); // Mantener si se usa para estadísticas
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const { toast } = useToast();
  const { user } = useContext(AuthContext);

  const ITEMS_PER_PAGE = 10;

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true); // Inicia la carga
      try {
        const response = await api.get('/usuarios', {
          params: {
            page: currentPage,
            limit: ITEMS_PER_PAGE,
            search: searchTerm,
          },
        });

        const { users: fetchedUsers, total } = response.data;
        setUsers(fetchedUsers);
        setTotalPages(Math.ceil(total / ITEMS_PER_PAGE));
        
        // Aquí podrías hacer otra llamada para obtener las estadísticas globales si es necesario
        // o calcularlas si la respuesta incluyera todos los usuarios.
        // Por ahora, lo dejamos así para que funcione con la paginación.

      } catch (error) {
        setError(error);
        toast({
          title: 'Error de red',
          description: error.message || 'No se pudo conectar con el servidor.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [currentPage, searchTerm, toast]);

  const handleUpdateUser = async (updatedUsuario) => {
    try {
      const response = await api.put(`/usuarios/${updatedUsuario.id_usuario}`, updatedUsuario);
      if (response.data.ok) {
        setUsers(prevUsuarios => 
          prevUsuarios.map(u => 
            u.id_usuario === updatedUsuario.id_usuario ? { ...u, ...updatedUsuario } : u
          )
        );
        toast({
          title: "Éxito",
          description: "El usuario ha sido actualizado correctamente.",
        });
      } else {
        throw new Error(response.data.error || "Error al guardar los cambios.");
      }
    } catch (err) {
      toast({
        title: "Error al guardar",
        description: err.message || "No se pudieron guardar los cambios.",
        variant: "destructive",
      });
    }
  };

  const handleRefresh = () => {
    // Esta función forzará la recarga de datos volviendo a la página 1
    setCurrentPage(1);
  };

  return (
    <>
      <Helmet>
        <title>Usuarios - Sistema de Gestión PPLs</title>
        <meta name="description" content="Gestión de usuarios y roles del sistema" />
      </Helmet>

      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Gestión de Usuarios</h1>
            <p className="text-muted-foreground mt-1">Administración de roles y permisos</p>
          </div>
          <Button onClick={() => setIsModalOpen(true)} className="gap-2">
            <UserPlus className="w-4 h-4" />
            Nuevo Usuario
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {roleStats.length > 0 && roleStats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-card rounded-lg border border-border p-6 card-hover"
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                  <stat.Icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stat.count}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-card rounded-lg border border-border p-6"
        >
          <div className="mb-6">
            <Label htmlFor="search-user" className="mb-2 block">Buscar Usuario</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="search-user"
                type="text"
                placeholder="Nombre, correo o rol..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Importar y usar UsuariosTable aquí */}
          <UsuariosTable
            usuarios={users} 
            loading={loading} 
            onSave={handleUpdateUser}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </motion.div>
        {/* Importar y usar UsuarioModal aquí */}
        <UsuarioModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onRefresh={handleRefresh} />
      </div>
    </>
  );
};

import UsuariosTable from '@/components/usuarios/UsuariosTable';
import UsuarioModal from '@/components/usuarios/UsuarioModal';

export default Usuarios;
