import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { UserPlus, Search, Filter, FileDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import PPLTable from '@/components/registro/PPLTable';
import RegistroModal from '@/components/registro/RegistroModal';
import ViewPPLModal from '@/components/registro/ViewPPLModal';

const RegistroPPLs = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [editingPPL, setEditingPPL] = useState(null);
  const [viewingPPL, setViewingPPL] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [refresh, setRefresh] = useState(false);
  const { toast } = useToast();

  const handleFilter = () => {
    toast({
      title: "🚧 Filtros no implementados",
      description: "Esta función estará disponible próximamente. ¡Solicítala en tu siguiente prompt! 🚀",
    });
  };

  const handleExport = async () => {
    try {
      const response = await fetch(`/api/ppls/exportar-excel?search=${encodeURIComponent(searchTerm)}`, {
        method: 'GET',
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al exportar');
      }

      // Obtener el blob del archivo
      const blob = await response.blob();
      
      // Crear un enlace temporal para descargar
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      
      // Obtener el nombre del archivo del header Content-Disposition o usar uno por defecto
      const contentDisposition = response.headers.get('Content-Disposition');
      let filename = 'ppls_registrados.xlsx';
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1].replace(/['"]/g, '');
        }
      }
      
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      toast({
        title: "✅ Exportación Exitosa",
        description: "El archivo Excel se ha descargado correctamente.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error al Exportar",
        description: error.message || 'No se pudo exportar los PPLs.',
      });
    }
  };

  const handleRefresh = () => {
    setRefresh(!refresh);
  };

  const handleEdit = (ppl) => {
    setEditingPPL(ppl);
    setIsModalOpen(true);
  };

  const handleView = (ppl) => {
    setViewingPPL(ppl);
    setIsViewModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingPPL(null);
  };

  const handleCloseViewModal = () => {
    setIsViewModalOpen(false);
    setViewingPPL(null);
  };

  return (
    <>
      <Helmet>
        <title>Registro de PPLs - Sistema de Gestión</title>
        <meta name="description" content="Registro y gestión de Personas Privadas de la Libertad" />
      </Helmet>

      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Registro de PPLs</h1>
            <p className="text-muted-foreground mt-1">Gestión de Personas Privadas de la Libertad</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleExport} className="gap-2">
              <FileDown className="w-4 h-4" />
              Exportar (Excel)
            </Button>
            <Button onClick={() => setIsModalOpen(true)} className="gap-2">
              <UserPlus className="w-4 h-4" />
              Nuevo Registro
            </Button>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-lg border border-border p-6"
        >
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
              <Label htmlFor="search" className="mb-2 block">Buscar PPL</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="search"
                  type="text"
                  placeholder="Nombre, cédula o código..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="flex items-end">
              <Button variant="outline" onClick={handleFilter} className="gap-2">
                <Filter className="w-4 h-4" />
                Filtros
              </Button>
            </div>
          </div>

          <PPLTable searchTerm={searchTerm} refresh={refresh} onEdit={handleEdit} onView={handleView} onRefresh={handleRefresh} />
        </motion.div>

        <RegistroModal isOpen={isModalOpen} onClose={handleCloseModal} onRefresh={handleRefresh} pplToEdit={editingPPL} isEditMode={!!editingPPL} />
        <ViewPPLModal isOpen={isViewModalOpen} onClose={handleCloseViewModal} ppl={viewingPPL} />
      </div>
    </>
  );
};

export default RegistroPPLs;