import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    // Keep the bilingual game's built-in stories separate from the UI.
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.endsWith('/src/data/ru.json')) return 'stories-ru';
          if (id.includes('/src/data/scenarios/')) return 'stories';
        },
      },
    },
  },
  preview: {
    allowedHosts: true,
  },
  server: {
    allowedHosts: true,
  },
});
