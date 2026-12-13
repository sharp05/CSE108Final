import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Where the Flask backend runs while you develop (py -m flask --app flask_app run).
const BACKEND = 'http://127.0.0.1:5000';

const toBackend = { target: BACKEND, changeOrigin: true };

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, './src') },
  },
  server: {
    proxy: {
      '/api': toBackend,
      '/static': toBackend, // product photos
    },
  },
  build: {
    // Flask serves this folder, so the live site is one app on one URL.
    outDir: '../backend_folders/frontend_build',
    emptyOutDir: true,
  },
});
