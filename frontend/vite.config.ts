import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Match the Angular dev proxy (beehive/frontend/proxy.conf.json)
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false
      },
      '/users': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false
      }
    }
  },
  build: {
    // Keep backend unchanged: it serves static files from backend/frontend/dist/frontend
    outDir: path.resolve(__dirname, '../backend/frontend/dist/frontend'),
    emptyOutDir: true
  }
});
