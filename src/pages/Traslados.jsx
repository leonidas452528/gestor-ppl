import React, { useState } from 'react';
    import { Helmet } from 'react-helmet';
    import { motion } from 'framer-motion';
    import { Truck, Search, Filter } from 'lucide-react';
    import { Button } from '@/components/ui/button.jsx';
    import { Input } from '@/components/ui/input';
    import { Label } from '@/components/ui/label';
    import { useToast } from '@/components/ui/use-toast';
    import TrasladosTable from '@/components/traslados/TrasladosTable';
    import TrasladoModal from '@/components/traslados/TrasladoModal';

    const Traslados = () => {
      const [isModalOpen, setIsModalOpen] = useState(false);
      const [selectedPPL, setSelectedPPL] = useState(null);
      const [searchTerm, setSearchTerm] = useState('');
      const [refresh, setRefresh] = useState(false);
      const { toast } = useToast();

      const handleOpenModal = (ppl) => {
        setSelectedPPL(ppl);
        setIsModalOpen(true);
      };

      const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedPPL(null);
      };

      const handleTrasladoSuccess = () => {
        setRefresh(!refresh); // Refrescar la tabla
      };

      const handleFilter = () => {
        toast({
          title: "Filtros no implementados",
          description: "Esta función estará disponible próximamente. ¡Solicítala en tu siguiente prompt! 🚀",
        });
      };

      return (
        <>
          <Helmet>
            <title>Administración / Traslados - Sistema PPLs</title>
            <meta name="description" content="Gestión y autorización de traslados de PPLs" />
          </Helmet>

          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Administración de Traslados</h1>
              <p className="text-muted-foreground mt-1">Gestión de traslados judiciales y preventivos</p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card rounded-lg border border-border p-6"
            >
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="flex-1">
                  <Label htmlFor="search" className="mb-2 block">Buscar PPL para Traslado</Label>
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

              <TrasladosTable searchTerm={searchTerm} onAuthorize={handleOpenModal} refresh={refresh} />
            </motion.div>

            <TrasladoModal isOpen={isModalOpen} onClose={handleCloseModal} ppl={selectedPPL} onSuccess={handleTrasladoSuccess} />
          </div>
        </>
      );
    };

    export default Traslados;
