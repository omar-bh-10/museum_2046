import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // En dev, le front appelle /api/... → redirigé vers l'API Fastify
    proxy: { '/api': 'http://localhost:3001' },
  },
});
