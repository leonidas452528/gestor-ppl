import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  server: {
    fs: {
      strict: false
    },
    // Configuración del proxy para redirigir las peticiones /api al backend
    proxy: {
      '/api': {
        target: 'http://localhost:5000', // La URL de tu servidor Flask
        changeOrigin: true, // Necesario para que el servidor de destino reciba el host correcto
        secure: false,
      }
    }
  }
});